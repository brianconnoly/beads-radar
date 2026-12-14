import type { PortfolioActiveStream, PortfolioEpicCard } from '../server/types.js';

export type EpicSizeTier = 'XS' | 'S' | 'M' | 'L' | 'XL';

export interface EpicTreeNode {
  card: PortfolioEpicCard;
  children: EpicTreeNode[];
}

export interface FlattenedEpicTreeRow {
  node: EpicTreeNode;
  depth: number;
  hasChildren: boolean;
}

export interface ActiveStreamTreeNode {
  stream: PortfolioActiveStream;
  children: ActiveStreamTreeNode[];
}

export interface ActiveStreamEpicGroup {
  epicId: string;
  epicTitle: string;
  isStandaloneLeaf: boolean;
  totalCount: number;
  liveCount: number;
  minAgeHours: number;
  roots: ActiveStreamTreeNode[];
}

export interface TreemapInput {
  id: string;
  weight: number;
}

export interface TreemapRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export function classifyEpicSizeTier(total: number): EpicSizeTier {
  if (total <= 10) return 'XS';
  if (total <= 30) return 'S';
  if (total <= 100) return 'M';
  if (total <= 300) return 'L';
  return 'XL';
}

export function isFocusCard(card: PortfolioEpicCard): boolean {
  return (
    card.status !== 'closed' &&
    (card.liveInProgress7d > 0 || card.closedLast7d > 0 || card.status === 'in_progress')
  );
}

export function isAlmostDoneCard(card: PortfolioEpicCard): boolean {
  return (
    card.status !== 'closed' &&
    card.counts.total >= 3 &&
    card.counts.completionPct >= 65
  );
}

export function hasBlockedTasks(card: PortfolioEpicCard): boolean {
  return card.counts.blocked > 0 || card.effectiveStatus === 'blocked';
}

export function hasActiveFocusSubtree(node: EpicTreeNode): boolean {
  if (isFocusCard(node.card)) return true;
  for (const child of node.children) {
    if (hasActiveFocusSubtree(child)) return true;
  }
  return false;
}

function wouldCreateCycle(
  parentId: string,
  childId: string,
  parentById: Map<string, string | null>,
): boolean {
  let cur: string | null | undefined = parentId;
  const seen = new Set<string>([childId]);
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = parentById.get(cur) ?? null;
  }
  return false;
}

/**
 * Nests sub-epics under visible parents while preserving the input sibling order.
 * If an epic's parent is filtered out (or missing), the sub-epic promotes to root.
 */
