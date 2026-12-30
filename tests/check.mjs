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
// index.html asks for every module and data file early: the list has to match
{
  const seen = new Set(),
    go = (f) => {
      if (seen.has(f)) return;
      seen.add(f);
      for (const [, m] of read(f).matchAll(/(?:from|import)\s*\(?'(\.[^']+)'/g)) go(path.posix.join(path.posix.dirname(f), m));
    };
  go('js/main.js');
  for (const [, f] of (list?.[1] || '').matchAll(/'([^']+)': ?\d+/g)) seen.add(f);
  const early = new Set(
    [...read('index.html').matchAll(/<link rel="(?:modulepreload|preload)"[^>]*? href="((?:js|data|tex)\/[^"]+)"/g)].map((m) => m[1]),
  );
  for (const f of seen) if (!early.has(f)) bad.push(`index.html does not ask for ${f} early: add a line to the list in its head`);
  for (const f of early) if (!seen.has(f)) bad.push(`index.html asks for ${f}, which nothing uses`);
}
for (const f of all.filter((f) => /\.(m?js|json|html|md|py|yml|txt)$/.test(f)))
  if (/(?<![\w.~-])\/(Users|home)\/\w|[A-Z]:\\Users\\|-----BEGIN [A-Z ]*PRIVATE KEY/.test(read(f).replace(/^.*-----BEGIN \[.*$/m, '')))
    bad.push(`${f}: holds a personal folder path or a key`);
for (const p of JSON.parse(read('data/profs.json')))
  if (!/^https?:\/\//.test(p.source || '')) bad.push(`data/profs.json: ${p.name} has no source`);
{
  const { people, updates } = JSON.parse(read('data/timeline.json')),
    names = new Set(people.map((p) => p.github));
  for (const p of people) if (!p.name || !p.made?.length) bad.push('data/timeline.json: a person needs a name and what they made');
  updates.forEach((u, i) => {
    const w = `data/timeline.json, "${u.title}"`;
    if (!u.title || !/^\d{4}-\d\d-\d\d$/.test(u.date) || isNaN(new Date(u.date)))
      bad.push(`${w}: needs a title and a date like 2026-12-30`);
    if (i && u.date > updates[i - 1].date) bad.push(`${w}: the newest goes on top`);
    if (!u.by?.length || !u.changes?.length) return bad.push(`${w}: needs by and changes`);
    for (const n of [...u.by, ...u.changes.flatMap((c) => c.by || [])])
      if (!names.has(n)) bad.push(`${w}: ${n} is not in the list of people`);
  });
}

console.log(bad.length ? bad.join('\n') : `All fine: ${all.length} files checked`);
process.exit(bad.length ? 1 : 0);
