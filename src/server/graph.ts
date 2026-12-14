import type {
  ActiveChain,
  BdIssueBrief,
  BottleneckInfo,
  ChainNodeRef,
  DagEdge,
  DagNode,
  DepthMode,
  EffectiveStatus,
  EpicActiveItem,
  EpicBreadcrumb,
  EpicRadarView,
  FreshnessLevel,
  MilestoneInfo,
  MiniWaveSummary,
  PortfolioActiveStream,
  PortfolioEpicCard,
  PortfolioSummary,
  StatusCounts,
  WaveSummary,
} from './types.js';

const BLOCKING_DEP_TYPES = new Set(['blocks', 'conditional-blocks', 'waits-for']);
const SOFT_DEP_TYPES = new Set(['related', 'relates-to', 'discovered-from', 'supersedes']);
const STALE_HOURS = 168; // 7 days

function computeAgeHours(iso: string | null | undefined, nowMs: number): number {
  if (!iso) return 9999;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return 9999;
  return Math.max(0, (nowMs - ms) / 3_600_000);
}

function classifyFreshness(ageHours: number): FreshnessLevel {
  if (ageHours < 24) return 'hot';
  if (ageHours < STALE_HOURS) return 'recent';
  if (ageHours < 720) return 'aging';
  return 'stale';
}

function isClosedWithinHours(
  closedAt: string | null | undefined,
  nowMs: number,
  hours: number,
): boolean {
  if (!closedAt) return false;
  return computeAgeHours(closedAt, nowMs) <= hours;
}

function pickLastTouched(issue: BdIssueBrief, extraDates: Array<string | null | undefined> = []): string | null {
  let best: string | null = issue.updated_at ?? issue.started_at ?? issue.created_at ?? null;
  for (const candidate of extraDates) {
    if (candidate && (!best || candidate > best)) {
      best = candidate;
    }
  }
  return best;
}

export function clampAssignee(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  if (trimmed.length <= 28) return trimmed;
  return `${trimmed.slice(0, 26)}…`;
}

interface HierarchyGraph {
  byId: Map<string, BdIssueBrief>;
  parentOf: Map<string, string>;
  childrenOf: Map<string, string[]>;
  blockingPrereqs: Map<string, Set<string>>;
  blockingDependents: Map<string, Set<string>>;
  softLinks: Map<string, Array<{ targetId: string; type: string }>>;
  effectiveStatusOf: Map<string, EffectiveStatus>;
  hasOpenBlockersOf: Map<string, boolean>;
}

function addToSetMap(map: Map<string, Set<string>>, key: string, value: string): void {
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(value);
}

const hierarchyGraphCache = new WeakMap<BdIssueBrief[], HierarchyGraph>();

export function buildHierarchyGraph(issues: BdIssueBrief[]): HierarchyGraph {
  const cached = hierarchyGraphCache.get(issues);
  if (cached) {
    return cached;
  }
  const byId = new Map<string, BdIssueBrief>();
  for (const issue of issues) {
    if (issue && issue.id) {
      byId.set(issue.id, issue);
    }
  }

  const parentOf = new Map<string, string>();
  const childrenSetMap = new Map<string, Set<string>>();
  const blockingPrereqs = new Map<string, Set<string>>();
  const blockingDependents = new Map<string, Set<string>>();
  const softLinks = new Map<string, Array<{ targetId: string; type: string }>>();

  for (const issue of byId.values()) {
    // 1. Parent from explicit `parent` field or `parent-child` dependency
    let parentId: string | null =
      issue.parent && issue.parent !== issue.id && byId.has(issue.parent) ? issue.parent : null;

    if (Array.isArray(issue.dependencies)) {
      for (const dep of issue.dependencies) {
        const depType = dep.type || '';
        const prereqId = dep.depends_on_id;
        const targetId = dep.issue_id || issue.id;

        if (depType === 'parent-child') {
          if (targetId === issue.id && prereqId && prereqId !== issue.id && byId.has(prereqId)) {
            if (!parentId) parentId = prereqId;
          }
          continue;
        }

        if (BLOCKING_DEP_TYPES.has(depType)) {
          if (targetId === issue.id && prereqId && prereqId !== issue.id && byId.has(prereqId)) {
            addToSetMap(blockingPrereqs, issue.id, prereqId);
            addToSetMap(blockingDependents, prereqId, issue.id);
          }
          continue;
        }

        if (SOFT_DEP_TYPES.has(depType)) {
          if (targetId === issue.id && prereqId && prereqId !== issue.id && byId.has(prereqId)) {
            const list = softLinks.get(issue.id) ?? [];
            list.push({ targetId: prereqId, type: depType });
            softLinks.set(issue.id, list);
          }
        }
      }
    }

    // 2. Fallback dot-prefix parent inference (e.g. vss-dbg3.3.1 -> vss-dbg3.3)
    if (!parentId && issue.id.includes('.')) {
      const lastDot = issue.id.lastIndexOf('.');
      const candidate = issue.id.slice(0, lastDot);
      if (candidate && candidate !== issue.id && byId.has(candidate)) {
        parentId = candidate;
      }
    }

    if (parentId) {
      parentOf.set(issue.id, parentId);
    }
  }

  // Break any accidental parent cycles
  for (const id of Array.from(parentOf.keys())) {
    const visited = new Set<string>([id]);
    let cur = parentOf.get(id);
    while (cur) {
      if (visited.has(cur)) {
        parentOf.delete(id);
        break;
      }
      visited.add(cur);
      cur = parentOf.get(cur);
    }
  }

  for (const [childId, parentId] of parentOf.entries()) {
    addToSetMap(childrenSetMap, parentId, childId);
  }

  const childrenOf = new Map<string, string[]>();
  for (const [parentId, set] of childrenSetMap.entries()) {
    childrenOf.set(parentId, Array.from(set));
  }

  // Effective statuses
  const effectiveStatusOf = new Map<string, EffectiveStatus>();
  const hasOpenBlockersOf = new Map<string, boolean>();

  for (const issue of byId.values()) {
    const prereqs = blockingPrereqs.get(issue.id);
    let openBlockerFound = false;
    if (prereqs) {
      for (const pid of prereqs) {
        const p = byId.get(pid);
        if (p && p.status !== 'closed') {
          openBlockerFound = true;
          break;
        }
      }
    }
    hasOpenBlockersOf.set(issue.id, openBlockerFound);

    let eff: EffectiveStatus;
    if (issue.status === 'closed') {
      eff = 'closed';
    } else if (issue.status === 'deferred') {
      eff = 'deferred';
    } else if (issue.status === 'in_progress') {
      eff = 'in_progress';
    } else if (issue.status === 'blocked' || openBlockerFound || issue.is_blocked) {
      eff = 'blocked';
    } else {
      eff = 'ready';
    }
    effectiveStatusOf.set(issue.id, eff);
  }

  const graph: HierarchyGraph = {
    byId,
    parentOf,
    childrenOf,
    blockingPrereqs,
    blockingDependents,
    softLinks,
    effectiveStatusOf,
    hasOpenBlockersOf,
  };
  hierarchyGraphCache.set(issues, graph);
  return graph;
}

