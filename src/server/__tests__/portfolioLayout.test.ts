import assert from 'node:assert/strict';
import test from 'node:test';
import type { PortfolioActiveStream, PortfolioEpicCard } from '../types.js';
import {
  buildActiveStreamTree,
  buildEpicHierarchy,
  classifyEpicSizeTier,
  computeSquarifiedTreemap,
  flattenEpicTree,
  isAlmostDoneCard,
  isFocusCard,
} from '../../ui/portfolioLayout.js';

function makeCard(id: string, overrides: Partial<PortfolioEpicCard> = {}): PortfolioEpicCard {
  return {
    id,
    title: `Epic ${id}`,
    issueType: 'epic',
    status: 'open',
    effectiveStatus: 'ready',
    priority: 2,
    parentEpicId: null,
    labels: [],
    counts: {
      total: 10,
      closed: 2,
      inProgress: 0,
      ready: 8,
      blocked: 0,
      deferred: 0,
      completionPct: 20,
    },
    activeParallelCount: 0,
    readyParallelCount: 8,
    liveInProgress7d: 0,
    staleInProgress: 0,
    closedLast24h: 0,
    closedLast7d: 0,
    freshness: 'stale',
    maxWaveWidth: 2,
    forkCount: 0,
    syncGateCount: 0,
    activeItems: [],
    assignees: [],
    miniWaves: [],
    lastActivityAt: null,
    ...overrides,
  };
}

function makeStream(id: string, overrides: Partial<PortfolioActiveStream> = {}): PortfolioActiveStream {
  return {
    id,
    title: `Stream ${id}`,
    assignee: 'codex',
    epicId: 'ep-1',
    epicTitle: 'Root Epic',
    parentId: null,
    startedAt: null,
    updatedAt: null,
    hasOpenBlockers: false,
    ageHours: 1,
    freshness: 'hot',
    isStale: false,
    ...overrides,
  };
}

test('classifyEpicSizeTier, isFocusCard, and isAlmostDoneCard classify cards accurately', () => {
  assert.equal(classifyEpicSizeTier(5), 'XS');
  assert.equal(classifyEpicSizeTier(25), 'S');
  assert.equal(classifyEpicSizeTier(80), 'M');
  assert.equal(classifyEpicSizeTier(220), 'L');
  assert.equal(classifyEpicSizeTier(500), 'XL');

  assert.equal(isFocusCard(makeCard('a', { liveInProgress7d: 1 })), true);
  assert.equal(isFocusCard(makeCard('b', { closedLast7d: 2 })), true);
  assert.equal(isFocusCard(makeCard('c', { status: 'in_progress' })), true);
  assert.equal(isFocusCard(makeCard('d')), false);

  assert.equal(
    isAlmostDoneCard(
      makeCard('e', {
        counts: { total: 10, closed: 7, inProgress: 0, ready: 3, blocked: 0, deferred: 0, completionPct: 70 },
      }),
    ),
    true,
  );
  assert.equal(
    isAlmostDoneCard(
      makeCard('f', {
        counts: { total: 2, closed: 2, inProgress: 0, ready: 0, blocked: 0, deferred: 0, completionPct: 100 },
      }),
    ),
    false,
  );
});

test('buildEpicHierarchy nests visible sub-epics, promotes orphans, and prevents cycles', () => {
  const cards = [
    makeCard('root-a'),
    makeCard('child-a1', { parentEpicId: 'root-a' }),
    makeCard('grandchild-a1', { parentEpicId: 'child-a1' }),
    makeCard('orphan-b', { parentEpicId: 'filtered-out-parent' }),
    makeCard('cyc-1', { parentEpicId: 'cyc-2' }),
    makeCard('cyc-2', { parentEpicId: 'cyc-1' }),
  ];

  const tree = buildEpicHierarchy(cards);
  assert.deepEqual(
    tree.map((n) => n.card.id),
    ['root-a', 'orphan-b', 'cyc-2'],
  );
  assert.equal(tree[0].children[0].card.id, 'child-a1');
  assert.equal(tree[0].children[0].children[0].card.id, 'grandchild-a1');
  assert.equal(tree[2].children[0].card.id, 'cyc-1');

  const expandedAll = new Set(cards.map((c) => c.id));
  const flatAll = flattenEpicTree(tree, expandedAll);
  assert.deepEqual(
    flatAll.map((r) => [r.node.card.id, r.depth, r.hasChildren]),
    [
      ['root-a', 0, true],
      ['child-a1', 1, true],
      ['grandchild-a1', 2, false],
      ['orphan-b', 0, false],
      ['cyc-2', 0, true],
      ['cyc-1', 1, false],
    ],
  );

  const collapsed = new Set(['orphan-b']);
  const flatCollapsed = flattenEpicTree(tree, collapsed);
  assert.deepEqual(
    flatCollapsed.map((r) => r.node.card.id),
    ['root-a', 'orphan-b', 'cyc-2'],
  );
});

test('buildActiveStreamTree groups by root epic, nests active descendants, and sorts live first', () => {
  const streams: PortfolioActiveStream[] = [
    makeStream('ep-stale.1', { epicId: 'ep-stale', epicTitle: 'Stale', ageHours: 250, isStale: true }),
    makeStream('ep-live.56.8.1', { epicId: 'ep-live', epicTitle: 'Live', parentId: 'ep-live.56.8', ageHours: 3 }),
    makeStream('ep-live.56', { epicId: 'ep-live', epicTitle: 'Live', parentId: 'ep-live', ageHours: 1 }),
    makeStream('ep-live.56.8', { epicId: 'ep-live', epicTitle: 'Live', parentId: 'ep-live.56', ageHours: 2 }),
  ];

  const groups = buildActiveStreamTree(streams);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].epicId, 'ep-live');
  assert.equal(groups[1].epicId, 'ep-stale');

  assert.equal(groups[0].totalCount, 3);
  assert.equal(groups[0].roots.length, 1);
  assert.equal(groups[0].roots[0].stream.id, 'ep-live.56');
  assert.equal(groups[0].roots[0].children[0].stream.id, 'ep-live.56.8');
  assert.equal(groups[0].roots[0].children[0].children[0].stream.id, 'ep-live.56.8.1');
});

test('computeSquarifiedTreemap covers full area cleanly without NaN or overlap', () => {
  assert.deepEqual(computeSquarifiedTreemap([]), []);

  const single = computeSquarifiedTreemap([{ id: 'only', weight: 42 }], 100, 100);
  assert.equal(single.length, 1);
  assert.equal(single[0].w, 100);
  assert.equal(single[0].h, 100);

  const rects = computeSquarifiedTreemap(
    [
      { id: 'xl', weight: 500 },
      { id: 'm', weight: 80 },
      { id: 's', weight: 30 },
      { id: 'xs', weight: 8 },
    ],
    100,
    100,
  );
  assert.equal(rects.length, 4);
  let areaSum = 0;
  for (const r of rects) {
    assert.ok(Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.w) && Number.isFinite(r.h));
    assert.ok(r.x >= -1e-6 && r.y >= -1e-6);
    assert.ok(r.x + r.w <= 100 + 1e-6 && r.y + r.h <= 100 + 1e-6);
    assert.ok(r.w > 0 && r.h > 0);
    areaSum += r.w * r.h;
  }
  assert.ok(Math.abs(areaSum - 10000) < 1e-3);
  assert.ok(rects[0].w * rects[0].h > rects[1].w * rects[1].h);
});
