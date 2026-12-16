import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import test from 'node:test';

test('Codex entrypoints expose the dashboard and accept an empty launch', { timeout: 15_000 }, async () => {
  // Use cwd so this also works when the test runner bundles this file into /tmp.
  const bundle = path.resolve('dist/server.mjs');
  const home = await mkdtemp(path.join(os.tmpdir(), 'beads-radar-codex-'));
  const scanRoot = path.join(home, 'projects');
  await mkdir(scanRoot);
  const child = spawn(process.execPath, [bundle, '--data-dir', path.join(home, 'state')], {
    cwd: home,
    env: {
      ...process.env,
      HOME: home,
      USERPROFILE: home,
      XDG_CACHE_HOME: path.join(home, 'cache'),
      BEADS_SCAN_ROOTS: scanRoot,
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const lines = createInterface({ input: child.stdout });
  const iterator = lines[Symbol.asyncIterator]();
  let nextId = 0;
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (chunk: string) => { stderr += chunk; });
  const exited = once(child, 'close');
  const deadline = setTimeout(() => child.kill(), 10_000);

  async function request(method: string, params: object) {
    const id = ++nextId;
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    while (true) {
      const line = await iterator.next();
      assert.equal(line.done, false, `MCP server exited before ${method}: ${stderr}`);
      const message = JSON.parse(line.value!);
      if (message.id !== id) continue;
      assert.equal(message.error, undefined, JSON.stringify(message.error));
      return message.result;
    }
  }

  try {
    await request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'codex-entrypoint-test', version: '1.0.0' },
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

    const { tools } = await request('tools/list', {});
    const dashboard = tools.find((tool: { name: string }) => tool.name === 'open_beads_radar');
    assert.ok(dashboard);
    assert.equal(dashboard.title, 'Beads Radar');
    assert.ok(dashboard._meta['openai/ui'], 'Dashboard must declare OpenAI UI metadata');
    assert.deepEqual(dashboard._meta['openai/ui'].entrypoints, [
      { type: 'global' },
      { type: 'thread' },
    ]);
    const inline = tools.find((tool: { name: string }) => tool.name === 'show_epic_inline');
    assert.ok(inline);
    assert.equal(inline._meta['openai/ui']?.entrypoints, undefined);

    const uri = dashboard._meta.ui.resourceUri;
    const { resources } = await request('resources/list', {});
    assert.ok(resources.some((resource: { uri: string }) => resource.uri === uri));
    const { contents } = await request('resources/read', { uri });
    assert.equal(contents[0].uri, uri);
    assert.equal(contents[0].mimeType, 'text/html;profile=mcp-app');
    assert.match(contents[0].text, /<html\b/i);
    assert.equal(contents[0]._meta['openai/ui'].preferredDisplayMode, 'fullscreen');
    const inlineResource = await request('resources/read', { uri: inline._meta.ui.resourceUri });
    assert.equal(inlineResource.contents[0]._meta['openai/ui'].preferredDisplayMode, 'inline');

    const result = await request('tools/call', { name: dashboard.name, arguments: {} });
    assert.notEqual(result.isError, true);
    assert.ok(result.structuredContent);
    assert.deepEqual(result.structuredContent.repos, []);
    assert.equal(result.structuredContent.activeRepo, null);
  } finally {
    clearTimeout(deadline);
    lines.close();
    child.kill();
    await exited;
    await rm(home, { recursive: true, force: true });
  }
});
