import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEdgeGeometries,
  computeVisibleWorldRect,
  isViewportInsideSafeMargin,
  rectsIntersect,
} from '../../ui/dagGeometry.js';
import type { DagEdge } from '../types.js';

describe('dagGeometry', () => {
  it('computes forward edge Bezier control points and enclosing bbox', () => {
    const posMap = new Map([
      ['a', { x: 0, y: 100 }],
      ['b', { x: 400, y: 200 }],
    ]);
    const edges: DagEdge[] = [{ from: 'a', to: 'b', type: 'blocks' }];

    const geoms = buildEdgeGeometries(edges, [], posMap, 220, 80);
    assert.equal(geoms.length, 1);

    const g = geoms[0];
    assert.equal(g.isSoft, false);
    assert.equal(g.x1, 220);
    assert.equal(g.y1, 140);
    assert.equal(g.x2, 400);
    assert.equal(g.y2, 240);
    assert.equal(g.cp1x, 310);
    assert.equal(g.cp1y, 140);
    assert.equal(g.cp2x, 310);
    assert.equal(g.cp2y, 240);

    assert.equal(g.bbox.left, 220 - 12);
    assert.equal(g.bbox.right, 400 + 12);
    assert.equal(g.bbox.top, 140 - 12);
    assert.equal(g.bbox.bottom, 240 + 12);
  });

  it('computes loopback arc above nodes when target lies to the left of source end', () => {
    const posMap = new Map([
      ['a', { x: 300, y: 100 }],
      ['b', { x: 100, y: 140 }],
    ]);
    const softEdges: DagEdge[] = [{ from: 'a', to: 'b', type: 'relates' }];

    const geoms = buildEdgeGeometries([], softEdges, posMap, 200, 60);
    assert.equal(geoms.length, 1);

    const g = geoms[0];
    assert.equal(g.isSoft, true);
    // x1 = 500, y1 = 130, x2 = 100, y2 = 170 => idx=0 offset=36 => topY = 130 - 36 = 94
    assert.equal(g.x1, 500);
    assert.equal(g.x2, 100);
    assert.equal(g.cp1x, 536);
    assert.equal(g.cp1y, 94);
    assert.equal(g.cp2x, 64);
    assert.equal(g.cp2y, 94);
    assert.ok(g.bbox.left <= 64 - 12);
    assert.ok(g.bbox.right >= 536 + 12);
    assert.ok(g.bbox.top <= 94 - 12);
    assert.ok(g.bbox.bottom >= 170 + 12);
  });

  it('skips edges whose endpoints are missing from posMap', () => {
    const posMap = new Map([['a', { x: 0, y: 0 }]]);
    const geoms = buildEdgeGeometries(
      [{ from: 'a', to: 'missing', type: 'blocks' }],
      [{ from: 'missing', to: 'a', type: 'relates' }],
      posMap,
      200,
      80,
    );
    assert.equal(geoms.length, 0);
  });

  it('converts viewport and transform to world rect with optional overscan', () => {
    const rect = computeVisibleWorldRect(
      { zoom: 2, x: -200, y: -100 },
      { w: 1000, h: 600 },
      50,
    );
    // Without overscan: left=100, top=50, right=(1000+200)/2=600, bottom=(600+100)/2=350
    assert.deepEqual(rect, {
      left: 50,
      top: 0,
      right: 650,
      bottom: 400,
    });
  });

  it('checks axis-aligned rectangle intersection and safe-margin containment', () => {
    const a = { left: 0, top: 0, right: 100, bottom: 100 };
    const overlapping = { left: 90, top: 90, right: 200, bottom: 200 };
    const disjoint = { left: 101, top: 0, right: 200, bottom: 100 };

    assert.equal(rectsIntersect(a, overlapping), true);
    assert.equal(rectsIntersect(a, disjoint), false);

    const buffered = { left: -200, top: -200, right: 1200, bottom: 800 };
    const safeVisible = { left: -50, top: -50, right: 1050, bottom: 650 };
    const breachedVisible = { left: -100, top: -50, right: 1050, bottom: 650 };

    assert.equal(isViewportInsideSafeMargin(safeVisible, buffered, 150), true);
    assert.equal(isViewportInsideSafeMargin(breachedVisible, buffered, 150), false);
  });
});
