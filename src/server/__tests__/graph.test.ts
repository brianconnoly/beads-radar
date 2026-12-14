import assert from 'node:assert/strict';
import test from 'node:test';
import { buildEpicRadar, buildPortfolio } from '../graph.js';
import type { BdIssueBrief } from '../types.js';

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

function makeIssue(
  id: string,
  overrides: Partial<BdIssueBrief> = {},
): BdIssueBrief {
  return {
    id,
    title: `Title for ${id}`,
    status: 'open',
    priority: 2,
    issue_type: 'task',
    ...overrides,
  };
}

test('buildPortfolio counts active, stale, velocity, and effective epic status', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-open', { issue_type: 'epic', status: 'open', priority: 1 }),
    makeIssue('ep-open.1', {
      parent: 'ep-open',
      status: 'closed',
      closed_at: hoursAgoIso(2),
      updated_at: hoursAgoIso(2),
    }),
    makeIssue('ep-open.2', {
      parent: 'ep-open',
      status: 'in_progress',
      assignee: 'alice',
      started_at: hoursAgoIso(4),
      updated_at: hoursAgoIso(1),
    }),
    makeIssue('ep-open.3', {
      parent: 'ep-open',
      status: 'in_progress',
      assignee: 'bob',
      started_at: hoursAgoIso(24 * 14),
      updated_at: hoursAgoIso(24 * 14),
    }),
    makeIssue('ep-open.4', {
      parent: 'ep-open',
      status: 'open',
      dependencies: [
        { issue_id: 'ep-open.4', depends_on_id: 'ep-open.2', type: 'blocks' },
      ],
    }),
    makeIssue('ep-closed', {
      issue_type: 'epic',
      status: 'closed',
      closed_at: hoursAgoIso(48),
      updated_at: hoursAgoIso(48),
    }),
    makeIssue('ep-closed.1', {
      parent: 'ep-closed',
      status: 'closed',
      closed_at: hoursAgoIso(48),
      updated_at: hoursAgoIso(48),
    }),
  ];

  const openOnly = buildPortfolio(issues, { includeClosed: false });
  assert.equal(openOnly.epics.length, 1);
  assert.equal(openOnly.kpis.totalOpenEpics, 1);
  assert.equal(openOnly.kpis.activeEpics, 1);
  assert.equal(openOnly.kpis.liveInProgress7d, 1);
  assert.equal(openOnly.kpis.staleInProgress, 1);
  assert.equal(openOnly.kpis.closedLast24h, 1);
  assert.equal(openOnly.kpis.closedLast7d, 1);
  assert.equal(openOnly.kpis.totalBlocked, 1);

  const openCard = openOnly.epics[0];
  assert.equal(openCard.id, 'ep-open');
  assert.notEqual(openCard.effectiveStatus, 'closed');
  assert.equal(openCard.effectiveStatus, 'ready');
  assert.equal(openCard.liveInProgress7d, 1);
  assert.equal(openCard.staleInProgress, 1);
  assert.equal(openCard.counts.closed, 1);
  assert.equal(openCard.counts.total, 4);

  const withClosed = buildPortfolio(issues, { includeClosed: true });
  assert.equal(withClosed.epics.length, 2);
  const closedCard = withClosed.epics.find((e) => e.id === 'ep-closed');
  assert.ok(closedCard);
  assert.equal(closedCard.effectiveStatus, 'closed');
});

