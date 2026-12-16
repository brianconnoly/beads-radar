import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverBundle = path.resolve(__dirname, '..', 'dist', 'server.mjs');

async function main() {
  try {
    await fs.chmod(serverBundle, 0o755);
  } catch {
    // chmod may be a no-op on Windows or read-only filesystems
  }
}

void main();