export function collectDescendants(graph: HierarchyGraph, rootId: string): string[] {
  const result: string[] = [];
  const visited = new Set<string>([rootId]);
  const queue: string[] = [...(graph.childrenOf.get(rootId) ?? [])];

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    result.push(id);
    const kids = graph.childrenOf.get(id);
    if (kids) {
      for (const kid of kids) {
        if (!visited.has(kid)) queue.push(kid);
      }
    }
  }
  return result;
}

function summarizeCounts(ids: string[], graph: HierarchyGraph): StatusCounts {
  let closed = 0;
  let inProgress = 0;
  let ready = 0;
  let blocked = 0;
  let deferred = 0;

  for (const id of ids) {
    const eff = graph.effectiveStatusOf.get(id) ?? 'ready';
    if (eff === 'closed') closed += 1;
    else if (eff === 'in_progress') inProgress += 1;
    else if (eff === 'ready') ready += 1;
    else if (eff === 'blocked') blocked += 1;
    else if (eff === 'deferred') deferred += 1;
  }

  const total = ids.length;
  const completionPct = total > 0 ? Math.round((closed / total) * 100) : 0;
  return { total, closed, inProgress, ready, blocked, deferred, completionPct };
}

interface DagLayoutResult {
  nodes: DagNode[];
  edges: DagEdge[];
  softEdges: DagEdge[];
  waves: WaveSummary[];
  activeChains: ActiveChain[];
  readyQueue: ChainNodeRef[];
  milestones: MilestoneInfo[];
  bottlenecks: BottleneckInfo[];
  maxWaveWidth: number;
  forkCount: number;
  syncGateCount: number;
  criticalPathLength: number;
}

