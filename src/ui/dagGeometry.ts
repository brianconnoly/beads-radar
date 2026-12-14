import type { DagEdge } from '../server/types.js';

export interface WorldRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface PrecomputedEdge {
  key: string;
  edge: DagEdge;
  isSoft: boolean;
  x1: number;
  y1: number;
  cp1x: number;
  cp1y: number;
  cp2x: number;
  cp2y: number;
  x2: number;
  y2: number;
  bbox: WorldRect;
}

const EDGE_BBOX_PADDING = 12;

function buildSingleEdgeGeometry(
  edge: DagEdge,
  idx: number,
  isSoft: boolean,
  posMap: Map<string, NodePosition>,
  nodeW: number,
  nodeH: number,
): PrecomputedEdge | null {
  const pFrom = posMap.get(edge.from);
  const pTo = posMap.get(edge.to);
  if (!pFrom || !pTo) return null;

  const x1 = pFrom.x + nodeW;
  const y1 = pFrom.y + nodeH / 2;
  const x2 = pTo.x;
  const y2 = pTo.y + nodeH / 2;

  let cp1x: number;
  let cp1y: number;
  let cp2x: number;
  let cp2y: number;

  if (x2 >= x1 + 10) {
    const cx = (x1 + x2) / 2;
    cp1x = cx;
    cp1y = y1;
    cp2x = cx;
    cp2y = y2;
  } else {
    const offset = 36 + (idx % 3) * 14;
    const topY = Math.min(y1, y2) - offset;
    cp1x = x1 + 36;
    cp1y = topY;
    cp2x = x2 - 36;
    cp2y = topY;
  }

  // Convex hull of cubic Bezier control points bounds the entire curve + arrowhead.
  const bbox: WorldRect = {
    left: Math.min(x1, cp1x, cp2x, x2) - EDGE_BBOX_PADDING,
    top: Math.min(y1, cp1y, cp2y, y2) - EDGE_BBOX_PADDING,
    right: Math.max(x1, cp1x, cp2x, x2) + EDGE_BBOX_PADDING,
    bottom: Math.max(y1, cp1y, cp2y, y2) + EDGE_BBOX_PADDING,
  };

  return {
    key: `${isSoft ? 's' : 'e'}:${edge.from}:${edge.to}:${edge.type}:${idx}`,
    edge,
    isSoft,
    x1,
    y1,
    cp1x,
    cp1y,
    cp2x,
    cp2y,
    x2,
    y2,
    bbox,
  };
}

/**
 * Precomputes Bezier control points and world-space bounding boxes for DAG edges
 * so the 2D canvas renderer can cull and draw curves without per-frame allocations.
 */
export function buildEdgeGeometries(
  edges: DagEdge[],
  softEdges: DagEdge[],
  posMap: Map<string, NodePosition>,
  nodeW: number,
  nodeH: number,
): PrecomputedEdge[] {
  const result: PrecomputedEdge[] = [];
  for (let i = 0; i < edges.length; i++) {
    const geom = buildSingleEdgeGeometry(edges[i], i, false, posMap, nodeW, nodeH);
    if (geom) result.push(geom);
  }
  for (let i = 0; i < softEdges.length; i++) {
    const geom = buildSingleEdgeGeometry(softEdges[i], i, true, posMap, nodeW, nodeH);
    if (geom) result.push(geom);
  }
  return result;
}

/**
 * Converts the current viewport and pan/zoom transform into world coordinates,
 * expanded on every side by `overscanWorld`.
 */
export function computeVisibleWorldRect(
  transform: { zoom: number; x: number; y: number },
  viewport: { w: number; h: number },
  overscanWorld = 0,
): WorldRect {
  const z = transform.zoom > 0 ? transform.zoom : 1;
  return {
    left: -transform.x / z - overscanWorld,
    top: -transform.y / z - overscanWorld,
    right: (viewport.w - transform.x) / z + overscanWorld,
    bottom: (viewport.h - transform.y) / z + overscanWorld,
  };
}

/**
 * Returns true if two axis-aligned world-space rectangles overlap or touch.
 */
export function rectsIntersect(a: WorldRect, b: WorldRect): boolean {
  return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

/**
 * Returns true when `visible` remains inside `buffered` with at least `margin`
 * of buffer on all four sides, allowing DOM virtualization to skip re-culling.
 */
export function isViewportInsideSafeMargin(
  visible: WorldRect,
  buffered: WorldRect,
  margin = 0,
): boolean {
  return (
    visible.left >= buffered.left + margin &&
    visible.top >= buffered.top + margin &&
    visible.right <= buffered.right - margin &&
    visible.bottom <= buffered.bottom - margin
  );
}