export function buildEpicHierarchy(cards: PortfolioEpicCard[]): EpicTreeNode[] {
  const nodeById = new Map<string, EpicTreeNode>();
  const attachedParentById = new Map<string, string | null>();
  for (const card of cards) {
    nodeById.set(card.id, { card, children: [] });
  }

  const roots: EpicTreeNode[] = [];
  for (const card of cards) {
    const node = nodeById.get(card.id)!;
    const pId = card.parentEpicId;
    if (
      pId &&
      pId !== card.id &&
      nodeById.has(pId) &&
      !wouldCreateCycle(pId, card.id, attachedParentById)
    ) {
      attachedParentById.set(card.id, pId);
      nodeById.get(pId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

export function flattenEpicTree(
  nodes: EpicTreeNode[],
  expandedIds: Set<string>,
  depth = 0,
): FlattenedEpicTreeRow[] {
  const out: FlattenedEpicTreeRow[] = [];
  for (const node of nodes) {
    const hasChildren = node.children.length > 0;
    out.push({ node, depth, hasChildren });
    if (hasChildren && expandedIds.has(node.card.id)) {
      out.push(...flattenEpicTree(node.children, expandedIds, depth + 1));
    }
  }
  return out;
}

function sortStreamNodesRec(nodes: ActiveStreamTreeNode[]): void {
  nodes.sort((a, b) => a.stream.ageHours - b.stream.ageHours);
  for (const n of nodes) {
    if (n.children.length > 0) {
      sortStreamNodesRec(n.children);
    }
  }
}

/**
 * Groups active workstreams by their top root epic and reconstructs any
 * parent-child chains present among the active streams themselves.
 */
export function buildActiveStreamTree(
  streams: PortfolioActiveStream[],
): ActiveStreamEpicGroup[] {
  const byEpic = new Map<string, PortfolioActiveStream[]>();
  for (const s of streams) {
    const list = byEpic.get(s.epicId);
    if (list) list.push(s);
    else byEpic.set(s.epicId, [s]);
  }

  const groups: ActiveStreamEpicGroup[] = [];
  for (const [epicId, list] of byEpic.entries()) {
    const nodeMap = new Map<string, ActiveStreamTreeNode>();
    const attachedParentById = new Map<string, string | null>();
    for (const s of list) {
      nodeMap.set(s.id, { stream: s, children: [] });
    }

    const roots: ActiveStreamTreeNode[] = [];
    for (const s of list) {
      const node = nodeMap.get(s.id)!;
      const pId = s.parentId;
      if (
        pId &&
        pId !== s.id &&
        nodeMap.has(pId) &&
        !wouldCreateCycle(pId, s.id, attachedParentById)
      ) {
        attachedParentById.set(s.id, pId);
        nodeMap.get(pId)!.children.push(node);
      } else {
        roots.push(node);
      }
    }

    sortStreamNodesRec(roots);

    let liveCount = 0;
    let minAgeHours = Infinity;
    for (const s of list) {
      if (!s.isStale) liveCount += 1;
      if (s.ageHours < minAgeHours) minAgeHours = s.ageHours;
    }

    groups.push({
      epicId,
      epicTitle: list[0].epicTitle,
      isStandaloneLeaf: list.every((s) => Boolean(s.isStandaloneLeaf)),
      totalCount: list.length,
      liveCount,
      minAgeHours: Number.isFinite(minAgeHours) ? minAgeHours : 999999,
      roots,
    });
  }

  groups.sort((a, b) => {
    const aLive = a.liveCount > 0 ? 0 : 1;
    const bLive = b.liveCount > 0 ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;
    return a.minAgeHours - b.minAgeHours;
  });

  return groups;
}

export function treemapWeightForCard(card: PortfolioEpicCard): number {
  return Math.pow(Math.max(4, card.counts.total), 0.72);
}

function worstAspectRatio(rowAreas: number[], totalRowArea: number, shortSide: number): number {
  if (rowAreas.length === 0 || shortSide <= 0 || totalRowArea <= 0) return Infinity;
  const s2 = shortSide * shortSide;
  let maxArea = -Infinity;
  let minArea = Infinity;
  for (const a of rowAreas) {
    if (a > maxArea) maxArea = a;
    if (a < minArea) minArea = a;
  }
  const t2 = totalRowArea * totalRowArea;
  return Math.max((s2 * maxArea) / t2, t2 / (s2 * minArea));
}

/**
 * Standard squarified treemap layout (Bruls, Huizing, van Wijk) in [0..width] x [0..height].
 */
export function computeSquarifiedTreemap(
  items: TreemapInput[],
  width = 100,
  height = 100,
): TreemapRect[] {
  const valid = items
    .filter((i) => Number.isFinite(i.weight) && i.weight > 0)
    .slice()
    .sort((a, b) => b.weight - a.weight);

  if (valid.length === 0 || width <= 0 || height <= 0) return [];

  const totalWeight = valid.reduce((sum, i) => sum + i.weight, 0);
  if (totalWeight <= 0) return [];

  const totalArea = width * height;
  const scaled = valid.map((i) => ({
    id: i.id,
    area: (i.weight / totalWeight) * totalArea,
  }));

  const rects: TreemapRect[] = [];
  let rx = 0;
  let ry = 0;
  let rw = width;
  let rh = height;
  let idx = 0;

  while (idx < scaled.length) {
    const horizontalCut = rw >= rh; // row runs vertically along short side `rh`, or horizontally along `rw`
    const shortSide = Math.max(0.0001, Math.min(rw, rh));

    const row: Array<{ id: string; area: number }> = [scaled[idx]];
    const rowAreas: number[] = [scaled[idx].area];
    let rowSum = scaled[idx].area;
    let currentWorst = worstAspectRatio(rowAreas, rowSum, shortSide);
    idx += 1;

    while (idx < scaled.length) {
      const next = scaled[idx];
      const nextSum = rowSum + next.area;
      rowAreas.push(next.area);
      const nextWorst = worstAspectRatio(rowAreas, nextSum, shortSide);
      if (nextWorst <= currentWorst) {
        row.push(next);
        rowSum = nextSum;
        currentWorst = nextWorst;
        idx += 1;
      } else {
        rowAreas.pop();
        break;
      }
    }

    const rowThickness = rowSum / shortSide;
    if (horizontalCut) {
      let curY = ry;
      for (const cell of row) {
        const cellH = rowThickness > 0 ? cell.area / rowThickness : 0;
        rects.push({
          id: cell.id,
          x: rx,
          y: curY,
          w: Math.min(rw, rowThickness),
          h: Math.min(ry + rh - curY, cellH),
        });
        curY += cellH;
      }
      rx += rowThickness;
      rw = Math.max(0, rw - rowThickness);
    } else {
      let curX = rx;
      for (const cell of row) {
        const cellW = rowThickness > 0 ? cell.area / rowThickness : 0;
        rects.push({
          id: cell.id,
          x: curX,
          y: ry,
          w: Math.min(rx + rw - curX, cellW),
          h: Math.min(rh, rowThickness),
        });
        curX += cellW;
      }
      ry += rowThickness;
      rh = Math.max(0, rh - rowThickness);
    }
  }

  return rects;
}
