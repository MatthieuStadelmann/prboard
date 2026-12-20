import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const siteUrl = process.argv[2] ?? 'http://localhost:4321';
const outputDir = new URL('../docs/readme/', import.meta.url);
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9334;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const profileDir = mkdtempSync(join(tmpdir(), 'readme-images-'));
const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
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

let socket;
try {
  socket = new WebSocket(await connect());
  await new Promise((resolve) => (socket.onopen = resolve));
  let lastId = 0;
  const pending = new Map();
  const eventWaiters = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method) {
      eventWaiters.get(message.method)?.(message.params);
      eventWaiters.delete(message.method);
      return;
    }
    const call = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) call?.reject(new Error(`${call.method}: ${message.error.message}`));
    else call?.resolve(message.result);
  };
  socket.onclose = () => {
    pending.forEach((call) =>
      call.reject(new Error(`${call.method}: Chrome closed the connection`)),
    );
    pending.clear();
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId;
      pending.set(id, { method, resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const nextEvent = (method) => new Promise((resolve) => eventWaiters.set(method, resolve));
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    }
    return result.value;
  };

  const boundsOf = (selector, { marginX, marginY }) =>
    evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error(${JSON.stringify(`Nothing matches ${selector} on ${siteUrl}`)});
      const box = element.getBoundingClientRect();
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

  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 860,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await send('Page.enable');
  const loaded = nextEvent('Page.loadEventFired');
  const { errorText } = await send('Page.navigate', { url: siteUrl });
  if (errorText) {
    throw new Error(`Could not open ${siteUrl} (${errorText}): is the site preview running?`);
  }
  await loaded;
  const fontsThatFailed = await evaluate(`document.fonts.ready.then(() =>
    [...document.fonts].filter((font) => font.status === 'error').map((font) => font.family))`);
  if (fontsThatFailed.length > 0) {
    throw new Error(
      `Fonts missing from site/public/fonts/: ${[...new Set(fontsThatFailed)].join(', ')}`,
    );
  }

  await capture('hero.png', await boundsOf('.hero', { marginX: 48, marginY: 0 }));

  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  await evaluate(`document.body.style.background = 'transparent';
    document.querySelectorAll('.feature-screen').forEach((panel) => (panel.style.background = 'transparent'))`);
  const phoneCount = await evaluate(`document.querySelectorAll('.features .app-phone').length`);
  if (phoneCount === 0) throw new Error(`No feature phones on ${siteUrl}`);
  for (let index = 0; index < phoneCount; index++) {
    const selector = `.features .feature:nth-child(${index + 1}) .app-phone`;
    const screen = await evaluate(
      `document.querySelector(${JSON.stringify(selector)}).closest('.feature').querySelector('h2').id.replace('feature-', '')`,
    );
    await capture(`${screen}.png`, await boundsOf(selector, { marginX: 48, marginY: 48 }));
  }
} finally {
  socket?.close();
  chrome.kill();
  rmSync(profileDir, { recursive: true, force: true, maxRetries: 3 });
}
