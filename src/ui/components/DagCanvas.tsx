import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../i18n.js';
import type { DagEdge, DagNode, DepthMode, EffectiveStatus, EpicRadarView } from '../types.js';
import {
  buildEdgeGeometries,
  computeVisibleWorldRect,
  isViewportInsideSafeMargin,
  rectsIntersect,
  type PrecomputedEdge,
  type WorldRect,
} from '../dagGeometry.js';
import { FreshnessBadge, PriorityPill, statusIcon } from './StatusBadge.js';

type DagI18n = ReturnType<typeof useI18n>['t'];

interface CanvasThemeColors {
  border: string;
  progress: string;
  ready: string;
  blocked: string;
  closed: string;
  deferred: string;
  textFaint: string;
  accent: string;
}

const MINIMAP_W = 184;
const MINIMAP_H = 112;
const MINIMAP_DPR = 2;
const VIRTUALIZE_NODE_THRESHOLD = 48;
const VIRTUALIZE_WAVE_THRESHOLD = 12;
const OVERSCAN_SCREEN_PX = 520;
const SAFE_MARGIN_SCREEN_PX = 160;

function readCanvasThemeColors(): CanvasThemeColors {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      border: '#cbd5e1',
      progress: '#0ea5e9',
      ready: '#f59e0b',
      blocked: '#ef4444',
      closed: '#10b981',
      deferred: '#64748b',
      textFaint: '#94a3b8',
      accent: '#3b82f6',
    };
  }
  const style = getComputedStyle(document.documentElement);
  const readVar = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;
  return {
    border: readVar('--br-border', '#cbd5e1'),
    progress: readVar('--br-progress', '#0ea5e9'),
    ready: readVar('--br-ready', '#f59e0b'),
    blocked: readVar('--br-blocked', '#ef4444'),
    closed: readVar('--br-closed', '#10b981'),
    deferred: readVar('--br-deferred', '#64748b'),
    textFaint: readVar('--br-text-faint', '#94a3b8'),
    accent: readVar('--br-accent', '#3b82f6'),
  };
}

function minimapColorForStatus(status: EffectiveStatus, colors: CanvasThemeColors): string {
  switch (status) {
    case 'closed':
      return colors.closed;
    case 'in_progress':
      return colors.progress;
    case 'ready':
      return colors.ready;
    case 'blocked':
      return colors.blocked;
    default:
      return colors.deferred;
  }
}

interface DagNodeCardProps {
  node: DagNode;
  x: number;
  y: number;
  nodeW: number;
  nodeH: number;
  compactCards: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  t: DagI18n;
  onPinNode: (id: string | null) => void;
  onOpenDrawer: (id: string) => void;
  onDrillInto: (id: string) => void;
}

const DagNodeCard = React.memo(function DagNodeCard({
  node,
  x,
  y,
  nodeW,
  nodeH,
  compactCards,
  isSelected,
  isDimmed,
  t,
  onPinNode,
  onOpenDrawer,
  onDrillInto,
}: DagNodeCardProps) {
  const sub = node.subtreeCounts;
  const subTotal = sub ? Math.max(sub.total, 1) : 1;

  return (
    <div
      className={`br-dag-node status-${node.effectiveStatus} ${node.isStaleInProgress ? 'is-stale' : ''} ${compactCards ? 'compact' : ''} ${isSelected ? 'selected' : ''} ${isDimmed ? 'dimmed' : ''}`}
      style={{
        left: x,
        top: y,
        width: nodeW,
        height: nodeH,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onPinNode(node.id);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onOpenDrawer(node.id);
      }}
    >
      <div className="br-dag-node-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
          <span title={t.statusTooltip(node.effectiveStatus, node.isStaleInProgress)}>
            {node.effectiveStatus === 'in_progress' ? (
              <span className={node.isStaleInProgress ? 'br-stale-dot' : 'br-pulse-dot'} />
            ) : (
              statusIcon(node.effectiveStatus)
            )}
          </span>
          <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
            {node.id}
          </span>
          <PriorityPill priority={node.priority} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {(node.effectiveStatus === 'in_progress' || node.freshness === 'hot') && (
            <FreshnessBadge
              freshness={node.freshness}
              ageHours={node.ageHours}
              isStaleInProgress={node.isStaleInProgress}
            />
          )}
          {!compactCards && node.assignee && (
            <span
              className="br-pill"
              style={{
                fontSize: 10,
                padding: '1px 5px',
                maxWidth: 74,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
              title={node.assignee}
            >
              {node.assignee}
            </span>
          )}
          <button
            type="button"
            className="br-node-info-btn"
            title={t.openIssueDetailTitle}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDrawer(node.id);
            }}
          >
            ℹ
          </button>
        </div>
      </div>

      <div className="br-dag-node-title" title={node.title}>
        {node.title}
      </div>

      {sub && sub.total > 0 && (
        <div
          className="br-node-prog"
          title={t.subtasksTitle(sub.closed, sub.inProgress, sub.ready, sub.blocked)}
        >
          {sub.closed > 0 && (
            <div
              className="br-prog-seg-closed"
              style={{ width: `${(sub.closed / subTotal) * 100}%` }}
            />
          )}
          {sub.inProgress > 0 && (
            <div
              className="br-prog-seg-progress"
              style={{ width: `${(sub.inProgress / subTotal) * 100}%` }}
            />
          )}
          {sub.ready > 0 && (
            <div
              className="br-prog-seg-ready"
              style={{ width: `${(sub.ready / subTotal) * 100}%` }}
            />
          )}
          {sub.blocked > 0 && (
            <div
              className="br-prog-seg-blocked"
              style={{ width: `${(sub.blocked / subTotal) * 100}%` }}
            />
          )}
        </div>
      )}

      {!compactCards && (
        <div className="br-dag-node-foot">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {node.isFork && (
              <span
                className="br-pill br-pill-accent"
                style={{ fontSize: 10, padding: '1px 5px' }}
                title={t.nodeForkTooltip}
              >
                ⑂ Fork
              </span>
            )}
            {node.isSyncGate && (
              <span
                className="br-pill br-pill-accent"
                style={{ fontSize: 10, padding: '1px 5px' }}
                title={t.nodeSyncGateTooltip(node.syncReadyInputs, node.syncTotalInputs)}
              >
                ⑃ {node.syncReadyInputs}/{node.syncTotalInputs}
              </span>
            )}
            {node.isOnCriticalPath && (
              <span
                className="br-pill"
                style={{
                  fontSize: 10,
                  padding: '1px 5px',
                  background: 'var(--br-ready-soft)',
                  color: 'var(--br-ready)',
                  borderColor: 'transparent',
                }}
                title={t.nodeCritPathTooltip}
              >
                {t.critBadge}
              </span>
            )}
            {node.effectiveStatus === 'in_progress' && node.hasOpenBlockers && (
              <span
                className="br-pill br-pill-warn"
                style={{ fontSize: 10, padding: '1px 5px' }}
                title={t.blockerTagTooltip}
              >
                {t.blockerTag}
              </span>
            )}
            {node.externalBlockers.length > 0 && (
              <span
                className="br-pill"
                style={{ fontSize: 10, padding: '1px 5px' }}
                title={t.externalBlockersTitle(node.externalBlockers.map((b) => b.id).join(', '))}
              >
                ⇠ {node.externalBlockers.length}
              </span>
            )}
          </div>

          {node.childCount > 0 && (
            <button
              type="button"
              className="br-btn"
              style={{ fontSize: 10, padding: '1px 6px' }}
              title={sub ? t.drillIntoDetailedTitle(sub.closed, sub.total) : t.drillIntoTitle}
              onClick={(e) => {
                e.stopPropagation();
                onDrillInto(node.id);
              }}
            >
              ↳ {sub ? `${sub.closed}/${sub.total}` : node.childCount}
            </button>
          )}
        </div>
      )}
    </div>
  );
});

