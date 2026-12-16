import assert from 'node:assert/strict';
import test from 'node:test';
import { startWebServer } from '../web.js';

test('startWebServer serves HTML with bootstrap config and dispatches allowed tools safely', async () => {
  const seenCalls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const handle = await startWebServer({
    port: 0,
    initialRepo: '/tmp/sample-repo',
    getHtml: async () => '<html><head><title>Test</title></head><body>OK</body></html>',
    allowedTools: new Set(['open_beads_radar']),
    dispatchTool: async (name, args) => {
      seenCalls.push({ name, args });
      return {
        content: [{ type: 'text', text: 'ok' }],
        structuredContent: { ok: true, echo: args },
      };
    },
  });

  try {
    const healthRes = await fetch(`${handle.url}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean; mode: string };
    assert.equal(healthJson.ok, true);
    assert.equal(healthJson.mode, 'web');

    const htmlRes = await fetch(`${handle.url}/?demo=1`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('window.__BEADS_RADAR_WEB__={"initialRepo":"/tmp/sample-repo"}'));

    const allowedRes = await fetch(`${handle.url}/api/tool`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: handle.url,
      },
      body: JSON.stringify({ name: 'open_beads_radar', arguments: { includeClosed: true } }),
    });
    assert.equal(allowedRes.status, 200);
    const allowedJson = (await allowedRes.json()) as { structuredContent: { ok: boolean } };
    assert.equal(allowedJson.structuredContent.ok, true);
    assert.equal(seenCalls.length, 1);
    assert.equal(seenCalls[0].name, 'open_beads_radar');
    assert.deepEqual(seenCalls[0].args, { includeClosed: true });

    const unknownToolRes = await fetch(`${handle.url}/api/tool`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'forbidden_tool', arguments: {} }),
    });
    assert.equal(unknownToolRes.status, 400);

    const badOriginRes = await fetch(`${handle.url}/api/tool`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example',
      },
      body: JSON.stringify({ name: 'open_beads_radar', arguments: {} }),
    });
    assert.equal(badOriginRes.status, 403);
  } finally {
    await handle.close();
  }
});
