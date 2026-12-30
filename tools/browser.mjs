// Serves this folder and opens it in a headless Chrome or Chromium. Used by the tests and by tools/bake.mjs. No packages needed, Node 22 or newer.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// override: { 'data/light.json': '...' } answers with that text instead of the file
export function serve(override = {}) {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.resolve(ROOT, name);
    if (!file.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
    const type = { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' };
    if (name in override) return res.writeHead(200, type).end(override[name]);
    fs.readFile(file, (e, data) => (e ? res.writeHead(404).end() : res.writeHead(200, type).end(data)));
  });
  return new Promise((r) =>
    server.listen(0, '127.0.0.1', () => r({ url: `http://localhost:${server.address().port}/`, close: () => server.close() })),
  );
}

function chrome() {
  const found = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('No Chrome found. Set CHROME to the path of a Chrome or Chromium program.');
  return found;
}

// a test that is stopped halfway takes its browsers with it
const running = new Set();
for (const sig of ['SIGALRM', 'SIGTERM', 'SIGINT', 'SIGHUP']) process.once(sig, () => process.exit(1));
process.on('exit', () => running.forEach((p) => p.kill()));

export async function open(url, { width = 1280, height = 800, phone = false, cpu = 1, net = null, before = '' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iitb-test-'));
  const flags = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${dir}`,
    '--no-first-run',
    '--hide-scrollbars',
    '--mute-audio',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
  ];
  if (process.platform === 'darwin') flags.push('--use-angle=metal');
  const proc = spawn(chrome(), [...flags, 'about:blank'], { stdio: 'ignore' });
  running.add(proc);
  const gone = new Promise((r) => proc.once('exit', r));
  gone.then(() => running.delete(proc));
  const close = async () => {
    proc.kill();
    await Promise.race([gone, wait(4000)]);
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  };
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await wait(150);
      try {
        port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0];
      } catch {}
    }
    if (!port) throw new Error('Chrome did not start');
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    const pending = new Map();
    const errors = [];
    let id = 0;
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id) pending.get(m.id)?.(m);
      else if (m.method === 'Runtime.exceptionThrown')
        errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    const send = (method, params = {}) =>
      new Promise((r) => {
        pending.set(++id, r);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const run = async (code) => {
      const { result } = await send('Runtime.evaluate', {
        expression: `(async()=>{${code}\n})()`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (result?.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result?.result?.value;
    };
    await send('Runtime.enable');
    await send('Page.enable');
    if (net) await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    if (phone) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (cpu > 1) await send('Emulation.setCPUThrottlingRate', { rate: cpu }); // 4 is about a cheap phone
    if (net) await send('Network.emulateNetworkConditions', { offline: false, ...net });
    if (before) await send('Page.addScriptToEvaluateOnNewDocument', { source: before });
    await send('Page.navigate', { url });
    let ready = false;
    for (let i = 0; i < 150 && !ready; i++) {
      await wait(400);
      ready = await run('return !!window.campus').catch(() => false);
    }
    if (!ready) throw new Error('The map did not load within 60 seconds. ' + errors.join('\n'));
    const shot = async (file) =>
      fs.writeFileSync(file, Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64'));
    return { run, shot, send, errors, close };
  } catch (e) {
    await close();
    throw e;
  }
}
