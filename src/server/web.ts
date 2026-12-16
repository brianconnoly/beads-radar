import { spawn } from 'node:child_process';
import http from 'node:http';

export interface ToolDispatchResult {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  structuredContent?: unknown;
  isError?: boolean;
}

export interface WebServerHandle {
  url: string;
  port: number;
  close: () => Promise<void>;
}

export interface StartWebServerOptions {
  port?: number;
  initialRepo?: string | null;
  getHtml: () => Promise<string>;
  dispatchTool: (name: string, args: Record<string, unknown>) => Promise<ToolDispatchResult>;
  allowedTools: ReadonlySet<string>;
}

const MAX_BODY_BYTES = 1_048_576;

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
}

function escapeInlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/<\//g, '<\\/');
}

function sendJson(res: http.ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

async function readJsonBody(
  req: http.IncomingMessage,
): Promise<{ ok: true; value: unknown } | { ok: false; status: number; error: string }> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request body too large' };
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) {
    return { ok: true, value: {} };
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body' };
  }
}

export function openBrowserUrl(url: string): void {
  try {
    let command: string;
    let args: string[];
    if (process.platform === 'darwin') {
      command = 'open';
      args = [url];
    } else if (process.platform === 'win32') {
      command = 'cmd';
      args = ['/c', 'start', '', url];
    } else {
      command = 'xdg-open';
      args = [url];
    }
    const child = spawn(command, args, {
      detached: true,
      stdio: 'ignore',
    });
    child.on('error', () => {
      // non-fatal if no GUI browser launcher exists
    });
    child.unref();
  } catch {
    // non-fatal
  }
}

export async function startWebServer(opts: StartWebServerOptions): Promise<WebServerHandle> {
  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = reqUrl.pathname;

      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { ok: true, version: '1.0.0', mode: 'web' });
        return;
      }

      if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
        let html = await opts.getHtml();
        const bootstrap = `<script>window.__BEADS_RADAR_WEB__=${escapeInlineJson({
          initialRepo: opts.initialRepo ?? null,
        })};</script>`;
        if (html.includes('</head>')) {
          html = html.replace('</head>', `${bootstrap}</head>`);
        } else {
          html = `${bootstrap}${html}`;
        }
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(html);
        return;
      }

      if (req.method === 'POST' && pathname === '/api/tool') {
        if (!isAllowedOrigin(req.headers.origin)) {
          sendJson(res, 403, { error: 'Forbidden origin' });
          return;
        }
        const parsed = await readJsonBody(req);
        if (!parsed.ok) {
          sendJson(res, parsed.status, { error: parsed.error });
          return;
        }
        const body =
          parsed.value && typeof parsed.value === 'object'
            ? (parsed.value as { name?: unknown; arguments?: unknown })
            : {};
        const toolName = body.name;
        if (typeof toolName !== 'string' || !opts.allowedTools.has(toolName)) {
          sendJson(res, 400, { error: 'Unknown or disallowed tool' });
          return;
        }
        const toolArgs =
          body.arguments && typeof body.arguments === 'object' && !Array.isArray(body.arguments)
            ? (body.arguments as Record<string, unknown>)
            : {};
        try {
          const result = await opts.dispatchTool(toolName, toolArgs);
          sendJson(res, 200, result);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, {
            content: [{ type: 'text', text: msg }],
            structuredContent: { error: msg },
            isError: true,
          });
        }
        return;
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      sendJson(res, 500, { error: msg });
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(opts.port ?? 0, '127.0.0.1', () => {
      server.off('error', reject);
      resolve();
    });
  });

  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : opts.port ?? 0;
  const url = `http://127.0.0.1:${actualPort}`;

  return {
    url,
    port: actualPort,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  };
}