function computeDagForItems(
  graph: HierarchyGraph,
  itemIds: string[],
  subtreeMap: Map<string, string[]>,
  epicDescendantSet: Set<string>,
  nowMs: number,
): DagLayoutResult {
  const displayedSet = new Set(itemIds);

  // Map every descendant in the epic to its displayed node (itself in 'all' mode, or its L1 milestone in 'milestones' mode)
  const ownerOfDescendant = new Map<string, string>();
  for (const itemId of itemIds) {
    ownerOfDescendant.set(itemId, itemId);
    const sub = subtreeMap.get(itemId);
    if (sub) {
      for (const descId of sub) {
        ownerOfDescendant.set(descId, itemId);
      }
    }
  }

  const rawEdgeKeys = new Set<string>();
  const rawEdges: Array<{ from: string; to: string; type: string }> = [];
  const softEdgeKeys = new Set<string>();
  const softEdges: DagEdge[] = [];

  const extBlockersMap = new Map<string, Map<string, EffectiveStatus>>();
  const extDependentsMap = new Map<string, Map<string, EffectiveStatus>>();

  for (const nodeId of itemIds) {
    const clusterIds = [nodeId, ...(subtreeMap.get(nodeId) ?? [])];
    for (const memberId of clusterIds) {
      // Blocking prerequisites of memberId
      const prereqs = graph.blockingPrereqs.get(memberId);
      if (prereqs) {
        for (const prereqId of prereqs) {
          const ownerFrom = ownerOfDescendant.get(prereqId);
          if (ownerFrom && ownerFrom !== nodeId && displayedSet.has(ownerFrom)) {
            const key = `${ownerFrom}->${nodeId}`;
            if (!rawEdgeKeys.has(key)) {
              rawEdgeKeys.add(key);
              rawEdges.push({ from: ownerFrom, to: nodeId, type: 'blocks' });
            }
          } else if (!ownerFrom && !epicDescendantSet.has(prereqId)) {
            let extMap = extBlockersMap.get(nodeId);
            if (!extMap) {
              extMap = new Map();
              extBlockersMap.set(nodeId, extMap);
            }
            extMap.set(prereqId, graph.effectiveStatusOf.get(prereqId) ?? 'ready');
          }
        }
      }

      // Blocking dependents of memberId
      const deps = graph.blockingDependents.get(memberId);
      if (deps) {
        for (const depId of deps) {
          const ownerTo = ownerOfDescendant.get(depId);
          if (!ownerTo && !epicDescendantSet.has(depId)) {
            let extMap = extDependentsMap.get(nodeId);
            if (!extMap) {
              extMap = new Map();
              extDependentsMap.set(nodeId, extMap);
            }
            extMap.set(depId, graph.effectiveStatusOf.get(depId) ?? 'ready');
          }
        }
      }

      // Soft links
      const softs = graph.softLinks.get(memberId);
      if (softs) {
        for (const s of softs) {
          const ownerTarget = ownerOfDescendant.get(s.targetId);
          if (ownerTarget && ownerTarget !== nodeId && displayedSet.has(ownerTarget)) {
            const key = [ownerTarget, nodeId].sort().join('<->') + ':' + s.type;
            if (!softEdgeKeys.has(key)) {
              softEdgeKeys.add(key);
              softEdges.push({ from: ownerTarget, to: nodeId, type: s.type });
            }
          }
        }
      }
    }
  }

  // Adjacency lists on displayed DAG
  const adjOut = new Map<string, string[]>();
  const adjIn = new Map<string, string[]>();
  for (const id of itemIds) {
    adjOut.set(id, []);
    adjIn.set(id, []);
  }
  for (const edge of rawEdges) {
    adjOut.get(edge.from)!.push(edge.to);
    adjIn.get(edge.to)!.push(edge.from);
  }

  // Cycle detection & back-edge marking
  const color = new Map<string, 0 | 1 | 2>();
  for (const id of itemIds) color.set(id, 0);
  const cyclicEdgeKeys = new Set<string>();

  function dfsCycle(u: string): void {
    color.set(u, 1);
    for (const v of adjOut.get(u) ?? []) {
      const c = color.get(v) ?? 0;
      if (c === 1) {
        cyclicEdgeKeys.add(`${u}->${v}`);
      } else if (c === 0) {
        dfsCycle(v);
      }
    }
    color.set(u, 2);
  }

  for (const id of itemIds) {
    if (color.get(id) === 0) dfsCycle(id);
  }

  // Acyclic adjacency for topological layout & DP
  const dagOut = new Map<string, string[]>();
  const dagIn = new Map<string, string[]>();
  for (const id of itemIds) {
    dagOut.set(id, []);
    dagIn.set(id, []);
  }
  for (const edge of rawEdges) {
    if (!cyclicEdgeKeys.has(`${edge.from}->${edge.to}`)) {
      dagOut.get(edge.from)!.push(edge.to);
      dagIn.get(edge.to)!.push(edge.from);
    }
  }

  // Topological sort (Kahn) and wave assignment
  const inDegree = new Map<string, number>();
  for (const id of itemIds) {
    inDegree.set(id, dagIn.get(id)!.length);
  }

  const queue: string[] = [];
  for (const id of itemIds) {
    if (inDegree.get(id) === 0) queue.push(id);
  }
  // Stable deterministic order: priority asc, created/id asc
  queue.sort((a, b) => {
    const ia = graph.byId.get(a)!;
    const ib = graph.byId.get(b)!;
    if (ia.priority !== ib.priority) return ia.priority - ib.priority;
    return a.localeCompare(b);
  });

  const topoOrder: string[] = [];
  const waveOf = new Map<string, number>();
  for (const id of itemIds) waveOf.set(id, 0);

  while (queue.length > 0) {
    const u = queue.shift()!;
    topoOrder.push(u);
    const uw = waveOf.get(u) ?? 0;
    for (const v of dagOut.get(u)!) {
      if (uw + 1 > (waveOf.get(v) ?? 0)) {
        waveOf.set(v, uw + 1);
      }
      const nextIn = (inDegree.get(v) ?? 1) - 1;
      inDegree.set(v, nextIn);
      if (nextIn === 0) {
        queue.push(v);
      }
    }
  }

  // Fallback for any disconnected/remaining nodes
  for (const id of itemIds) {
    if (!topoOrder.includes(id)) topoOrder.push(id);
  }

  // Group into waves
  const maxWave = topoOrder.reduce((m, id) => Math.max(m, waveOf.get(id) ?? 0), 0);
  const waveBuckets: string[][] = Array.from({ length: maxWave + 1 }, () => []);
  for (const id of topoOrder) {
    waveBuckets[waveOf.get(id) ?? 0].push(id);
  }

  const statusOrder: Record<EffectiveStatus, number> = {
    in_progress: 0,
    ready: 1,
    blocked: 2,
    deferred: 3,
    closed: 4,
  };

  // Initial sort within each wave
  for (const bucket of waveBuckets) {
    bucket.sort((a, b) => {
      const sa = statusOrder[graph.effectiveStatusOf.get(a) ?? 'ready'];
      const sb = statusOrder[graph.effectiveStatusOf.get(b) ?? 'ready'];
      if (sa !== sb) return sa - sb;
      const ia = graph.byId.get(a)!;
      const ib = graph.byId.get(b)!;
      if (ia.priority !== ib.priority) return ia.priority - ib.priority;
      return a.localeCompare(b);
    });
  }

  // Barycenter lane ordering (2 passes forward & backward) to minimize edge crossings
  const laneOf = new Map<string, number>();
  const assignLanes = () => {
    for (const bucket of waveBuckets) {
      bucket.forEach((id, idx) => laneOf.set(id, idx));
    }
  };
  assignLanes();

  for (let pass = 0; pass < 2; pass++) {
    for (let w = 1; w <= maxWave; w++) {
      waveBuckets[w].sort((a, b) => {
        const pa = dagIn.get(a)!;
        const pb = dagIn.get(b)!;
        const avgA =
          pa.length > 0
            ? pa.reduce((sum, p) => sum + (laneOf.get(p) ?? 0), 0) / pa.length
            : (laneOf.get(a) ?? 0) + 100;
        const avgB =
          pb.length > 0
            ? pb.reduce((sum, p) => sum + (laneOf.get(p) ?? 0), 0) / pb.length
            : (laneOf.get(b) ?? 0) + 100;
        if (Math.abs(avgA - avgB) > 0.01) return avgA - avgB;
        const sa = statusOrder[graph.effectiveStatusOf.get(a) ?? 'ready'];
        const sb = statusOrder[graph.effectiveStatusOf.get(b) ?? 'ready'];
        if (sa !== sb) return sa - sb;
        return a.localeCompare(b);
      });
      waveBuckets[w].forEach((id, idx) => laneOf.set(id, idx));
    }

    for (let w = maxWave - 1; w >= 0; w--) {
      waveBuckets[w].sort((a, b) => {
        const ca = dagOut.get(a)!;
        const cb = dagOut.get(b)!;
        const avgA =
          ca.length > 0
            ? ca.reduce((sum, c) => sum + (laneOf.get(c) ?? 0), 0) / ca.length
            : (laneOf.get(a) ?? 0);
        const avgB =
          cb.length > 0
            ? cb.reduce((sum, c) => sum + (laneOf.get(c) ?? 0), 0) / cb.length
            : (laneOf.get(b) ?? 0);
        if (Math.abs(avgA - avgB) > 0.01) return avgA - avgB;
        return (laneOf.get(a) ?? 0) - (laneOf.get(b) ?? 0);
      });
      waveBuckets[w].forEach((id, idx) => laneOf.set(id, idx));
    }
  }

  // Transitive downstream non-closed count (`unlocksCount`)
  const unlocksCountOf = new Map<string, number>();
  for (const id of itemIds) {
    const visited = new Set<string>();
    const q = [...(dagOut.get(id) ?? [])];
    let count = 0;
    while (q.length > 0) {
      const next = q.shift()!;
      if (visited.has(next)) continue;
      visited.add(next);
      if ((graph.effectiveStatusOf.get(next) ?? 'ready') !== 'closed') {
        count += 1;
      }
      for (const child of dagOut.get(next) ?? []) {
        if (!visited.has(child)) q.push(child);
      }
    }
    unlocksCountOf.set(id, count);
  }

  // Critical path of remaining non-closed nodes (longest non-closed chain via reverse topo DP)
  const remLen = new Map<string, number>();
  const remNext = new Map<string, string | null>();
  for (let i = topoOrder.length - 1; i >= 0; i--) {
    const u = topoOrder[i];
    const isClosed = (graph.effectiveStatusOf.get(u) ?? 'ready') === 'closed';
    let bestChildLen = 0;
    let bestChild: string | null = null;
    for (const v of dagOut.get(u) ?? []) {
      const len = remLen.get(v) ?? 0;
      if (len > bestChildLen) {
        bestChildLen = len;
        bestChild = v;
      }
    }
    remLen.set(u, (isClosed ? 0 : 1) + bestChildLen);
    remNext.set(u, bestChild);
  }

  let criticalPathLength = 0;
  let criticalStart: string | null = null;
  for (const id of itemIds) {
    const len = remLen.get(id) ?? 0;
    if (len > criticalPathLength) {
      criticalPathLength = len;
      criticalStart = id;
    }
  }

  const criticalNodeSet = new Set<string>();
  const criticalEdgeSet = new Set<string>();
  if (criticalStart && criticalPathLength > 0) {
    let cur: string | null = criticalStart;
    while (cur) {
      if ((graph.effectiveStatusOf.get(cur) ?? 'ready') !== 'closed') {
        criticalNodeSet.add(cur);
      }
      const next: string | null = remNext.get(cur) ?? null;
      if (next && (remLen.get(next) ?? 0) > 0) {
        if ((graph.effectiveStatusOf.get(cur) ?? 'ready') !== 'closed') {
          criticalEdgeSet.add(`${cur}->${next}`);
        }
        cur = next;
      } else {
        break;
      }
    }
  }

  // Helper to compute effective status of a displayed node (if it represents a milestone subtree, reflect subtree)
  const effectiveNodeStatus = (id: string): EffectiveStatus => {
    const direct = graph.effectiveStatusOf.get(id) ?? 'ready';
    const sub = subtreeMap.get(id);
    if (!sub || sub.length === 0) return direct;
    // If milestone itself is closed, it's closed; if any descendant is in_progress, bubble up active signal unless closed
    if (direct === 'closed') return 'closed';
    if (direct === 'in_progress') return 'in_progress';
    const hasActiveDescendant = sub.some(
      (sid) => (graph.effectiveStatusOf.get(sid) ?? 'ready') === 'in_progress',
    );
    if (hasActiveDescendant) return 'in_progress';
    return direct;
  };

  // Build DagNode[]
  const nodes: DagNode[] = itemIds.map((id) => {
    const issue = graph.byId.get(id)!;
    const eff = effectiveNodeStatus(id);
    const inList = dagIn.get(id) ?? [];
    const outList = dagOut.get(id) ?? [];
    const syncReadyInputs = inList.filter(
      (pid) => effectiveNodeStatus(pid) === 'closed',
    ).length;

    const subIds = subtreeMap.get(id) ?? [];
    const subtreeCounts = subIds.length > 0 ? summarizeCounts(subIds, graph) : null;

    const extBlockers = Array.from(extBlockersMap.get(id)?.entries() ?? []).map(
      ([eid, estatus]) => ({
        id: eid,
        title: graph.byId.get(eid)?.title ?? eid,
        status: estatus,
      }),
    );
    const extDeps = Array.from(extDependentsMap.get(id)?.entries() ?? []).map(
      ([eid, estatus]) => ({
        id: eid,
        title: graph.byId.get(eid)?.title ?? eid,
        status: estatus,
      }),
    );

    const hasOpenBlockers =
      (graph.hasOpenBlockersOf.get(id) ?? false) ||
      inList.some((pid) => effectiveNodeStatus(pid) !== 'closed');

    const extraDates: Array<string | null | undefined> = [issue.started_at, issue.created_at];
    for (const sid of subIds) {
      const subIssue = graph.byId.get(sid);
      if (subIssue?.updated_at) extraDates.push(subIssue.updated_at);
    }
    const lastTouchedAt = pickLastTouched(issue, extraDates);
    const ageHours = computeAgeHours(lastTouchedAt, nowMs);
    const freshness = classifyFreshness(ageHours);
    const isStaleInProgress = eff === 'in_progress' && ageHours >= STALE_HOURS;
    const isStandalone =
      (adjIn.get(id)?.length ?? 0) === 0 && (adjOut.get(id)?.length ?? 0) === 0;

    return {
      id,
      title: issue.title,
      status: issue.status,
      effectiveStatus: eff,
      priority: issue.priority ?? 2,
      issueType: issue.issue_type || 'task',
      assignee: clampAssignee(issue.assignee),
      labels: Array.isArray(issue.labels) ? issue.labels : [],
      wave: waveOf.get(id) ?? 0,
      lane: laneOf.get(id) ?? 0,
      isStandalone,
      componentId: -1,
      isFork: outList.length >= 2,
      isSyncGate: inList.length >= 2,
      syncReadyInputs,
      syncTotalInputs: inList.length,
      unlocksCount: unlocksCountOf.get(id) ?? 0,
      isOnCriticalPath: criticalNodeSet.has(id),
      hasOpenBlockers,
      childCount: (graph.childrenOf.get(id) ?? []).length,
      subtreeCounts,
      externalBlockers: extBlockers,
      externalDependents: extDeps,
      startedAt: issue.started_at ?? null,
      updatedAt: issue.updated_at ?? null,
      closedAt: issue.closed_at ?? null,
      lastTouchedAt,
      ageHours: Math.round(ageHours * 10) / 10,
      freshness,
      isStaleInProgress,
    };
  });

  const nodeById = new Map(nodes.map((n) => [n.id, n]));

  // Assign connected component IDs for non-standalone tracks
  const compVisited = new Set<string>();
  const components: string[][] = [];
  for (const node of nodes) {
    if (node.isStandalone || compVisited.has(node.id)) continue;
    const comp: string[] = [];
    const q = [node.id];
    compVisited.add(node.id);
    while (q.length > 0) {
      const u = q.shift()!;
      comp.push(u);
      const neighbors = [...(adjIn.get(u) ?? []), ...(adjOut.get(u) ?? [])];
      for (const v of neighbors) {
        if (!compVisited.has(v)) {
          compVisited.add(v);
          q.push(v);
        }
      }
    }
    components.push(comp);
  }

  components.sort((a, b) => {
    const score = (comp: string[]) => {
      let hasLive = 0;
      let hasActive = 0;
      let hasCrit = 0;
      for (const id of comp) {
        const n = nodeById.get(id)!;
        if (n.effectiveStatus === 'in_progress' && !n.isStaleInProgress) hasLive = 1;
        if (n.effectiveStatus === 'in_progress') hasActive = 1;
        if (n.isOnCriticalPath) hasCrit = 1;
      }
      return hasLive * 1000 + hasActive * 100 + hasCrit * 10;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return b.length - a.length;
  });

  components.forEach((comp, compIdx) => {
    for (const id of comp) {
      const n = nodeById.get(id);
      if (n) n.componentId = compIdx;
    }
  });

  const edges: DagEdge[] = rawEdges.map((e) => {
    const key = `${e.from}->${e.to}`;
    const fromNode = nodeById.get(e.from);
    const toNode = nodeById.get(e.to);
    const isActiveFlow =
      fromNode?.effectiveStatus === 'in_progress' ||
      toNode?.effectiveStatus === 'in_progress' ||
      (fromNode?.effectiveStatus === 'closed' && toNode?.effectiveStatus === 'ready');
    return {
      from: e.from,
      to: e.to,
      type: e.type,
      isCyclic: cyclicEdgeKeys.has(key) || undefined,
      isCritical: criticalEdgeSet.has(key) || undefined,
      isActiveFlow: isActiveFlow || undefined,
    };
  });

  // Waves summary
  const waves: WaveSummary[] = waveBuckets.map((bucket, waveIdx) => {
    let closed = 0;
    let inProgress = 0;
    let ready = 0;
    let blocked = 0;
    let deferred = 0;
    let hasSyncGate = false;

    for (const id of bucket) {
      const n = nodeById.get(id)!;
      if (n.isSyncGate) hasSyncGate = true;
      if (n.effectiveStatus === 'closed') closed += 1;
      else if (n.effectiveStatus === 'in_progress') inProgress += 1;
      else if (n.effectiveStatus === 'ready') ready += 1;
      else if (n.effectiveStatus === 'blocked') blocked += 1;
      else if (n.effectiveStatus === 'deferred') deferred += 1;
    }

    return {
      wave: waveIdx,
      total: bucket.length,
      closed,
      inProgress,
      ready,
      blocked,
      deferred,
      isParallelZone: inProgress >= 2 || ready >= 2 || bucket.length >= 2,
      hasSyncGate,
    };
  });

  const maxWaveWidth = waves.reduce((m, w) => Math.max(m, w.total), 0);
  const forkCount = nodes.filter((n) => n.isFork).length;
  const syncGateCount = nodes.filter((n) => n.isSyncGate).length;

  const toRef = (n: DagNode): ChainNodeRef => ({
    id: n.id,
    title: n.title,
    effectiveStatus: n.effectiveStatus,
    assignee: n.assignee,
    priority: n.priority,
    ageHours: n.ageHours,
    freshness: n.freshness,
    isStaleInProgress: n.isStaleInProgress,
  });

  // Active chains (for every in_progress node)
  const activeChains: ActiveChain[] = nodes
    .filter((n) => n.effectiveStatus === 'in_progress')
    .map((n) => {
      const upstream: ChainNodeRef[] = [];
      const visitedUp = new Set<string>([n.id]);
      const qUp = [...(dagIn.get(n.id) ?? [])];
      while (qUp.length > 0 && upstream.length < 4) {
        const pid = qUp.shift()!;
        if (visitedUp.has(pid)) continue;
        visitedUp.add(pid);
        const pn = nodeById.get(pid);
        if (pn) upstream.unshift(toRef(pn));
        for (const pp of dagIn.get(pid) ?? []) {
          if (!visitedUp.has(pp)) qUp.push(pp);
        }
      }

      const downstream: ChainNodeRef[] = [];
      const visitedDown = new Set<string>([n.id]);
      const qDown = [...(dagOut.get(n.id) ?? [])];
      while (qDown.length > 0 && downstream.length < 5) {
        const cid = qDown.shift()!;
        if (visitedDown.has(cid)) continue;
        visitedDown.add(cid);
        const cn = nodeById.get(cid);
        if (cn) downstream.push(toRef(cn));
        for (const cc of dagOut.get(cid) ?? []) {
          if (!visitedDown.has(cc)) qDown.push(cc);
        }
      }

      return {
        node: toRef(n),
        upstream,
        downstream,
        remainingDepth: Math.max(0, (remLen.get(n.id) ?? 1) - 1),
        unlocksCount: n.unlocksCount,
        hasOpenBlockers: n.hasOpenBlockers,
      };
    })
    .sort((a, b) => {
      const staleDiff = Number(a.node.isStaleInProgress) - Number(b.node.isStaleInProgress);
      if (staleDiff !== 0) return staleDiff;
      if (a.node.ageHours !== b.node.ageHours) return a.node.ageHours - b.node.ageHours;
      return b.unlocksCount - a.unlocksCount || a.node.priority - b.node.priority;
    });

  const readyQueue: ChainNodeRef[] = nodes
    .filter((n) => n.effectiveStatus === 'ready')
    .sort((a, b) => b.unlocksCount - a.unlocksCount || a.priority - b.priority)
    .map(toRef);

  const milestones: MilestoneInfo[] = nodes
    .filter((n) => n.isFork || n.isSyncGate)
    .map((n): MilestoneInfo => ({
      node: toRef(n),
      kind: n.isFork && n.isSyncGate ? 'both' : n.isSyncGate ? 'sync_gate' : 'fork',
      inCount: n.syncTotalInputs,
      inClosedCount: n.syncReadyInputs,
      outCount: (dagOut.get(n.id) ?? []).length,
      unlocksCount: n.unlocksCount,
      wave: n.wave,
    }))
    .sort((a, b) => a.wave - b.wave || b.unlocksCount - a.unlocksCount);

  const bottlenecks: BottleneckInfo[] = nodes
    .filter((n) => n.effectiveStatus !== 'closed' && n.unlocksCount >= 1)
    .sort((a, b) => b.unlocksCount - a.unlocksCount || a.priority - b.priority)
    .slice(0, 10)
    .map((n) => ({
      node: toRef(n),
      unlocksCount: n.unlocksCount,
      isSyncGate: n.isSyncGate,
      isFork: n.isFork,
      isOnCriticalPath: n.isOnCriticalPath,
    }));

  return {
    nodes,
    edges,
    softEdges,
    waves,
    activeChains,
    readyQueue,
    milestones,
    bottlenecks,
    maxWaveWidth,
    forkCount,
    syncGateCount,
    criticalPathLength,
  };
}

function buildEpicDagQuick(
  graph: HierarchyGraph,
  epicId: string,
  nowMs: number,
): { dag: DagLayoutResult; descendants: string[]; counts: StatusCounts } {
  const descendants = collectDescendants(graph, epicId);
  const counts = summarizeCounts(descendants, graph);

  const directChildren = graph.childrenOf.get(epicId) ?? [];
  const useMilestones = descendants.length > 35 && directChildren.length > 0;
  const itemIds = useMilestones
    ? directChildren
    : descendants.length > 0
      ? descendants
      : [epicId];

  const subtreeMap = new Map<string, string[]>();
  if (useMilestones) {
    for (const childId of directChildren) {
      subtreeMap.set(childId, collectDescendants(graph, childId));
    }
  } else {
    for (const id of itemIds) {
      subtreeMap.set(id, []);
    }
  }

  const dag = computeDagForItems(graph, itemIds, subtreeMap, new Set(descendants), nowMs);
  return { dag, descendants, counts };
}

function findTopOpenRoot(
  graph: HierarchyGraph,
  issueId: string,
  fallbackRoot: BdIssueBrief,
): BdIssueBrief {
  let top: BdIssueBrief = fallbackRoot;
  let cur: string | undefined = issueId;
  const seen = new Set<string>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const issue = graph.byId.get(cur);
    if (issue && issue.status !== 'closed') {
      if (issue.issue_type === 'epic' || (top.issue_type !== 'epic' && issue.issue_type === 'feature')) {
        top = issue;
      }
    }
    cur = graph.parentOf.get(cur);
  }
  return top;
}