interface DagCanvasProps {
  epicView: EpicRadarView;
  pinnedNodeId: string | null;
  showSoftEdges: boolean;
  onToggleSoftEdges: (next: boolean) => void;
  onChangeDepthMode: (mode: DepthMode) => void;
  onPinNode: (nodeId: string | null) => void;
  onOpenDrawer: (nodeId: string) => void;
  onDrillInto: (nodeId: string) => void;
}

type DagFilter = 'all' | 'live' | 'active_chains' | 'open_only' | 'critical' | 'stale';

const WAVE_GAP = 70;
const LANE_GAP = 16;
const TRACK_GAP = 28;
const STANDALONE_GAP_X = 16;
const STANDALONE_GAP_Y = 14;
const TOP_PAD = 62;
const LEFT_PAD = 24;
const RIGHT_PAD = 28;
const BOTTOM_PAD = 32;
const CLOSED_STACK_H = 34;

const STATUS_SORT_ORDER: Record<EffectiveStatus, number> = {
  in_progress: 0,
  ready: 1,
  blocked: 2,
  deferred: 3,
  closed: 4,
};

function nodeColorForMinimap(n: DagNode): string {
  if (n.effectiveStatus === 'closed') return '#10b981';
  if (n.effectiveStatus === 'in_progress') {
    return n.isStaleInProgress ? '#f59e0b' : '#0ea5e9';
  }
  if (n.effectiveStatus === 'ready') return '#f59e0b';
  if (n.effectiveStatus === 'blocked') return '#ef4444';
  return '#8b5cf6';
}

