import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const TEST_DIR = path.join(ROOT, 'src', 'server', '__tests__');

async function main() {
  const entries = (await fs.readdir(TEST_DIR))
    .filter((name) => name.endsWith('.test.ts'))
    .sort()
    .map((name) => path.join(TEST_DIR, name));

  if (entries.length === 0) {
    console.error('No test files found in', TEST_DIR);
    process.exit(1);
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'beads-radar-tests-'));
  try {
    await esbuild.build({
      entryPoints: entries,
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      outdir: tmpDir,
      outExtension: { '.js': '.test.mjs' },
    });

    const outFiles = entries.map((entry) =>
      path.join(tmpDir, `${path.basename(entry, '.ts')}.test.mjs`),
    );

    const res = spawnSync(process.execPath, ['--test', ...outFiles], {
      stdio: 'inherit',
      cwd: ROOT,
    });

    if (res.error) {
      throw res.error;
    }
    process.exitCode = res.status ?? 1;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
