// Quick checks without a browser: node tests/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const all = fs
  .readdirSync(ROOT, { recursive: true })
  .map(String)
  .filter((f) => !/(^|[\\/])(\.git|node_modules)([\\/]|$)/.test(f) && fs.statSync(path.join(ROOT, f)).isFile());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const bad = [];

for (const f of all.filter((f) => /^js[\\/].*\.js$/.test(f))) {
  const r = spawnSync(process.execPath, ['--check', '--input-type=module'], { input: read(f), encoding: 'utf8' });
  if (r.status) bad.push(`${f}: ${r.stderr.split('\n').find((l) => /Error/.test(l))}`);
}
for (const f of all.filter((f) => f.endsWith('.json'))) {
  try {
    JSON.parse(read(f));
  } catch (e) {
    bad.push(`${f}: ${e.message}`);
  }
}
// the loading bar needs the true size of every data file
const list = /const FILES = \{([\s\S]*?)\}/.exec(read('js/core.js'));
if (!list) bad.push('js/core.js: the FILES list was not found');
for (const [, f, n] of (list?.[1] || '').matchAll(/'([^']+)': ?(\d+)/g)) {
  const size = fs.existsSync(path.join(ROOT, f)) ? fs.statSync(path.join(ROOT, f)).size : 'missing';
  if (size !== +n) bad.push(`js/core.js says ${f} has ${n} bytes, it is ${size}`);
}
for (const f of all.filter((f) => /\.(m?js|json|html|md|py|yml|txt)$/.test(f)))
  if (/(?<![\w.~-])\/(Users|home)\/\w|[A-Z]:\\Users\\|-----BEGIN [A-Z ]*PRIVATE KEY/.test(read(f).replace(/^.*-----BEGIN \[.*$/m, '')))
    bad.push(`${f}: holds a personal folder path or a key`);
for (const p of JSON.parse(read('data/profs.json')))
  if (!/^https?:\/\//.test(p.source || '')) bad.push(`data/profs.json: ${p.name} has no source`);

console.log(bad.length ? bad.join('\n') : `All fine: ${all.length} files checked`);
process.exit(bad.length ? 1 : 0);
