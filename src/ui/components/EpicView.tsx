import React, { useState } from 'react';
import { useI18n } from '../i18n.js';
import type { DepthMode, EpicRadarView } from '../types.js';
import { ChainsView } from './ChainsView.js';
import { DagCanvas } from './DagCanvas.js';
import { PriorityPill, ProgressBar, StatusBadge } from './StatusBadge.js';

interface EpicViewProps {
  epicView: EpicRadarView;
  subTab: 'dag' | 'chains';
  onSubTabChange: (tab: 'dag' | 'chains') => void;
  pinnedNodeId: string | null;
  showSoftEdges: boolean;
  onBackToPortfolio: () => void;
  onOpenEpic: (epicId: string, focusIssueId?: string, depthMode?: DepthMode) => void;
  onPinNode: (nodeId: string | null) => void;
  onOpenDrawer: (nodeId: string) => void;
  onToggleSoftEdges: (next: boolean) => void;
}

export const EpicView: React.FC<EpicViewProps> = ({
  epicView,
  subTab,
  onSubTabChange,
  pinnedNodeId,
  showSoftEdges,
  onBackToPortfolio,
  onOpenEpic,
  onPinNode,
  onOpenDrawer,
  onToggleSoftEdges,
}) => {
  const { t } = useI18n();
  const [compactHeader, setCompactHeader] = useState(false);
  const { epic, breadcrumbs, counts, parallelism, pulse } = epicView;

  return (
    <div className={subTab === 'dag' ? 'br-epic-wrap dag-mode' : 'br-epic-wrap'}>
      <div className={`br-epic-header ${compactHeader ? 'compact' : ''}`}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div className="br-breadcrumbs">
            <button type="button" className="br-btn" onClick={onBackToPortfolio}>
              {t.backToPortfolio}
            </button>
            {breadcrumbs.map((crumb) => (
              <React.Fragment key={crumb.id}>
                <span>/</span>
                <button
                  type="button"
                  className="br-crumb-btn"
                  onClick={() => onOpenEpic(crumb.id)}
                  title={crumb.title}
                >
                  <span className="br-mono">{crumb.id}</span>
                </button>
              </React.Fragment>
            ))}
            <span>/</span>
            <span className="br-mono" style={{ fontWeight: 700, color: 'var(--br-text)' }}>
              {epic.id}
            </span>

            {compactHeader && (
              <>
                <span
                  style={{
                    fontWeight: 700,
                    color: 'var(--br-text)',
                    maxWidth: 320,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginLeft: 4,
                  }}
                  title={epic.title}
                >
                  {epic.title}
                </span>
                <span
                  className="br-pill"
                  title={t.epicCompactProgressTooltip(counts.completionPct, counts.closed, counts.total)}
                >
                  <strong>{counts.completionPct}%</strong> ({counts.closed}/{counts.total})
                </span>
                {pulse.liveInProgress7d > 0 && (
                  <span
                    className="br-pill br-pill-accent"
                    title={t.epicLivePillTooltip(pulse.liveInProgress7d, pulse.liveInProgress24h)}
                  >
                    {t.liveHeaderPill(pulse.liveInProgress7d)}
                  </span>
                )}
                {pulse.closedLast7d > 0 && (
                  <span
                    className="br-pill br-pill-velocity"
                    title={t.closed7dTooltip(pulse.closedLast7d, pulse.closedLast24h)}
                  >
                    {t.closed7dPill(pulse.closedLast7d)}
                  </span>
                )}
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <div className="br-seg">
              <button
                type="button"
                className={`br-seg-btn ${subTab === 'dag' ? 'active' : ''}`}
                onClick={() => onSubTabChange('dag')}
                title={t.dagMapTabTooltip}
              >
                {t.dagMapTab}
              </button>
              <button
                type="button"
                className={`br-seg-btn ${subTab === 'chains' ? 'active' : ''}`}
                onClick={() => onSubTabChange('chains')}
                title={t.chainsMilestonesTabTooltip}
              >
                {t.chainsMilestonesTab(epicView.activeChains.length)}
              </button>
            </div>
            <button
              type="button"
              className="br-btn"
              onClick={() => setCompactHeader((v) => !v)}
              title={compactHeader ? t.expandHeaderTitle : t.collapseHeaderTitle}
            >
              {compactHeader ? t.expandHeaderBtn : t.collapseHeaderBtn}
            </button>
          </div>
        </div>

        {!compactHeader && (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <PriorityPill priority={epic.priority} />
              <StatusBadge
                status={
                  epic.effectiveStatus === 'ready' && pulse.liveInProgress7d > 0
                    ? 'in_progress'
                    : epic.effectiveStatus
                }
                isEpic
              />
              <span style={{ fontSize: 16, fontWeight: 700 }}>{epic.title}</span>
              {pulse.closedLast7d > 0 && (
                <span
                  className="br-pill br-pill-velocity"
                  title={t.closed7dTooltip(pulse.closedLast7d, pulse.closedLast24h)}
                >
                  {t.closed7dHeaderPill(pulse.closedLast7d)}
                </span>
              )}
            </div>

            <ProgressBar counts={counts} />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <span
                className="br-pill br-pill-accent"
                title={t.epicLivePillTooltip(pulse.liveInProgress7d, pulse.liveInProgress24h)}
              >
                {t.epicLivePill} <strong>{pulse.liveInProgress7d}</strong>
                {pulse.liveInProgress24h > 0 ? t.in24hParen(pulse.liveInProgress24h) : ''}
              </span>
              {pulse.staleInProgress > 0 && (
                <span
                  className="br-pill br-pill-stale"
                  title={t.epicStalePillTooltip(pulse.staleInProgress)}
                >
                  {t.epicStalePill} <strong>{pulse.staleInProgress}</strong>
                </span>
              )}
              <span
                className="br-pill"
                title={t.epicReadyPillTooltip(parallelism.readyParallelCount)}
              >
                {t.epicReadyPill} <strong>{parallelism.readyParallelCount}</strong>
              </span>
              <span
                className="br-pill"
                title={t.epicWaveWidthTooltip(parallelism.maxWaveWidth)}
              >
                {t.epicWaveWidthPill} <strong>{parallelism.maxWaveWidth}</strong>
              </span>
              <span
                className="br-pill"
                title={t.epicForkCountTooltip(parallelism.forkCount)}
              >
                ⑂ Fork: <strong>{parallelism.forkCount}</strong>
              </span>
              <span
                className="br-pill"
                title={t.epicSyncGateCountTooltip(parallelism.syncGateCount)}
              >
                ⑃ {t.epicMilestonesPrefix} <strong>{parallelism.syncGateCount}</strong>
              </span>
              <span
                className="br-pill"
                title={t.epicCritPathTooltip(parallelism.criticalPathLength)}
              >
                {t.epicCritPathPill} <strong>{parallelism.criticalPathLength}</strong>
              </span>
              {epicView.hasNestedHierarchy && (
                <span
                  className="br-pill"
                  title={t.epicTreeTooltip(epicView.totalDescendants)}
                >
                  {t.epicTreePill} <strong>{epicView.totalDescendants}</strong>
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {subTab === 'dag' ? (
        <DagCanvas
          epicView={epicView}
          pinnedNodeId={pinnedNodeId}
          showSoftEdges={showSoftEdges}
          onToggleSoftEdges={onToggleSoftEdges}
          onChangeDepthMode={(mode) => onOpenEpic(epic.id, undefined, mode)}
          onPinNode={onPinNode}
          onOpenDrawer={onOpenDrawer}
          onDrillInto={(nodeId) => onOpenEpic(nodeId)}
        />
      ) : (
        <ChainsView epicView={epicView} onSelectNode={onOpenDrawer} />
      )}
    </div>
  );
};