function isRootFeature(graph: HierarchyGraph, issue: BdIssueBrief): boolean {
  if (issue.issue_type !== 'feature') return false;
  const seen = new Set<string>([issue.id]);
  let curParent = graph.parentOf.get(issue.id);
  while (curParent) {
    if (seen.has(curParent)) break;
    seen.add(curParent);
    const pIssue = graph.byId.get(curParent);
    if (pIssue?.issue_type === 'epic' || pIssue?.issue_type === 'feature') {
      return false;
    }
    curParent = graph.parentOf.get(curParent);
  }
  return true;
}

function sortPortfolioCards(cards: PortfolioEpicCard[]): void {
  cards.sort((a, b) => {
    const aClosed = a.status === 'closed' ? 1 : 0;
    const bClosed = b.status === 'closed' ? 1 : 0;
    if (aClosed !== bClosed) return aClosed - bClosed;

    const aLive = a.liveInProgress7d > 0 || a.closedLast7d > 0 ? 0 : 1;
    const bLive = b.liveInProgress7d > 0 || b.closedLast7d > 0 ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;

    const aHasActive = a.activeParallelCount > 0 || a.status === 'in_progress' ? 0 : 1;
    const bHasActive = b.activeParallelCount > 0 || b.status === 'in_progress' ? 0 : 1;
    if (aHasActive !== bHasActive) return aHasActive - bHasActive;

    const aTime = a.lastActivityAt ?? '';
    const bTime = b.lastActivityAt ?? '';
    if (aTime !== bTime) return bTime.localeCompare(aTime);

    return a.priority - b.priority;
  });
}

