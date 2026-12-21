// Downloads build tools from GitHub Releases and verifies SHA-256 (pinned). Needs only Node 18+.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const TOOLS = [
  { file: 'apktool.jar', url: 'https://github.com/iBotPeaches/Apktool/releases/download/v2.11.1/apktool_2.11.1.jar', sha256: '56d59c524fc764263ba8d345754d8daf55b1887818b15cd3b594f555d249e2db' },
  { file: 'uber-apk-signer.jar', url: 'https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar', sha256: 'e1299fd6fcf4da527dd53735b56127e8ea922a321128123b9c32d619bba1d835' }
];
const sha = (b) => createHash('sha256').update(b).digest('hex');

export async function fetchTools() {
  const dir = join(root, 'tools');
  mkdirSync(dir, { recursive: true });
  for (const t of TOOLS) {
    const f = join(dir, t.file);
    if (existsSync(f) && sha(readFileSync(f)) === t.sha256) { console.log('ok     ', t.file); continue; }
    console.log('fetch  ', t.url);
    const res = await fetch(t.url);
    if (!res.ok) throw new Error('download failed ' + res.status + ' ' + t.url);
    const buf = Buffer.from(await res.arrayBuffer());
    if (sha(buf) !== t.sha256) throw new Error('SHA-256 mismatch for ' + t.file + ' (got ' + sha(buf) + ')');
    writeFileSync(f, buf);
    console.log('verified', t.file);
  }
}
if (process.argv[1] && process.argv[1].endsWith('fetch-tools.mjs')) await fetchTools();
