// Works out the stored daylight again: node tools/bake.mjs
// Run it after changing a building you can walk into. It writes data/light.json and that file's size in js/core.js.
import fs from 'node:fs';
import { ROOT, serve, open } from './browser.mjs';

const site = await serve({ 'data/light.json': '{"n":0,"d":""}' });
let page;
try {
  page = await open(site.url);
  const text = await page.run(`const I=await import('/js/inside.js');for(let i=0;i<20;i++)campus.step(1/30);return I.bakeLight()`);
  const cells = JSON.parse(text).n;
  if (!(cells > 100000)) throw new Error(`Only ${cells} cells: not saved`);
  fs.writeFileSync(ROOT + '/data/light.json', text);
  const core = ROOT + '/js/core.js';
  fs.writeFileSync(core, fs.readFileSync(core, 'utf8').replace(/('data\/light\.json': ?)\d+/, `$1${Buffer.byteLength(text)}`));
  console.log(`Saved daylight for ${cells} spots`);
} finally {
  await page?.close();
  site.close();
}