export function buildPortfolio(
  issues: BdIssueBrief[],
  options: { includeClosed?: boolean } = {},
): PortfolioSummary {
  const nowMs = Date.now();
  const graph = buildHierarchyGraph(issues);
  const allEpics = Array.from(graph.byId.values()).filter((i) => i.issue_type === 'epic');
  const openEpics = allEpics.filter((e) => e.status !== 'closed');
  const targetEpics = options.includeClosed ? allEpics : openEpics;

  const allFeatures = Array.from(graph.byId.values()).filter((i) => isRootFeature(graph, i));
  const openFeatures = allFeatures.filter((f) => f.status !== 'closed');
  const targetFeatures = options.includeClosed ? allFeatures : openFeatures;

  const activeStreamsMap = new Map<string, PortfolioActiveStream>();
  const activeAssigneesSet = new Set<string>();

  const openDescendantIds = new Set<string>();
  let totalInProgress = 0;
  let totalReady = 0;
  let totalBlocked = 0;
  let totalClosed = 0;
  let totalIssues = 0;

  const processPortfolioRoot = (
    root: BdIssueBrief,
    kind: 'epic' | 'feature',
  ): PortfolioEpicCard => {
    const { dag, descendants, counts } = buildEpicDagQuick(graph, root.id, nowMs);
    const isLeafFeature = kind === 'feature' && descendants.length === 0;
    const trackedIds = isLeafFeature ? [root.id] : descendants;

    // Parent epic lookup
    let parentEpicId: string | null = null;
    if (kind === 'epic') {
      let curParent = graph.parentOf.get(root.id);
      while (curParent) {
        const pIssue = graph.byId.get(curParent);
        if (pIssue?.issue_type === 'epic') {
          parentEpicId = pIssue.id;
          break;
        }
        curParent = graph.parentOf.get(curParent);
      }
    }

    // Active descendants & pulse metrics
    let liveInProgress7d = 0;
    let staleInProgress = 0;
    let closedLast24h = 0;
    let closedLast7d = 0;

    const activeDesc = trackedIds
      .map((id) => graph.byId.get(id)!)
      .filter((i) => {
        const eff = graph.effectiveStatusOf.get(i.id);
        if (eff === 'closed') {
          if (isClosedWithinHours(i.closed_at, nowMs, 24)) closedLast24h += 1;
          if (isClosedWithinHours(i.closed_at, nowMs, STALE_HOURS)) closedLast7d += 1;
          return false;
        }
        if (eff === 'in_progress') {
          const age = computeAgeHours(pickLastTouched(i, [i.started_at, i.created_at]), nowMs);
          if (age < STALE_HOURS) liveInProgress7d += 1;
          else staleInProgress += 1;
          return true;
        }
        return false;
      })
      .sort((a, b) =>
        (b.updated_at ?? b.started_at ?? '').localeCompare(a.updated_at ?? a.started_at ?? ''),
      );

    const activeItems: EpicActiveItem[] = isLeafFeature
      ? []
      : activeDesc.slice(0, 4).map((i) => {
          const touched = pickLastTouched(i, [i.started_at, i.created_at]);
          const ageHours = Math.round(computeAgeHours(touched, nowMs) * 10) / 10;
          const freshness = classifyFreshness(ageHours);
          return {
            id: i.id,
            title: i.title,
            assignee: clampAssignee(i.assignee),
            startedAt: i.started_at ?? null,
            updatedAt: i.updated_at ?? null,
            hasOpenBlockers: graph.hasOpenBlockersOf.get(i.id) ?? false,
            ageHours,
            freshness,
            isStale: ageHours >= STALE_HOURS,
          };
        });

    // Track streams for open roots (all non-stale first, plus top stale)
    if (root.status !== 'closed') {
      for (const did of trackedIds) openDescendantIds.add(did);
      for (const i of activeDesc) {
        const touched = pickLastTouched(i, [i.started_at, i.created_at]);
        const ageHours = Math.round(computeAgeHours(touched, nowMs) * 10) / 10;
        const isStale = ageHours >= STALE_HOURS;
        if (!isStale || isLeafFeature || activeItems.some((a) => a.id === i.id)) {
          if (!activeStreamsMap.has(i.id)) {
            const topRoot = isLeafFeature ? root : findTopOpenRoot(graph, i.id, root);
            activeStreamsMap.set(i.id, {
              id: i.id,
              title: i.title,
              assignee: clampAssignee(i.assignee),
              epicId: topRoot.id,
              epicTitle: topRoot.title,
              parentId: graph.parentOf.get(i.id) ?? null,
              isStandaloneLeaf: isLeafFeature || undefined,
              startedAt: i.started_at ?? null,
              updatedAt: i.updated_at ?? null,
              hasOpenBlockers: graph.hasOpenBlockersOf.get(i.id) ?? false,
              ageHours,
              freshness: classifyFreshness(ageHours),
              isStale,
            });
          }
        }
      }
    }

    const rootAssignees = new Set<string>();
    const rootAssignee = clampAssignee(root.assignee);
    if (rootAssignee) rootAssignees.add(rootAssignee);
    for (const d of activeDesc) {
      const a = clampAssignee(d.assignee);
      if (a) {
        rootAssignees.add(a);
        if (root.status !== 'closed') activeAssigneesSet.add(a);
      }
    }

    let lastActivityAt = root.updated_at ?? root.created_at ?? null;
    for (const did of descendants) {
      const d = graph.byId.get(did);
      if (d?.updated_at && (!lastActivityAt || d.updated_at > lastActivityAt)) {
        lastActivityAt = d.updated_at;
      }
    }
    const rootAgeHours = computeAgeHours(lastActivityAt, nowMs);
    const rootFreshness = classifyFreshness(rootAgeHours);

    const miniWaves: MiniWaveSummary[] = isLeafFeature
      ? []
      : dag.waves
          .map((w) => ({
            wave: w.wave,
            total: w.total,
            closed: w.closed,
            inProgress: w.inProgress,
            ready: w.ready,
            blocked: w.blocked,
          }))
          .slice(0, 12);

    const rootEff = graph.effectiveStatusOf.get(root.id) ?? 'ready';
    const activeParallelCount = isLeafFeature
      ? rootEff === 'in_progress'
        ? 1
        : 0
      : counts.inProgress;
    const readyParallelCount = isLeafFeature ? (rootEff === 'ready' ? 1 : 0) : counts.ready;

    if (root.status !== 'closed') {
      if (!isLeafFeature) {
        totalInProgress += counts.inProgress;
        totalReady += counts.ready;
        totalBlocked += counts.blocked;
        totalClosed += counts.closed;
        totalIssues += counts.total;
      } else {
        totalIssues += 1;
        if (rootEff === 'in_progress') totalInProgress += 1;
        else if (rootEff === 'ready') totalReady += 1;
        else if (rootEff === 'blocked') totalBlocked += 1;
        else if (rootEff === 'closed') totalClosed += 1;
      }
    }

    return {
      id: root.id,
      title: root.title,
      issueType: kind,
      status: root.status,
      effectiveStatus: rootEff,
      priority: root.priority ?? 2,
      parentEpicId,
      labels: Array.isArray(root.labels) ? root.labels : [],
      counts,
      activeParallelCount,
      readyParallelCount,
      liveInProgress7d,
      staleInProgress,
      closedLast24h,
      closedLast7d,
      freshness: rootFreshness,
      maxWaveWidth: dag.maxWaveWidth,
      forkCount: dag.forkCount,
      syncGateCount: dag.syncGateCount,
      activeItems,
      assignees: Array.from(rootAssignees).slice(0, 6),
      miniWaves,
      lastActivityAt,
    };
  };

  const epicCards: PortfolioEpicCard[] = targetEpics.map((epic) =>
    processPortfolioRoot(epic, 'epic'),
  );
  const featureCards: PortfolioEpicCard[] = targetFeatures.map((feature) =>
    processPortfolioRoot(feature, 'feature'),
  );

  // Deduplicated repo-level live/stale/velocity KPIs across open roots
  let liveInProgress24h = 0;
  let liveInProgress7dTotal = 0;
  let staleInProgressTotal = 0;
  let closedLast24hTotal = 0;
  let closedLast7dTotal = 0;

  for (const id of openDescendantIds) {
    const issue = graph.byId.get(id);
    if (!issue) continue;
    const eff = graph.effectiveStatusOf.get(id);
    if (eff === 'in_progress') {
      const age = computeAgeHours(pickLastTouched(issue, [issue.started_at, issue.created_at]), nowMs);
      if (age < 24) liveInProgress24h += 1;
      if (age < STALE_HOURS) liveInProgress7dTotal += 1;
      else staleInProgressTotal += 1;
    } else if (eff === 'closed') {
      if (isClosedWithinHours(issue.closed_at, nowMs, 24)) closedLast24hTotal += 1;
      if (isClosedWithinHours(issue.closed_at, nowMs, STALE_HOURS)) closedLast7dTotal += 1;
    }
  }

  const velocityDaily14d = new Array<number>(14).fill(0);
  const DAY_MS = 86_400_000;
  for (const issue of graph.byId.values()) {
    if (issue.status !== 'closed' || !issue.closed_at) continue;
    const closedMs = Date.parse(issue.closed_at);
    if (!Number.isFinite(closedMs) || nowMs < closedMs) continue;
    const daysAgo = Math.floor((nowMs - closedMs) / DAY_MS);
    if (daysAgo >= 0 && daysAgo < 14) {
      velocityDaily14d[13 - daysAgo] += 1;
    }
  }

  sortPortfolioCards(epicCards);
  sortPortfolioCards(featureCards);

  const sortedStreams = Array.from(activeStreamsMap.values()).sort(
    (a, b) => a.ageHours - b.ageHours,
  );
  const liveStreams = sortedStreams.filter((s) => !s.isStale);
  const staleStreams = sortedStreams.filter((s) => s.isStale);
  const activeStreams = [...liveStreams, ...staleStreams].slice(0, 48);

  const countActiveRoots = (roots: BdIssueBrief[]) =>
    roots.filter((e) => {
      if (e.status === 'in_progress') return true;
      const desc = collectDescendants(graph, e.id);
      return desc.some((did) => graph.effectiveStatusOf.get(did) === 'in_progress');
    }).length;

  const activeEpics = countActiveRoots(openEpics);
  const activeFeatures = countActiveRoots(openFeatures);

  return {
    kpis: {
      activeEpics,
      totalOpenEpics: openEpics.length,
      totalEpics: allEpics.length,
      activeFeatures,
      totalOpenFeatures: openFeatures.length,
      totalFeatures: allFeatures.length,
      totalInProgress,
      liveInProgress24h,
      liveInProgress7d: liveInProgress7dTotal,
      staleInProgress: staleInProgressTotal,
      closedLast24h: closedLast24hTotal,
      closedLast7d: closedLast7dTotal,
      velocityDaily14d,
      totalReady,
      totalBlocked,
      totalClosed,
      totalIssues,
      activeAssignees: Array.from(activeAssigneesSet).slice(0, 12),
    },
    activeStreams,
    epics: epicCards,
    features: featureCards,
  };
}