test('buildEpicRadar computes topological waves, forks, sync gates, critical path, and standalone nodes', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-1', { issue_type: 'epic', status: 'open', priority: 1 }),
    makeIssue('t1', { parent: 'ep-1', status: 'closed', closed_at: hoursAgoIso(10) }),
    makeIssue('t2', {
      parent: 'ep-1',
      status: 'in_progress',
      updated_at: hoursAgoIso(1),
      dependencies: [{ issue_id: 't2', depends_on_id: 't1', type: 'blocks' }],
    }),
    makeIssue('t3', {
      parent: 'ep-1',
      status: 'open',
      dependencies: [{ issue_id: 't3', depends_on_id: 't1', type: 'blocks' }],
    }),
    makeIssue('t4', {
      parent: 'ep-1',
      status: 'open',
      dependencies: [
        { issue_id: 't4', depends_on_id: 't2', type: 'blocks' },
        { issue_id: 't4', depends_on_id: 't3', type: 'blocks' },
      ],
    }),
    makeIssue('t5', {
      parent: 'ep-1',
      status: 'open',
      dependencies: [{ issue_id: 't5', depends_on_id: 't4', type: 'blocks' }],
    }),
    makeIssue('solo', { parent: 'ep-1', status: 'open' }),
  ];

  const view = buildEpicRadar(issues, 'ep-1', { depthMode: 'all' });
  const nodeById = new Map(view.nodes.map((n) => [n.id, n]));

  assert.equal(nodeById.get('t1')?.wave, 0);
  assert.equal(nodeById.get('t1')?.isFork, true);

  assert.equal(nodeById.get('t2')?.wave, 1);
  assert.equal(nodeById.get('t3')?.wave, 1);

  const t4 = nodeById.get('t4');
  assert.ok(t4);
  assert.equal(t4.wave, 2);
  assert.equal(t4.isSyncGate, true);
  assert.equal(t4.syncTotalInputs, 2);
  assert.equal(t4.syncReadyInputs, 0);
  assert.equal(t4.isOnCriticalPath, true);

  assert.equal(nodeById.get('t5')?.wave, 3);
  assert.equal(nodeById.get('t5')?.isOnCriticalPath, true);

  assert.equal(nodeById.get('solo')?.isStandalone, true);
  assert.ok(view.parallelism.criticalPathLength >= 3);
  assert.equal(view.parallelism.maxWaveWidth, 2);
  assert.equal(view.parallelism.forkCount, 1);
  assert.equal(view.parallelism.syncGateCount, 1);

  assert.equal(view.activeChains.length, 1);
  assert.equal(view.activeChains[0].node.id, 't2');
  assert.deepEqual(
    view.activeChains[0].upstream.map((u) => u.id),
    ['t1'],
  );
  assert.deepEqual(
    view.activeChains[0].downstream.map((d) => d.id),
    ['t4', 't5'],
  );
});

test('buildEpicRadar breaks dependency cycles safely without infinite loops', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-cyc', { issue_type: 'epic', status: 'open' }),
    makeIssue('c1', {
      parent: 'ep-cyc',
      status: 'open',
      dependencies: [{ issue_id: 'c1', depends_on_id: 'c2', type: 'blocks' }],
    }),
    makeIssue('c2', {
      parent: 'ep-cyc',
      status: 'open',
      dependencies: [{ issue_id: 'c2', depends_on_id: 'c1', type: 'blocks' }],
    }),
  ];

  const view = buildEpicRadar(issues, 'ep-cyc', { depthMode: 'all' });
  assert.equal(view.nodes.length, 2);
  assert.equal(view.edges.some((e) => e.isCyclic), true);
});

test('buildEpicRadar supports milestones vs all depth mode for nested hierarchies', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-nest', { issue_type: 'epic', status: 'open' }),
    makeIssue('m1', { parent: 'ep-nest', issue_type: 'epic', status: 'open' }),
    makeIssue('m1.a', { parent: 'm1', status: 'closed', closed_at: hoursAgoIso(3) }),
    makeIssue('m1.b', { parent: 'm1', status: 'open' }),
    makeIssue('m2', { parent: 'ep-nest', status: 'open' }),
  ];

  const milestonesView = buildEpicRadar(issues, 'ep-nest', { depthMode: 'milestones' });
  assert.equal(milestonesView.hasNestedHierarchy, true);
  assert.equal(milestonesView.depthModeEffective, 'milestones');
  assert.equal(milestonesView.totalDescendants, 4);
  assert.deepEqual(
    milestonesView.nodes.map((n) => n.id).sort(),
    ['m1', 'm2'],
  );
  const m1Node = milestonesView.nodes.find((n) => n.id === 'm1');
  assert.equal(m1Node?.subtreeCounts?.closed, 1);
  assert.equal(m1Node?.subtreeCounts?.total, 2);

  const allView = buildEpicRadar(issues, 'ep-nest', { depthMode: 'all' });
  assert.equal(allView.depthModeEffective, 'all');
  assert.equal(allView.nodes.length, 4);
});

