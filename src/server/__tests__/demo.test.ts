import assert from 'node:assert/strict';
import test from 'node:test';
import { getDemoEpicView, getDemoIssueDetail, getDemoPortfolio } from '../../ui/demoData.js';

test('demo portfolio generates localized open and closed epics with live KPIs', () => {
  const enOpen = getDemoPortfolio('en', false);
  assert.equal(enOpen.epics.length, 3);
  assert.ok(enOpen.kpis.liveInProgress7d > 0);
  assert.ok(enOpen.kpis.staleInProgress > 0);
  assert.ok(enOpen.kpis.closedLast7d > 0);

  const ruAll = getDemoPortfolio('ru', true);
  assert.equal(ruAll.epics.length, 4);
  const closedEpic = ruAll.epics.find((e) => e.id === 'demo-auth');
  assert.ok(closedEpic);
  assert.equal(closedEpic.status, 'closed');
  assert.notEqual(
    ruAll.epics[0].title,
    enOpen.epics[0].title,
  );
});

test('demo epic view supports both all and milestones depth modes with graph signals', () => {
  const full = getDemoEpicView('en', 'demo-launch', 'all');
  assert.equal(full.depthModeEffective, 'all');
  assert.equal(full.hasNestedHierarchy, true);
  assert.ok(full.parallelism.forkCount >= 1);
  assert.ok(full.parallelism.syncGateCount >= 1);
  assert.ok(full.parallelism.criticalPathLength >= 3);
  assert.ok(full.activeChains.length >= 2);
  assert.ok(full.softEdges.length >= 1);
  assert.ok(full.nodes.some((n) => n.isStandalone));

  const milestones = getDemoEpicView('ru', 'demo-launch', 'milestones');
  assert.equal(milestones.depthModeEffective, 'milestones');
  assert.ok(milestones.nodes.length < full.nodes.length);
  const subEpicNode = milestones.nodes.find((n) => n.id === 'demo-launch.7');
  assert.ok(subEpicNode?.subtreeCounts);
  assert.equal(subEpicNode.subtreeCounts.total, 3);
});

test('demo issue detail provides localized description, criteria, and links', () => {
  const detailEn = getDemoIssueDetail('en', 'demo-launch.5');
  assert.equal(detailEn.id, 'demo-launch.5');
  assert.ok(detailEn.description.length > 0);
  assert.ok(detailEn.acceptance_criteria.length > 0);
  assert.equal(detailEn.dependencies.length, 3);
  assert.equal(detailEn.dependents.length, 1);

  const subEpicDetail = getDemoIssueDetail('ru', 'demo-launch.7');
  assert.equal(subEpicDetail.hasChildren, true);
  assert.equal(subEpicDetail.dependents.length, 4);
});