export function buildEpicRadar(
  issues: BdIssueBrief[],
  epicId: string,
  options: { depthMode?: DepthMode } = {},
): EpicRadarView {
  const nowMs = Date.now();
  const graph = buildHierarchyGraph(issues);
  const epic = graph.byId.get(epicId);
  if (!epic) {
    throw new Error(`Epic or issue '${epicId}' not found`);
  }

  // Breadcrumbs up the parent chain
  const breadcrumbs: EpicBreadcrumb[] = [];
  let cur = graph.parentOf.get(epicId);
  const seen = new Set<string>([epicId]);
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const parentIssue = graph.byId.get(cur);
    if (parentIssue) {
      breadcrumbs.unshift({ id: parentIssue.id, title: parentIssue.title });
    }
    cur = graph.parentOf.get(cur);
  }

  const descendants = collectDescendants(graph, epicId);
  const directChildren = graph.childrenOf.get(epicId) ?? [];
  const hasNestedHierarchy = descendants.length > directChildren.length;
  const counts = summarizeCounts(descendants, graph);

  const depthModeRequested: DepthMode = options.depthMode ?? 'auto';
  const depthModeEffective: 'milestones' | 'all' =
    depthModeRequested === 'milestones' && directChildren.length > 0
      ? 'milestones'
      : depthModeRequested === 'all'
        ? 'all'
        : descendants.length > 35 && directChildren.length > 0
          ? 'milestones'
          : 'all';

  const itemIds =
    depthModeEffective === 'milestones'
      ? directChildren
      : descendants.length > 0
        ? descendants
        : [epicId];

  const subtreeMap = new Map<string, string[]>();
  if (depthModeEffective === 'milestones') {
    for (const childId of directChildren) {
      subtreeMap.set(childId, collectDescendants(graph, childId));
    }
  } else {
    for (const id of itemIds) {
      subtreeMap.set(id, []);
    }
  }

  const dag = computeDagForItems(graph, itemIds, subtreeMap, new Set(descendants), nowMs);

  const activeParallelCount = dag.nodes.filter((n) => n.effectiveStatus === 'in_progress').length;
  const readyParallelCount = dag.nodes.filter((n) => n.effectiveStatus === 'ready').length;

  // Epic pulse across all descendants (or self)
  const pulseIds = descendants.length > 0 ? descendants : [epicId];
  let liveInProgress24h = 0;
  let liveInProgress7d = 0;
  let staleInProgress = 0;
  let closedLast24h = 0;
  let closedLast7d = 0;

  for (const id of pulseIds) {
    const issue = graph.byId.get(id);
    if (!issue) continue;
    const eff = graph.effectiveStatusOf.get(id);
    if (eff === 'in_progress') {
      const age = computeAgeHours(pickLastTouched(issue, [issue.started_at, issue.created_at]), nowMs);
      if (age < 24) liveInProgress24h += 1;
      if (age < STALE_HOURS) liveInProgress7d += 1;
      else staleInProgress += 1;
    } else if (eff === 'closed') {
      if (isClosedWithinHours(issue.closed_at, nowMs, 24)) closedLast24h += 1;
      if (isClosedWithinHours(issue.closed_at, nowMs, STALE_HOURS)) closedLast7d += 1;
    }
  }

  return {
    epic: {
      id: epic.id,
      title: epic.title,
      status: epic.status,
      effectiveStatus: graph.effectiveStatusOf.get(epic.id) ?? 'ready',
      priority: epic.priority ?? 2,
      issueType: epic.issue_type || 'epic',
      assignee: clampAssignee(epic.assignee),
      labels: Array.isArray(epic.labels) ? epic.labels : [],
      updatedAt: epic.updated_at ?? null,
    },
    breadcrumbs,
    depthModeRequested,
    depthModeEffective,
    totalDescendants: descendants.length,
    hasNestedHierarchy,
    counts,
    parallelism: {
      activeParallelCount,
      readyParallelCount,
      maxWaveWidth: dag.maxWaveWidth,
      forkCount: dag.forkCount,
      syncGateCount: dag.syncGateCount,
      criticalPathLength: dag.criticalPathLength,
    },
    pulse: {
      liveInProgress24h,
      liveInProgress7d,
      staleInProgress,
      closedLast24h,
      closedLast7d,
    },
    waves: dag.waves,
    nodes: dag.nodes,
    edges: dag.edges,
    softEdges: dag.softEdges,
    activeChains: dag.activeChains,
    readyQueue: dag.readyQueue,
    milestones: dag.milestones,
    bottlenecks: dag.bottlenecks,
  };
}