export const DagCanvas: React.FC<DagCanvasProps> = ({
  epicView,
  pinnedNodeId,
  showSoftEdges,
  onToggleSoftEdges,
  onChangeDepthMode,
  onPinNode,
  onOpenDrawer,
  onDrillInto,
}) => {
  const { t } = useI18n();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const edgeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLDivElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapViewportRef = useRef<HTMLDivElement | null>(null);
  const minimapScaleRef = useRef({ scale: 1, ox: 0, oy: 0 });
  const themeColorsRef = useRef<CanvasThemeColors>(readCanvasThemeColors());
  const drawEdgesRef = useRef<(t: { zoom: number; x: number; y: number }) => void>(() => {});
  const maybeUpdateCullBoundsRef = useRef<(t: { zoom: number; x: number; y: number }) => void>(() => {});
  const cullBoundsRef = useRef<WorldRect | null>(null);
  const zoomLabelRef = useRef<HTMLSpanElement | null>(null);

  const [filter, setFilter] = useState<DagFilter>('all');
  const [cullBounds, setCullBounds] = useState<WorldRect | null>(null);
  const [themeVersion, setThemeVersion] = useState(0);
  const [isolatedChain, setIsolatedChain] = useState(false);
  const [compactCards, setCompactCards] = useState(false);
  const [showStandalone, setShowStandalone] = useState(true);
  const [collapseClosed, setCollapseClosed] = useState(true);
  const [expandedClosedWaves, setExpandedClosedWaves] = useState<Set<number>>(new Set());
  const [standaloneClosedExpanded, setStandaloneClosedExpanded] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatchIdx, setSearchMatchIdx] = useState(0);

  const transformRef = useRef({ zoom: 1, x: 0, y: 0 });
  const viewportSizeRef = useRef({ w: 800, h: 500 });
  const layoutMetaRef = useRef({ stageW: 640, stageH: 360, count: 0 });
  const rafIdRef = useRef<number | null>(null);
  const pendingTransformRef = useRef<{ zoom: number; x: number; y: number } | null>(null);
  const [isZoomFar, setIsZoomFar] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const minimapDragging = useRef(false);

  const nodeW = compactCards ? 228 : 250;
  const nodeH = compactCards ? 58 : 114;

  // Reset per-epic transient view flags when switching epics
  useEffect(() => {
    setIsolatedChain(false);
    setExpandedClosedWaves(new Set());
    setStandaloneClosedExpanded(false);
    setSearchQuery('');
    setSearchMatchIdx(0);
  }, [epicView.epic.id, epicView.depthModeEffective]);

  // Clear isolation if pin is cleared
  useEffect(() => {
    if (!pinnedNodeId && isolatedChain) {
      setIsolatedChain(false);
    }
  }, [pinnedNodeId, isolatedChain]);

  // Adjacency for chain computation (full epic DAG)
  const { upMap, downMap } = useMemo(() => {
    const up = new Map<string, string[]>();
    const down = new Map<string, string[]>();
    for (const e of epicView.edges) {
      let downArr = down.get(e.from);
      if (!downArr) {
        downArr = [];
        down.set(e.from, downArr);
      }
      downArr.push(e.to);

      let upArr = up.get(e.to);
      if (!upArr) {
        upArr = [];
        up.set(e.to, upArr);
      }
      upArr.push(e.from);
    }
    return { upMap: up, downMap: down };
  }, [epicView.edges]);

  const computeChainSet = useCallback(
    (rootId: string, allowedSet?: Set<string>) => {
      const set = new Set<string>([rootId]);
      let upstreamCount = 0;
      let downstreamCount = 0;

      const qUp = [rootId];
      for (let i = 0; i < qUp.length; i++) {
        const cur = qUp[i];
        for (const p of upMap.get(cur) ?? []) {
          if (allowedSet && !allowedSet.has(p)) continue;
          if (!set.has(p)) {
            set.add(p);
            upstreamCount += 1;
            qUp.push(p);
          }
        }
      }

      const qDown = [rootId];
      for (let i = 0; i < qDown.length; i++) {
        const cur = qDown[i];
        for (const c of downMap.get(cur) ?? []) {
          if (allowedSet && !allowedSet.has(c)) continue;
          if (!set.has(c)) {
            set.add(c);
            downstreamCount += 1;
            qDown.push(c);
          }
        }
      }

      return { set, upstreamCount, downstreamCount };
    },
    [upMap, downMap],
  );

  const pinnedChainInfo = useMemo(() => {
    if (!pinnedNodeId) return null;
    return computeChainSet(pinnedNodeId);
  }, [pinnedNodeId, computeChainSet]);

  // Filter visibility
  const baseVisibleSet = useMemo(() => {
    if (isolatedChain && pinnedChainInfo) {
      return pinnedChainInfo.set;
    }

    const allIds = new Set(epicView.nodes.map((n) => n.id));
    if (filter === 'all') return allIds;
    if (filter === 'live') {
      return new Set(
        epicView.nodes
          .filter(
            (n) =>
              (n.effectiveStatus === 'in_progress' && !n.isStaleInProgress) ||
              n.freshness === 'hot',
          )
          .map((n) => n.id),
      );
    }
    if (filter === 'stale') {
      return new Set(
        epicView.nodes.filter((n) => n.isStaleInProgress).map((n) => n.id),
      );
    }
    if (filter === 'open_only') {
      return new Set(
        epicView.nodes.filter((n) => n.effectiveStatus !== 'closed').map((n) => n.id),
      );
    }
    if (filter === 'critical') {
      return new Set(epicView.nodes.filter((n) => n.isOnCriticalPath).map((n) => n.id));
    }
    // active_chains: every in_progress node + its upstream & downstream
    const chainIds = new Set<string>();
    for (const chain of epicView.activeChains) {
      chainIds.add(chain.node.id);
      for (const u of chain.upstream) chainIds.add(u.id);
      for (const d of chain.downstream) chainIds.add(d.id);
    }
    if (chainIds.size === 0) {
      for (const r of epicView.readyQueue) chainIds.add(r.id);
    }
    return chainIds;
  }, [epicView, filter, isolatedChain, pinnedChainInfo]);

  const countsByFilter = useMemo(() => {
    let live = 0;
    let stale = 0;
    let standalone = 0;
    for (const n of epicView.nodes) {
      if ((n.effectiveStatus === 'in_progress' && !n.isStaleInProgress) || n.freshness === 'hot') {
        live += 1;
      }
      if (n.isStaleInProgress) stale += 1;
      if (n.isStandalone) standalone += 1;
    }
    return { live, stale, standalone };
  }, [epicView.nodes]);

  // Visible nodes split into Connected Tracks vs Standalone Grid
  const { trackNodes, standaloneNodes, useStandaloneGrid } = useMemo(() => {
    const filtered = epicView.nodes.filter((n) => baseVisibleSet.has(n.id));
    const connected = filtered.filter((n) => !n.isStandalone);
    const solo = filtered.filter((n) => n.isStandalone);

    // Use standalone grid whenever there are standalone nodes and either:
    // - there are connected tracks alongside them, OR
    // - there are > 6 standalone nodes (avoids a 40-row vertical column)
    const shouldSplitGrid =
      !isolatedChain && solo.length > 0 && (connected.length > 0 || solo.length > 6);

    if (!shouldSplitGrid) {
      return { trackNodes: filtered, standaloneNodes: [] as DagNode[], useStandaloneGrid: false };
    }
    return {
      trackNodes: connected,
      standaloneNodes: showStandalone ? solo : ([] as DagNode[]),
      useStandaloneGrid: true,
    };
  }, [epicView.nodes, baseVisibleSet, isolatedChain, showStandalone]);

  // Compute 2-zone layout (Connected Tracks top + Standalone Grid bottom)
  const layout = useMemo(() => {
    const posMap = new Map<string, { x: number; y: number }>();
    const waveColumns: Array<{
      origWave: number;
      colIdx: number;
      x: number;
      summary: EpicRadarView['waves'][number] | undefined;
      closedStack?: { count: number; y: number };
    }> = [];

    const waveNums = Array.from(new Set(trackNodes.map((n) => n.wave))).sort((a, b) => a - b);
    const waveIndexMap = new Map<number, number>();
    waveNums.forEach((w, idx) => waveIndexMap.set(w, idx));

    const nodesByWave = new Map<number, DagNode[]>();
    for (const n of trackNodes) {
      const col = waveIndexMap.get(n.wave) ?? 0;
      const arr = nodesByWave.get(col) ?? [];
      arr.push(n);
      nodesByWave.set(col, arr);
    }

    let trackMaxBottom = TOP_PAD;
    const canCollapseClosed = collapseClosed && filter === 'all' && !isolatedChain;

    for (let colIdx = 0; colIdx < waveNums.length; colIdx++) {
      const origWave = waveNums[colIdx];
      const list = [...(nodesByWave.get(colIdx) ?? [])];

      // Group by componentId first, then lane
      list.sort((a, b) => {
        const ca = a.componentId >= 0 ? a.componentId : 9999;
        const cb = b.componentId >= 0 ? b.componentId : 9999;
        if (ca !== cb) return ca - cb;
        return a.lane - b.lane;
      });

      let activeList = list;
      let collapsedClosedCount = 0;
      const closedInWave = list.filter((n) => n.effectiveStatus === 'closed');
      if (
        canCollapseClosed &&
        closedInWave.length >= 4 &&
        !expandedClosedWaves.has(origWave)
      ) {
        activeList = list.filter((n) => n.effectiveStatus !== 'closed');
        collapsedClosedCount = closedInWave.length;
      }

      let curY = TOP_PAD;
      let prevComp: number | null = null;
      for (const node of activeList) {
        if (prevComp !== null && node.componentId !== prevComp) {
          curY += TRACK_GAP;
        }
        posMap.set(node.id, {
          x: LEFT_PAD + colIdx * (nodeW + WAVE_GAP),
          y: curY,
        });
        curY += nodeH + LANE_GAP;
        prevComp = node.componentId;
      }

      let closedStack: { count: number; y: number } | undefined;
      if (collapsedClosedCount > 0) {
        closedStack = { count: collapsedClosedCount, y: curY };
        curY += CLOSED_STACK_H + LANE_GAP;
      }

      trackMaxBottom = Math.max(trackMaxBottom, curY);
      waveColumns.push({
        origWave,
        colIdx,
        x: LEFT_PAD + colIdx * (nodeW + WAVE_GAP),
        summary: epicView.waves.find((w) => w.wave === origWave),
        closedStack,
      });
    }

    const trackCols = Math.max(waveNums.length, 1);
    const tracksStageW =
      trackNodes.length > 0
        ? LEFT_PAD + trackCols * nodeW + Math.max(0, trackCols - 1) * WAVE_GAP + RIGHT_PAD
        : 0;

    // Bottom zone: standalone multi-column grid
    let standaloneDividerY: number | null = null;
    let standaloneClosedStack: { count: number; x: number; y: number } | null = null;
    let standaloneStageW = 0;
    let totalBottom = trackMaxBottom;

    if (standaloneNodes.length > 0) {
      const sortedSolo = [...standaloneNodes].sort((a, b) => {
        const staleDiff = Number(a.isStaleInProgress) - Number(b.isStaleInProgress);
        if (a.effectiveStatus === 'in_progress' && b.effectiveStatus === 'in_progress' && staleDiff !== 0) {
          return staleDiff;
        }
        const sa = STATUS_SORT_ORDER[a.effectiveStatus];
        const sb = STATUS_SORT_ORDER[b.effectiveStatus];
        if (sa !== sb) return sa - sb;
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.ageHours - b.ageHours;
      });

      const closedSolo = sortedSolo.filter((n) => n.effectiveStatus === 'closed');
      let renderSolo = sortedSolo;
      let collapsedSoloCount = 0;

      if (canCollapseClosed && closedSolo.length >= 4 && !standaloneClosedExpanded) {
        renderSolo = sortedSolo.filter((n) => n.effectiveStatus !== 'closed');
        collapsedSoloCount = closedSolo.length;
      }

      const startY = trackNodes.length > 0 ? trackMaxBottom + 24 : 24;
      standaloneDividerY = startY;
      const gridTop = startY + 32;
      const gridCols = Math.max(3, Math.min(5, waveNums.length >= 3 ? waveNums.length : 4));

      renderSolo.forEach((node, idx) => {
        const col = idx % gridCols;
        const row = Math.floor(idx / gridCols);
        posMap.set(node.id, {
          x: LEFT_PAD + col * (nodeW + STANDALONE_GAP_X),
          y: gridTop + row * (nodeH + STANDALONE_GAP_Y),
        });
      });

      const usedCols = Math.min(gridCols, Math.max(renderSolo.length, 1));
      standaloneStageW =
        LEFT_PAD + usedCols * nodeW + Math.max(0, usedCols - 1) * STANDALONE_GAP_X + RIGHT_PAD;

      const soloRows = Math.ceil(renderSolo.length / gridCols);
      let gridBottom = gridTop + soloRows * (nodeH + STANDALONE_GAP_Y);

      if (collapsedSoloCount > 0) {
        standaloneClosedStack = {
          count: collapsedSoloCount,
          x: LEFT_PAD,
          y: gridBottom,
        };
        gridBottom += CLOSED_STACK_H + 16;
      }
      totalBottom = Math.max(totalBottom, gridBottom);
    }

    const stageW = Math.max(tracksStageW, standaloneStageW, 640);
    const stageH = Math.max(totalBottom + BOTTOM_PAD, 360);

    return {
      posMap,
      stageW,
      stageH,
      trackHeight: Math.max(0, (standaloneDividerY ?? stageH) - 16),
      waveColumns,
      standaloneDividerY,
      standaloneClosedStack,
    };
  }, [
    trackNodes,
    standaloneNodes,
    nodeW,
    nodeH,
    collapseClosed,
    filter,
    isolatedChain,
    expandedClosedWaves,
    standaloneClosedExpanded,
    epicView.waves,
  ]);

  const renderedNodes = useMemo(
    () =>
      [...trackNodes, ...standaloneNodes].filter((n) => layout.posMap.has(n.id)),
    [trackNodes, standaloneNodes, layout.posMap],
  );

  layoutMetaRef.current = {
    stageW: layout.stageW,
    stageH: layout.stageH,
    count: renderedNodes.length,
  };

  const applyTransformDom = useCallback((next: { zoom: number; x: number; y: number }) => {
    transformRef.current = next;
    if (stageRef.current) {
      stageRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.zoom})`;
    }
    const vp = viewportSizeRef.current;
    if (minimapViewportRef.current) {
      const z = next.zoom || 1;
      const mm = minimapScaleRef.current;
      const vx = mm.ox + (-next.x / z) * mm.scale;
      const vy = mm.oy + (-next.y / z) * mm.scale;
      const vw = Math.max(4, (vp.w / z) * mm.scale);
      const vh = Math.max(4, (vp.h / z) * mm.scale);
      minimapViewportRef.current.style.transform = `translate3d(${vx}px, ${vy}px, 0)`;
      minimapViewportRef.current.style.width = `${vw}px`;
      minimapViewportRef.current.style.height = `${vh}px`;
    }
    drawEdgesRef.current(next);
    maybeUpdateCullBoundsRef.current(next);
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${Math.round(next.zoom * 100)}%`;
    }
    const nextZoomFar = next.zoom < 0.52;
    setIsZoomFar((prev) => (prev === nextZoomFar ? prev : nextZoomFar));
    const { stageW, stageH, count } = layoutMetaRef.current;
    const nextOverflow = stageW * next.zoom > vp.w || stageH * next.zoom > vp.h || count >= 8;
    setHasOverflow((prev) => (prev === nextOverflow ? prev : nextOverflow));
  }, []);

  const setTransformImmediate = useCallback(
    (next: { zoom: number; x: number; y: number }) => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      pendingTransformRef.current = null;
      applyTransformDom(next);
    },
    [applyTransformDom],
  );

  const scheduleTransform = useCallback(
    (next: { zoom: number; x: number; y: number }) => {
      pendingTransformRef.current = next;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const pending = pendingTransformRef.current;
        pendingTransformRef.current = null;
        if (pending) {
          applyTransformDom(pending);
        }
      });
    },
    [applyTransformDom],
  );

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // Re-sync DOM transforms & overflow after layout, filter, or minimap changes
  useEffect(() => {
    applyTransformDom(pendingTransformRef.current ?? transformRef.current);
  }, [layout.stageW, layout.stageH, renderedNodes.length, showMinimap, hasOverflow, applyTransformDom]);

  // Observe viewport size for minimap & fit calculations (declared after applyTransformDom)
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        viewportSizeRef.current = { w: rect.width, h: rect.height };
        applyTransformDom(pendingTransformRef.current ?? transformRef.current);
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyTransformDom, renderedNodes.length]);

  // Fit graph nicely
  const fitToView = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    viewportSizeRef.current = { w: rect.width, h: rect.height };
    const scaleX = (rect.width - 28) / layout.stageW;
    const scaleY = (rect.height - 28) / layout.stageH;
    const nextZoom = Math.min(1, Math.max(0.25, Math.min(scaleX, scaleY)));
    setTransformImmediate({
      zoom: Number(nextZoom.toFixed(3)),
      x: Math.max(8, Math.round((rect.width - layout.stageW * nextZoom) / 2)),
      y: Math.max(8, Math.round((rect.height - layout.stageH * nextZoom) / 2)),
    });
  }, [layout.stageW, layout.stageH, setTransformImmediate]);

  const focusOnNodeIds = useCallback(
    (ids: string[], minZoom = 0.65) => {
      const el = viewportRef.current;
      if (!el || ids.length === 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      viewportSizeRef.current = { w: rect.width, h: rect.height };

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const id of ids) {
        const p = layout.posMap.get(id);
        if (!p) continue;
        minX = Math.min(minX, p.x);
        minY = Math.min(minY, p.y);
        maxX = Math.max(maxX, p.x + nodeW);
        maxY = Math.max(maxY, p.y + nodeH);
      }

      if (!Number.isFinite(minX)) return;
      const boxW = Math.max(nodeW, maxX - minX + 64);
      const boxH = Math.max(nodeH, maxY - minY + 64);
      const nextZoom = Math.min(
        1.05,
        Math.max(minZoom, Math.min((rect.width - 40) / boxW, (rect.height - 40) / boxH)),
      );
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      setTransformImmediate({
        zoom: Number(nextZoom.toFixed(3)),
        x: Math.round(rect.width / 2 - cx * nextZoom),
        y: Math.round(rect.height / 2 - cy * nextZoom),
      });
    },
    [layout.posMap, nodeW, nodeH, setTransformImmediate],
  );

  // Auto-fit when epic, depth, filter, or isolation changes
  useEffect(() => {
    fitToView();
  }, [epicView.epic.id, epicView.depthModeEffective, filter, isolatedChain, compactCards]);

  // If opened with a pinned node from Portfolio active stream, focus camera onto it
  const lastFocusedPropRef = useRef<string | null>(null);
  useEffect(() => {
    if (pinnedNodeId && pinnedNodeId !== lastFocusedPropRef.current && layout.posMap.has(pinnedNodeId)) {
      lastFocusedPropRef.current = pinnedNodeId;
      focusOnNodeIds([pinnedNodeId], 0.85);
    }
  }, [pinnedNodeId, layout.posMap, focusOnNodeIds]);

  const computeZoomTransform = useCallback(
    (
      prev: { zoom: number; x: number; y: number },
      factor: number,
      clientX?: number,
      clientY?: number,
    ) => {
      const el = viewportRef.current;
      const rect = el?.getBoundingClientRect();
      const nextZoom = Math.min(2.0, Math.max(0.2, prev.zoom * factor));
      if (!rect || rect.width <= 0 || rect.height <= 0) {
        return { ...prev, zoom: nextZoom };
      }
      const cx = clientX !== undefined ? clientX - rect.left : rect.width / 2;
      const cy = clientY !== undefined ? clientY - rect.top : rect.height / 2;
      const ratio = nextZoom / prev.zoom;
      return {
        zoom: nextZoom,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    },
    [],
  );

  const zoomAtPoint = useCallback(
    (factor: number, clientX?: number, clientY?: number) => {
      const base = pendingTransformRef.current ?? transformRef.current;
      setTransformImmediate(computeZoomTransform(base, factor, clientX, clientY));
    },
    [computeZoomTransform, setTransformImmediate],
  );

  // Native non-passive wheel listener for smooth trackpad pinch-to-zoom and 2-finger pan
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const base = pendingTransformRef.current ?? transformRef.current;
      if (e.ctrlKey || e.metaKey) {
        const rawDelta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        const clampedDelta = Math.max(-40, Math.min(40, rawDelta));
        const factor = Math.exp(-clampedDelta * 0.0075);
        scheduleTransform(computeZoomTransform(base, factor, e.clientX, e.clientY));
      } else {
        scheduleTransform({
          ...base,
          x: base.x - e.deltaX,
          y: base.y - e.deltaY,
        });
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [renderedNodes.length, computeZoomTransform, scheduleTransform]);

  // Search matches
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return renderedNodes.filter((n) =>
      `${n.id} ${n.title} ${n.assignee ?? ''}`.toLowerCase().includes(q),
    );
  }, [renderedNodes, searchQuery]);

  const jumpToSearchMatch = (idxOffset = 0) => {
    if (searchMatches.length === 0) return;
    const nextIdx = (searchMatchIdx + idxOffset + searchMatches.length) % searchMatches.length;
    setSearchMatchIdx(nextIdx);
    const target = searchMatches[nextIdx];
    onPinNode(target.id);
    focusOnNodeIds([target.id], 0.9);
  };

  const handleJumpToActive = () => {
    const live = renderedNodes.filter(
      (n) => n.effectiveStatus === 'in_progress' && !n.isStaleInProgress,
    );
    const target =
      live.length > 0
        ? live
        : renderedNodes.filter((n) => n.effectiveStatus === 'in_progress').length > 0
          ? renderedNodes.filter((n) => n.effectiveStatus === 'in_progress')
          : renderedNodes.filter((n) => n.effectiveStatus === 'ready');

    if (target.length > 0) {
      focusOnNodeIds(
        target.slice(0, 6).map((n) => n.id),
        0.75,
      );
      if (target.length === 1) {
        onPinNode(target[0].id);
      }
    }
  };

  // Connected highlight set for pinned node
  const focusNodeId = pinnedNodeId;
  const connectedSet = useMemo(() => {
    if (!focusNodeId || !layout.posMap.has(focusNodeId)) return null;
    const allowed = new Set(renderedNodes.map((n) => n.id));
    return computeChainSet(focusNodeId, allowed).set;
  }, [focusNodeId, layout.posMap, renderedNodes, computeChainSet]);

  const visibleEdges = useMemo(
    () =>
      epicView.edges.filter(
        (e) => layout.posMap.has(e.from) && layout.posMap.has(e.to),
      ),
    [epicView.edges, layout.posMap],
  );

  const visibleSoftEdges = useMemo(
    () =>
      showSoftEdges
        ? epicView.softEdges.filter(
            (e) => layout.posMap.has(e.from) && layout.posMap.has(e.to),
          )
        : [],
    [showSoftEdges, epicView.softEdges, layout.posMap],
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.br-dag-node, .br-chain-focus-bar, .br-minimap, .br-wave-closed-stack')) {
      return;
    }
    const cur = pendingTransformRef.current ?? transformRef.current;
    setIsDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: cur.x,
      panY: cur.y,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOrigin.current) return;
    const origin = dragOrigin.current;
    const dx = e.clientX - origin.x;
    const dy = e.clientY - origin.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      origin.moved = true;
    }
    const base = pendingTransformRef.current ?? transformRef.current;
    scheduleTransform({
      ...base,
      x: origin.panX + dx,
      y: origin.panY + dy,
    });
  };

  const handleMouseUp = () => {
    const moved = dragOrigin.current?.moved ?? false;
    setIsDragging(false);
    dragOrigin.current = null;
    if (!moved && !isolatedChain && pinnedNodeId) {
      onPinNode(null);
    }
  };

  // Sync theme colors for 2D canvas renderers when host theme toggles
  useEffect(() => {
    themeColorsRef.current = readCanvasThemeColors();
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    const observer = new MutationObserver(() => {
      themeColorsRef.current = readCanvasThemeColors();
      setThemeVersion((v) => v + 1);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style', 'class'],
    });
    return () => observer.disconnect();
  }, []);

  // Buffered DOM virtualization for large DAGs
  const maybeUpdateCullBounds = useCallback(
    (next: { zoom: number; x: number; y: number }) => {
      const shouldVirtualize =
        renderedNodes.length > VIRTUALIZE_NODE_THRESHOLD ||
        layout.waveColumns.length > VIRTUALIZE_WAVE_THRESHOLD;
      if (!shouldVirtualize) {
        if (cullBoundsRef.current !== null) {
          cullBoundsRef.current = null;
          setCullBounds(null);
        }
        return;
      }
      const vp = viewportSizeRef.current;
      if (vp.w <= 0 || vp.h <= 0) return;
      const z = next.zoom > 0 ? next.zoom : 1;
      const visible = computeVisibleWorldRect(next, vp, 0);
      const currentBuffered = cullBoundsRef.current;
      if (
        !currentBuffered ||
        !isViewportInsideSafeMargin(visible, currentBuffered, SAFE_MARGIN_SCREEN_PX / z)
      ) {
        const nextBuffered = computeVisibleWorldRect(next, vp, OVERSCAN_SCREEN_PX / z);
        cullBoundsRef.current = nextBuffered;
        setCullBounds(nextBuffered);
      }
    },
    [renderedNodes.length, layout.waveColumns.length],
  );

  maybeUpdateCullBoundsRef.current = maybeUpdateCullBounds;

  useEffect(() => {
    cullBoundsRef.current = null;
    maybeUpdateCullBounds(transformRef.current);
  }, [maybeUpdateCullBounds]);

  // Precompute Bezier edge geometry and world-space bounding boxes once per layout/filter change
  const precomputedEdges = useMemo<PrecomputedEdge[]>(
    () => buildEdgeGeometries(visibleEdges, visibleSoftEdges, layout.posMap, nodeW, nodeH),
    [visibleEdges, visibleSoftEdges, layout.posMap, nodeW, nodeH],
  );

  // Draw visible DAG edges onto viewport-sized 2D canvas
  const drawEdgesCanvas = useCallback(
    (transform: { zoom: number; x: number; y: number }) => {
      const canvas = edgeCanvasRef.current;
      const vp = viewportSizeRef.current;
      if (!canvas || vp.w <= 0 || vp.h <= 0 || layout.stageW <= 0 || layout.stageH <= 0) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(vp.w * dpr));
      const targetH = Math.max(1, Math.round(vp.h * dpr));
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const z = transform.zoom > 0 ? transform.zoom : 1;
      ctx.setTransform(z * dpr, 0, 0, z * dpr, transform.x * dpr, transform.y * dpr);

      const visibleRect = computeVisibleWorldRect(transform, vp, 24 / z);
      const colors = themeColorsRef.current;
      const drawArrows = z >= 0.35;

      // Soft edges drawn first underneath dependency edges
      for (const item of precomputedEdges) {
        if (!rectsIntersect(item.bbox, visibleRect)) continue;
        const { edge, isSoft, x1, y1, cp1x, cp1y, cp2x, cp2y, x2, y2 } = item;
        const isHighlighted =
          connectedSet === null || (connectedSet.has(edge.from) && connectedSet.has(edge.to));

        if (isSoft) {
          ctx.strokeStyle = colors.textFaint;
          ctx.lineWidth = 1.3;
          ctx.globalAlpha = isHighlighted ? 0.55 : 0.12;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
          ctx.stroke();
          continue;
        }

        const strokeColor = edge.isCyclic
          ? colors.blocked
          : edge.isCritical
            ? colors.ready
            : edge.isActiveFlow
              ? colors.progress
              : colors.border;

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = edge.isCritical || edge.isActiveFlow ? 2.2 : 1.5;
        ctx.globalAlpha = isHighlighted ? (edge.isCritical || edge.isActiveFlow ? 0.95 : 0.72) : 0.14;
        ctx.setLineDash(edge.isActiveFlow && !edge.isCyclic ? [6, 4] : []);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
        ctx.stroke();

        if (drawArrows) {
          const angle = Math.atan2(y2 - cp2y, x2 - cp2x);
          const arrowSize = edge.isCritical || edge.isActiveFlow ? 6.5 : 5.5;
          ctx.save();
          ctx.translate(x2, y2);
          ctx.rotate(angle);
          ctx.fillStyle = strokeColor;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-arrowSize * 1.4, -arrowSize * 0.65);
          ctx.lineTo(-arrowSize * 1.05, 0);
          ctx.lineTo(-arrowSize * 1.4, arrowSize * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    },
    [precomputedEdges, connectedSet, layout.stageW, layout.stageH, themeVersion],
  );

  drawEdgesRef.current = drawEdgesCanvas;

  useEffect(() => {
    drawEdgesCanvas(transformRef.current);
  }, [drawEdgesCanvas]);

  // Draw static minimap canvas once per layout/selection/theme change
  useEffect(() => {
    const canvas = minimapCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (layout.stageW <= 0 || layout.stageH <= 0) return;

    const scale = Math.min(MINIMAP_W / layout.stageW, MINIMAP_H / layout.stageH);
    const ox = (MINIMAP_W - layout.stageW * scale) / 2;
    const oy = (MINIMAP_H - layout.stageH * scale) / 2;
    minimapScaleRef.current = { scale, ox, oy };

    ctx.setTransform(MINIMAP_DPR, 0, 0, MINIMAP_DPR, 0, 0);
    const colors = themeColorsRef.current;

    for (const node of renderedNodes) {
      const pos = layout.posMap.get(node.id);
      if (!pos) continue;
      ctx.globalAlpha = connectedSet === null || connectedSet.has(node.id) ? 0.9 : 0.25;
      ctx.fillStyle = minimapColorForStatus(node.effectiveStatus, colors);
      ctx.fillRect(
        ox + pos.x * scale,
        oy + pos.y * scale,
        Math.max(2, nodeW * scale),
        Math.max(1.5, nodeH * scale),
      );
    }
    ctx.globalAlpha = 1;

    applyTransformDom(transformRef.current);
  }, [renderedNodes, layout, nodeW, nodeH, connectedSet, themeVersion, showMinimap, hasOverflow, applyTransformDom]);

  // Minimap interaction
  const panFromMinimapEvent = (e: React.MouseEvent<HTMLDivElement>) => {
    const mmEl = minimapRef.current;
    if (!mmEl) return;
    const rect = mmEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const localX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const localY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const mm = minimapScaleRef.current;
    const canvasX = (localX / rect.width) * MINIMAP_W;
    const canvasY = (localY / rect.height) * MINIMAP_H;
    const stageX = Math.max(0, Math.min(layout.stageW, (canvasX - mm.ox) / (mm.scale || 1)));
    const stageY = Math.max(0, Math.min(layout.stageH, (canvasY - mm.oy) / (mm.scale || 1)));
    const vp = viewportSizeRef.current;
    const base = pendingTransformRef.current ?? transformRef.current;
    scheduleTransform({
      ...base,
      x: Math.round(vp.w / 2 - stageX * base.zoom),
      y: Math.round(vp.h / 2 - stageY * base.zoom),
    });
  };

  const virtualizedNodes = useMemo(() => {
    if (renderedNodes.length <= VIRTUALIZE_NODE_THRESHOLD || !cullBounds) {
      return renderedNodes;
    }
    return renderedNodes.filter((node) => {
      if (node.id === pinnedNodeId) return true;
      const pos = layout.posMap.get(node.id);
      if (!pos) return false;
      return rectsIntersect(
        { left: pos.x, top: pos.y, right: pos.x + nodeW, bottom: pos.y + nodeH },
        cullBounds,
      );
    });
  }, [renderedNodes, cullBounds, pinnedNodeId, layout.posMap, nodeW, nodeH]);

  const visibleWaveColumns = useMemo(() => {
    if (layout.waveColumns.length <= VIRTUALIZE_WAVE_THRESHOLD || !cullBounds) {
      return layout.waveColumns;
    }
    return layout.waveColumns.filter((col) =>
      rectsIntersect(
        {
          left: col.x - 10,
          top: 0,
          right: col.x + nodeW + 10,
          bottom: layout.trackHeight,
        },
        cullBounds,
      ),
    );
  }, [layout.waveColumns, layout.trackHeight, cullBounds, nodeW]);

  const nodesLayer = useMemo(
    () =>
      virtualizedNodes.map((node) => {
        const pos = layout.posMap.get(node.id);
        if (!pos) return null;
        return (
          <DagNodeCard
            key={node.id}
            node={node}
            x={pos.x}
            y={pos.y}
            nodeW={nodeW}
            nodeH={nodeH}
            compactCards={compactCards}
            isSelected={pinnedNodeId === node.id}
            isDimmed={connectedSet !== null && !connectedSet.has(node.id)}
            t={t}
            onPinNode={onPinNode}
            onOpenDrawer={onOpenDrawer}
            onDrillInto={onDrillInto}
          />
        );
      }),
    [virtualizedNodes, layout.posMap, pinnedNodeId, connectedSet, compactCards, nodeW, nodeH, onPinNode, onOpenDrawer, onDrillInto, t],
  );

  const pinnedNode = pinnedNodeId ? epicView.nodes.find((n) => n.id === pinnedNodeId) : null;
  const hasAnyStandalone = countsByFilter.standalone > 0;

  return (
    <div className="br-dag-shell">
      <div className="br-dag-toolbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <div className="br-seg">
            <button
              type="button"
              className={`br-seg-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
              title={t.dagFilterAllTooltip}
            >
              {t.dagFilterAll(epicView.nodes.length)}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${filter === 'live' ? 'active' : ''}`}
              onClick={() => setFilter('live')}
              title={t.dagFilterLiveTooltip}
            >
              {t.dagFilterLive(countsByFilter.live)}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${filter === 'active_chains' ? 'active' : ''}`}
              onClick={() => setFilter('active_chains')}
              title={t.dagFilterChainsTooltip}
            >
              {t.dagFilterChains}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${filter === 'open_only' ? 'active' : ''}`}
              onClick={() => setFilter('open_only')}
              title={t.dagFilterOpenTooltip}
            >
              {t.dagFilterOpen}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${filter === 'critical' ? 'active' : ''}`}
              onClick={() => setFilter('critical')}
              title={t.dagFilterCritTooltip}
            >
              {t.dagFilterCrit(epicView.parallelism.criticalPathLength)}
            </button>
            {countsByFilter.stale > 0 && (
              <button
                type="button"
                className={`br-seg-btn ${filter === 'stale' ? 'active' : ''}`}
                onClick={() => setFilter('stale')}
                title={t.dagFilterStaleTooltip}
              >
                {t.dagFilterStale(countsByFilter.stale)}
              </button>
            )}
          </div>

          {epicView.hasNestedHierarchy && (
            <div className="br-seg" title={t.depthSegTitle}>
              <button
                type="button"
                className={`br-seg-btn ${epicView.depthModeEffective === 'milestones' ? 'active' : ''}`}
                onClick={() => onChangeDepthMode('milestones')}
                title={t.depthMilestonesTooltip}
              >
                {t.depthMilestones}
              </button>
              <button
                type="button"
                className={`br-seg-btn ${epicView.depthModeEffective === 'all' ? 'active' : ''}`}
                onClick={() => onChangeDepthMode('all')}
                title={t.depthAllTooltip}
              >
                {t.depthAll(epicView.totalDescendants)}
              </button>
            </div>
          )}

          <button
            type="button"
            className={`br-btn ${compactCards ? 'br-btn-active' : ''}`}
            onClick={() => setCompactCards((v) => !v)}
            title={t.compactCardsTitle}
          >
            {t.compactCardsBtn}
          </button>

          {filter === 'all' && !isolatedChain && (
            <button
              type="button"
              className={`br-btn ${collapseClosed ? 'br-btn-active' : ''}`}
              onClick={() => setCollapseClosed((v) => !v)}
              title={t.foldClosedTitle}
            >
              {t.foldClosedBtn}
            </button>
          )}

          {hasAnyStandalone && !isolatedChain && (
            <button
              type="button"
              className={`br-btn ${showStandalone ? 'br-btn-active' : ''}`}
              onClick={() => setShowStandalone((v) => !v)}
              title={t.standaloneTitle}
            >
              {t.standaloneBtn(countsByFilter.standalone)}
            </button>
          )}

          {epicView.softEdges.length > 0 && (
            <button
              type="button"
              className={`br-btn ${showSoftEdges ? 'br-btn-active' : ''}`}
              onClick={() => onToggleSoftEdges(!showSoftEdges)}
              title={t.softEdgesTitle}
            >
              {t.softEdgesBtn(epicView.softEdges.length)}
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <input
              type="text"
              className="br-input"
              style={{ width: 132, padding: '4px 7px' }}
              placeholder={t.searchNodesPlaceholder}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchMatchIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  jumpToSearchMatch(e.shiftKey ? -1 : 1);
                }
              }}
            />
            {searchQuery.trim() && (
              <button
                type="button"
                className="br-btn"
                onClick={() => jumpToSearchMatch(1)}
                title={t.nextMatchTitle}
              >
                {searchMatches.length > 0
                  ? `${(searchMatchIdx % searchMatches.length) + 1}/${searchMatches.length}`
                  : '0'}
              </button>
            )}
          </div>

          <button
            type="button"
            className="br-btn"
            onClick={handleJumpToActive}
            title={t.jumpActiveTitle}
          >
            {t.jumpActiveBtn}
          </button>

          <button
            type="button"
            className={`br-btn ${showMinimap ? 'br-btn-active' : ''}`}
            onClick={() => setShowMinimap((v) => !v)}
            title={t.minimapTitle}
          >
            🗺
          </button>

          <button
            type="button"
            className="br-btn"
            onClick={() => zoomAtPoint(1 / 1.15)}
            title={t.zoomOutTitle}
          >
            −
          </button>
          <span
            ref={zoomLabelRef}
            className="br-mono"
            style={{ minWidth: 40, textAlign: 'center' }}
            title={t.zoomLevelTitle}
          >
            {Math.round(transformRef.current.zoom * 100)}%
          </span>
          <button
            type="button"
            className="br-btn"
            onClick={() => zoomAtPoint(1.15)}
            title={t.zoomInTitle}
          >
            +
          </button>
          <button type="button" className="br-btn" onClick={fitToView} title={t.fitBtnTitle}>
            {t.fitBtn}
          </button>
        </div>
      </div>

      {renderedNodes.length === 0 ? (
        <div className="br-empty">{t.noNodesMatched}</div>
      ) : (
        <div
          ref={viewportRef}
          className={`br-dag-viewport ${isDragging ? 'dragging' : ''} ${isZoomFar ? 'zoom-far' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            if (isDragging) handleMouseUp();
          }}
        >
          {/* Floating Chain Focus Bar */}
          {pinnedNode && pinnedChainInfo && (
            <div className="br-chain-focus-bar" onClick={(e) => e.stopPropagation()}>
              <span className="br-mono" style={{ fontWeight: 700 }}>
                {pinnedNode.id}
              </span>
              <span
                style={{ color: 'var(--br-text-muted)' }}
                title={t.chainFocusSummaryTooltip(
                  pinnedChainInfo.upstreamCount,
                  pinnedChainInfo.downstreamCount,
                )}
              >
                {t.chainFocusSummary(pinnedChainInfo.upstreamCount, pinnedChainInfo.downstreamCount)}
              </span>
              <button
                type="button"
                className={`br-btn ${isolatedChain ? 'br-btn-primary' : ''}`}
                onClick={() => setIsolatedChain((v) => !v)}
              >
                {isolatedChain ? t.showFullGraphBtn : t.isolateChainBtn}
              </button>
              <button
                type="button"
                className="br-btn"
                onClick={() => onOpenDrawer(pinnedNode.id)}
              >
                {t.detailsBtn}
              </button>
              <button
                type="button"
                className="br-btn"
                onClick={() => {
                  setIsolatedChain(false);
                  onPinNode(null);
                }}
                aria-label={t.clearSelectionAria}
              >
                ✕
              </button>
            </div>
          )}

          {/* Viewport-sized 2D Canvas for DAG Edges */}
          <canvas ref={edgeCanvasRef} className="br-dag-edge-canvas" />

          <div
            ref={stageRef}
            className="br-dag-stage"
            style={{
              width: layout.stageW,
              height: layout.stageH,
              transform: `translate3d(${transformRef.current.x}px, ${transformRef.current.y}px, 0) scale(${transformRef.current.zoom})`,
            }}
          >
            {/* Wave column backgrounds and headers (Top Connected Tracks Zone) */}
            {visibleWaveColumns.map((col) => {
              const summary = col.summary;
              const isParallel = Boolean(summary?.isParallelZone);
              return (
                <React.Fragment key={col.origWave}>
                  <div
                    className={`br-wave-col-bg ${isParallel ? 'parallel' : ''}`}
                    style={{
                      left: col.x - 10,
                      width: nodeW + 20,
                      bottom: 'auto',
                      height: layout.trackHeight,
                    }}
                  />
                  <div className="br-wave-header" style={{ left: col.x - 4, width: nodeW + 8 }}>
                    <div
                      className="br-wave-title"
                      title={t.waveHeaderTooltip(col.origWave + 1, Boolean(summary?.hasSyncGate))}
                    >
                      {t.waveTitle(col.origWave + 1, Boolean(summary?.hasSyncGate))}
                    </div>
                    <div
                      className="br-wave-sub"
                      title={
                        summary
                          ? t.waveSummaryTooltip(
                              summary.total,
                              summary.inProgress,
                              summary.ready,
                              summary.closed,
                            )
                          : undefined
                      }
                    >
                      {summary
                        ? t.waveSummary(summary.total, summary.inProgress, summary.ready, summary.closed)
                        : ''}
                    </div>
                  </div>
                  {col.closedStack && (
                    <button
                      type="button"
                      className="br-wave-closed-stack"
                      style={{
                        left: col.x,
                        top: col.closedStack.y,
                        width: nodeW,
                        height: CLOSED_STACK_H,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedClosedWaves((prev) => {
                          const next = new Set(prev);
                          next.add(col.origWave);
                          return next;
                        });
                      }}
                    >
                      <span>{t.waveClosedStack(col.closedStack.count)}</span>
                      <span>{t.showMoreBtn}</span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}

            {/* Standalone section divider & collapsed stack */}
            {useStandaloneGrid && layout.standaloneDividerY !== null && (
              <div className="br-track-divider" style={{ top: layout.standaloneDividerY }}>
                {t.standaloneDivider(standaloneNodes.length)}
              </div>
            )}

            {layout.standaloneClosedStack && (
              <button
                type="button"
                className="br-wave-closed-stack"
                style={{
                  left: layout.standaloneClosedStack.x,
                  top: layout.standaloneClosedStack.y,
                  width: nodeW,
                  height: CLOSED_STACK_H,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setStandaloneClosedExpanded(true);
                }}
              >
                <span>{t.standaloneClosedStack(layout.standaloneClosedStack.count)}</span>
                <span>{t.showMoreBtn}</span>
              </button>
            )}

            {/* Nodes */}
            {nodesLayer}
          </div>

          {/* Minimap overlay */}
          {showMinimap && hasOverflow && (
            <div
              ref={minimapRef}
              className="br-minimap"
              onMouseDown={(e) => {
                e.stopPropagation();
                minimapDragging.current = true;
                panFromMinimapEvent(e);
              }}
              onMouseMove={(e) => {
                if (minimapDragging.current) {
                  e.stopPropagation();
                  panFromMinimapEvent(e);
                }
              }}
              onMouseUp={(e) => {
                e.stopPropagation();
                minimapDragging.current = false;
              }}
              onMouseLeave={() => {
                minimapDragging.current = false;
              }}
            >
              <canvas
                ref={minimapCanvasRef}
                width={MINIMAP_W * MINIMAP_DPR}
                height={MINIMAP_H * MINIMAP_DPR}
                className="br-minimap-canvas"
              />
              <div ref={minimapViewportRef} className="br-minimap-viewport" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
