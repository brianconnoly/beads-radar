import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RELEASE_DIR = path.join(ROOT, 'release');

async function readVersion() {
  const raw = await fs.readFile(path.join(ROOT, 'package.json'), 'utf8');
  const { version } = JSON.parse(raw);
  if (!version) throw new Error('Missing version in package.json');
  return version;
}

async function ensureBuilt() {
  await fs.access(path.join(ROOT, 'dist', 'server.mjs'));
  await fs.access(path.join(ROOT, 'dist', 'app.html'));
}

async function buildArchive(archiveName, paths) {
  const outPath = path.join(RELEASE_DIR, archiveName);
  await fs.rm(outPath, { force: true });
  execFileSync(
    'zip',
    ['-r', '-q', outPath, ...paths, '-x', '*.DS_Store', '*/.DS_Store', 'node_modules/*'],
    { cwd: ROOT, stdio: 'inherit' },
  );
  const stat = await fs.stat(outPath);
  const kb = (stat.size / 1024).toFixed(1);
  console.log(`Created ${path.relative(ROOT, outPath)} (${kb} KB)`);
}

async function main() {
  await ensureBuilt();
  const version = await readVersion();
  await fs.mkdir(RELEASE_DIR, { recursive: true });

  await buildArchive(`beads-radar-antigravity-v${version}.zip`, [
    'plugin.json',
    'mcp_config.json',
    'dist',
    'skills',
    'assets',
    'README.md',
    'docs',
    'LICENSE',
  ]);

  await buildArchive(`beads-radar-codex-v${version}.zip`, [
    '.codex-plugin',
    '.agents',
    'dist',
    'skills',
    'assets',
    'README.md',
    'docs',
    'LICENSE',
  ]);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