test('buildPortfolio separates standalone root features from nested and epic items', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-1', { issue_type: 'epic', status: 'open', priority: 1 }),
    makeIssue('feat-nested-epic', {
      issue_type: 'feature',
      parent: 'ep-1',
      status: 'open',
    }),
    makeIssue('feat-multi', {
      issue_type: 'feature',
      status: 'open',
      priority: 1,
      updated_at: hoursAgoIso(3),
    }),
    makeIssue('feat-multi.1', {
      issue_type: 'task',
      parent: 'feat-multi',
      status: 'closed',
      closed_at: hoursAgoIso(2),
      updated_at: hoursAgoIso(2),
    }),
    makeIssue('feat-multi.2', {
      issue_type: 'feature',
      parent: 'feat-multi',
      status: 'in_progress',
      assignee: 'alice',
      started_at: hoursAgoIso(1),
      updated_at: hoursAgoIso(1),
    }),
    makeIssue('feat-leaf', {
      issue_type: 'feature',
      status: 'in_progress',
      priority: 0,
      assignee: 'bob',
      started_at: hoursAgoIso(2),
      updated_at: hoursAgoIso(1),
    }),
    makeIssue('feat-closed', {
      issue_type: 'feature',
      status: 'closed',
      closed_at: hoursAgoIso(48),
      updated_at: hoursAgoIso(48),
    }),
  ];

  const openPortfolio = buildPortfolio(issues, { includeClosed: false });
  assert.equal(openPortfolio.epics.length, 1);
  assert.equal(openPortfolio.kpis.totalOpenFeatures, 2);
  assert.equal(openPortfolio.kpis.totalFeatures, 3);
  assert.equal(openPortfolio.kpis.activeFeatures, 2);
  assert.equal(openPortfolio.features.length, 2);

  const featureIds = openPortfolio.features.map((f) => f.id).sort();
  assert.deepEqual(featureIds, ['feat-leaf', 'feat-multi']);

  const leafCard = openPortfolio.features.find((f) => f.id === 'feat-leaf');
  assert.ok(leafCard);
  assert.equal(leafCard.issueType, 'feature');
  assert.equal(leafCard.counts.total, 0);
  assert.equal(leafCard.miniWaves.length, 0);
  assert.equal(leafCard.liveInProgress7d, 1);
  assert.equal(leafCard.activeParallelCount, 1);

  const multiCard = openPortfolio.features.find((f) => f.id === 'feat-multi');
  assert.ok(multiCard);
  assert.equal(multiCard.issueType, 'feature');
  assert.equal(multiCard.counts.total, 2);
  assert.equal(multiCard.counts.closed, 1);
  assert.equal(multiCard.liveInProgress7d, 1);

  const leafStream = openPortfolio.activeStreams.find((s) => s.id === 'feat-leaf');
  assert.ok(leafStream);
  assert.equal(leafStream.isStandaloneLeaf, true);

  assert.equal(openPortfolio.kpis.liveInProgress7d, 2);

  const withClosedPortfolio = buildPortfolio(issues, { includeClosed: true });
  assert.equal(withClosedPortfolio.features.length, 3);
  assert.ok(withClosedPortfolio.features.some((f) => f.id === 'feat-closed'));
});

test('buildPortfolio computes velocityDaily14d and groups nested active streams under top root epic', () => {
  const issues: BdIssueBrief[] = [
    makeIssue('ep-top', { issue_type: 'epic', status: 'open', priority: 1 }),
    makeIssue('ep-sub', { issue_type: 'epic', parent: 'ep-top', status: 'open' }),
    makeIssue('t-parent', {
      issue_type: 'task',
      parent: 'ep-sub',
      status: 'in_progress',
      started_at: hoursAgoIso(3),
      updated_at: hoursAgoIso(2),
    }),
    makeIssue('t-child', {
      issue_type: 'task',
      parent: 't-parent',
      status: 'in_progress',
      started_at: hoursAgoIso(1),
      updated_at: hoursAgoIso(1),
    }),
    makeIssue('t-closed-today', {
      parent: 'ep-top',
      status: 'closed',
      closed_at: hoursAgoIso(4),
      updated_at: hoursAgoIso(4),
    }),
    makeIssue('t-closed-3d', {
      parent: 'ep-top',
      status: 'closed',
      closed_at: hoursAgoIso(76),
      updated_at: hoursAgoIso(76),
    }),
  ];

  const portfolio = buildPortfolio(issues, { includeClosed: false });
  assert.equal(portfolio.kpis.velocityDaily14d.length, 14);
  assert.equal(portfolio.kpis.velocityDaily14d[13], 1);
  assert.equal(portfolio.kpis.velocityDaily14d[10], 1);

  const parentStream = portfolio.activeStreams.find((s) => s.id === 't-parent');
  const childStream = portfolio.activeStreams.find((s) => s.id === 't-child');
  assert.ok(parentStream && childStream);
  assert.equal(parentStream.epicId, 'ep-top');
  assert.equal(childStream.epicId, 'ep-top');
  assert.equal(childStream.parentId, 't-parent');
});
