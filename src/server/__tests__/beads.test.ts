import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  buildRepoSummaryFromIssues,
  checkBdEnvironment,
  compactIssueBrief,
  discoverRepoPaths,
  getActiveScanRoots,
  getBdSearchPaths,
  isBdNotFoundError,
  readDiskPortfolioSnapshot,
  setCacheDir,
  writeDiskPortfolioSnapshot,
} from '../beads.js';
import { buildPortfolio } from '../graph.js';
import type { BdIssueBrief } from '../types.js';

test('compactIssueBrief preserves core fields and drops extraneous properties', () => {
  const raw = {
    id: 'vss-1',
    title: 'Sample issue',
    status: 'in_progress',
    priority: 1,
    issue_type: 'task',
    assignee: 'alice',
    labels: ['perf'],
    dependencies: [
      {
        issue_id: 'vss-1',
        depends_on_id: 'vss-0',
        type: 'blocks',
        created_at: '2026-01-01T00:00:00Z',
        metadata: 'large-blob',
      },
    ],
    description: 'very long text that should not be kept in brief cache',
    notes: 'also excluded',
  } as unknown as BdIssueBrief;

  const compact = compactIssueBrief(raw);
  assert.equal(compact.id, 'vss-1');
  assert.equal(compact.assignee, 'alice');
  assert.deepEqual(compact.labels, ['perf']);
  assert.deepEqual(compact.dependencies, [
    { issue_id: 'vss-1', depends_on_id: 'vss-0', type: 'blocks' },
  ]);
  assert.equal('description' in compact, false);
  assert.equal('notes' in compact, false);
});

test('writeDiskPortfolioSnapshot and readDiskPortfolioSnapshot round-trip and tolerate corruption', async () => {
  const tmpCache = await fs.mkdtemp(path.join(os.tmpdir(), 'beads-radar-cache-'));
  try {
    setCacheDir(tmpCache);
    const repoPath = path.join(tmpCache, 'sample-repo');
    const issues: BdIssueBrief[] = [
      { id: 'ep-1', title: 'Epic 1', status: 'open', priority: 1, issue_type: 'epic' },
      { id: 't-1', title: 'Task 1', status: 'in_progress', priority: 2, issue_type: 'task', parent: 'ep-1' },
    ];
    const summary = buildRepoSummaryFromIssues(repoPath, issues);
    assert.equal(summary.openEpics, 1);
    assert.equal(summary.activeTasks, 1);
    assert.equal(summary.totalIssues, 2);

    const portfolio = buildPortfolio(issues, { includeClosed: false });
    const fetchedAt = Date.now();
    await writeDiskPortfolioSnapshot(repoPath, false, portfolio, summary, fetchedAt);

    const snap = await readDiskPortfolioSnapshot(repoPath, false);
    assert.ok(snap);
    assert.equal(snap.fetchedAt, fetchedAt);
    assert.equal(snap.portfolio.epics.length, 1);
    assert.equal(snap.repoSummary.name, 'sample-repo');

    const files = await fs.readdir(tmpCache);
    for (const file of files) {
      await fs.writeFile(path.join(tmpCache, file), '{corrupt json', 'utf8');
    }
    const afterCorrupt = await readDiskPortfolioSnapshot(repoPath, false);
    assert.equal(afterCorrupt, null);
  } finally {
    await fs.rm(tmpCache, { recursive: true, force: true });
  }
});

test('isBdNotFoundError detects ENOENT errors and ignores database errors', () => {
  const errCode = Object.assign(new Error('not found'), { code: 'ENOENT' });
  assert.equal(isBdNotFoundError(errCode), true);

  const errMsg = new Error('Command failed: spawn bd ENOENT');
  assert.equal(isBdNotFoundError(errMsg), true);

  const errWinMsg = new Error('spawn bd.exe ENOENT');
  assert.equal(isBdNotFoundError(errWinMsg), true);

  const dbErr = new Error('sqlite3: database is locked');
  assert.equal(isBdNotFoundError(dbErr), false);
  assert.equal(isBdNotFoundError(null), false);
});

test('discoverRepoPaths uses BEADS_SCAN_ROOTS with path.delimiter and ignores node_modules', async () => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'beads-radar-scan-'));
  const prevEnv = process.env.BEADS_SCAN_ROOTS;
  try {
    const rootA = path.join(tmpRoot, 'rootA');
    const rootB = path.join(tmpRoot, 'rootB');
    const validRepoA = path.join(rootA, 'proj-one');
    const validRepoB = path.join(rootB, 'nested', 'proj-two');
    const ignoredRepo = path.join(rootA, 'node_modules', 'fake-proj');

    await fs.mkdir(path.join(validRepoA, '.beads'), { recursive: true });
    await fs.mkdir(path.join(validRepoB, '.beads'), { recursive: true });
    await fs.mkdir(path.join(ignoredRepo, '.beads'), { recursive: true });

    process.env.BEADS_SCAN_ROOTS = [rootA, rootB].join(path.delimiter);

    const found = await discoverRepoPaths([], true);
    const resolvedFound = new Set(found.map((p) => path.resolve(p)));

    assert.equal(resolvedFound.has(path.resolve(validRepoA)), true);
    assert.equal(resolvedFound.has(path.resolve(validRepoB)), true);
    assert.equal(resolvedFound.has(path.resolve(ignoredRepo)), false);
  } finally {
    if (prevEnv === undefined) {
      delete process.env.BEADS_SCAN_ROOTS;
    } else {
      process.env.BEADS_SCAN_ROOTS = prevEnv;
    }
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});

test('getActiveScanRoots and getBdSearchPaths return safe defaults and respect BEADS_SCAN_ROOTS', async () => {
  const prevEnv = process.env.BEADS_SCAN_ROOTS;
  try {
    delete process.env.BEADS_SCAN_ROOTS;
    const defaults = getActiveScanRoots();
    assert.equal(defaults.envScanRootsSet, false);
    assert.ok(defaults.scanRoots.length > 0);
    assert.equal(defaults.scanRoots.includes(os.homedir()), false);
    assert.equal(defaults.scanRoots.includes(path.parse(process.cwd()).root), false);

    process.env.BEADS_SCAN_ROOTS = ['/tmp/a', '/tmp/b'].join(path.delimiter);
    const custom = getActiveScanRoots();
    assert.equal(custom.envScanRootsSet, true);
    assert.deepEqual(custom.scanRoots, ['/tmp/a', '/tmp/b']);

    const searchPaths = getBdSearchPaths();
    assert.ok(searchPaths.length > 0);

    const envInfo = await checkBdEnvironment();
    assert.ok(['darwin', 'linux', 'win32', 'other'].includes(envInfo.platform));
    assert.equal(typeof envInfo.bdInstalled, 'boolean');
    assert.ok(Array.isArray(envInfo.searchedPaths));
    assert.ok(Array.isArray(envInfo.scanRoots));
  } finally {
    if (prevEnv === undefined) {
      delete process.env.BEADS_SCAN_ROOTS;
    } else {
      process.env.BEADS_SCAN_ROOTS = prevEnv;
    }
  }
});
