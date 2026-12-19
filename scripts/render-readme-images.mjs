import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const siteUrl = process.argv[2] ?? 'http://localhost:4321';
const outputDir = new URL('../docs/readme/', import.meta.url);
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9334;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'readme-images-'))}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const connect = async () => {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      return targets.find((target) => target.type === 'page').webSocketDebuggerUrl;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('Chrome did not start');
};

const socket = new WebSocket(await connect());
await new Promise((resolve) => (socket.onopen = resolve));
let lastId = 0;
const pending = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  pending.get(message.id)?.(message.result);
  pending.delete(message.id);
};
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++lastId;
    pending.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) =>
  (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;

const boundsOf = (selector, { marginX, marginY }) =>
  evaluate(`(() => {
    const box = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return { x: box.left - ${marginX}, y: box.top + scrollY - ${marginY},
             width: box.width + ${2 * marginX}, height: box.height + ${2 * marginY}, scale: 1 };
  })()`);

const capture = async (fileName, clip) => {
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    clip,
    captureBeyondViewport: true,
  });
  writeFileSync(new URL(fileName, outputDir), Buffer.from(data, 'base64'));
  console.log(`docs/readme/${fileName}`);
};

try {
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 860,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send('Page.navigate', { url: siteUrl });
  await sleep(2500);

  await capture('hero.png', await boundsOf('.hero', { marginX: 48, marginY: 0 }));

  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await evaluate(`document.body.style.background = 'transparent';
    document.querySelectorAll('.feature-screen').forEach((panel) => (panel.style.background = 'transparent'))`);
  const phoneCount = await evaluate(`document.querySelectorAll('.features .app-phone').length`);
  for (let index = 0; index < phoneCount; index++) {
    const selector = `.features .feature:nth-child(${index + 1}) .app-phone`;
    const screen = await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).closest('.feature').querySelector('h2').id.replace('feature-', '')`,
    );
    await capture(`${screen}.png`, await boundsOf(selector, { marginX: 48, marginY: 48 }));
  }
} finally {
  socket.close();
  chrome.kill();
}
