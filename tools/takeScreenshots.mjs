// Takes the entry's screenshots: serves game/ locally, opens each `?shot=<name>` scene
// in headless Chrome at 1280x800, waits until the game says the frame is held, and
// saves what the browser rendered as a JPEG under screenshots/. Node 22+, no packages.
//
//   node tools/takeScreenshots.mjs            (set CHROME to the browser's path if it is not found)

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const SERVER_PORT = 8141;
const DEBUG_PORT = 9341;

function findChrome() {
  const candidates = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('Chrome not found: set CHROME to its path');
  return found;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForPageTarget() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
      const page = targets.find((target) => target.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // the browser is still starting
    }
    await sleep(150);
  }
  throw new Error('headless Chrome did not start');
}

// A minimal DevTools-protocol client over Node's built-in WebSocket.
function connect(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    const waiting = new Map();
    let nextId = 1;
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id && waiting.has(message.id)) {
        waiting.get(message.id)(message.result ?? {});
        waiting.delete(message.id);
      }
    });
    socket.addEventListener('error', reject);
    socket.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId;
          nextId += 1;
          socket.send(JSON.stringify({ id, method, params }));
          return new Promise((done) => waiting.set(id, done));
        },
        close: () => socket.close(),
      });
    });
  });
}

async function takeShot(browser, shot) {
  await browser.send('Page.navigate', { url: `http://127.0.0.1:${SERVER_PORT}/${shot.query}` });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const ready = await browser.send('Runtime.evaluate', { expression: 'document.documentElement.dataset.shotReady || ""' });
    if (ready.result && ready.result.value) break;
    await sleep(100);
  }
  await sleep(250);
  const image = await browser.send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: shot.quality ?? 86,
    clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 },
  });
  const bytes = Buffer.from(image.data, 'base64');
  writeFileSync(join(root, 'screenshots', shot.name), bytes);
  console.log(`${shot.name}  ${(bytes.length / 1024).toFixed(0)} KiB`);
}

const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(SERVER_PORT)], { stdio: 'ignore' });
const chrome = spawn(findChrome(), [
  '--headless=new',
  `--remote-debugging-port=${DEBUG_PORT}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'unpinned-shots-'))}`,
  '--window-size=1280,800',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  'about:blank',
], { stdio: 'ignore' });

try {
  mkdirSync(join(root, 'screenshots'), { recursive: true });
  const browser = await connect(await waitForPageTarget());
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  for (const shot of shots) await takeShot(browser, shot);
  browser.close();
} finally {
  chrome.kill();
  server.kill();
}
