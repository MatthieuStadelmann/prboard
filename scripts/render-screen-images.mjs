import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const siteUrl = process.argv[2] ?? 'http://localhost:4321';
const screensUrl = new URL('app-screens/', siteUrl).href;
const repoRoot = new URL('../', import.meta.url);
const screensDir = 'site/public/screens/';
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9334;
const webpQuality = 90;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const profileDir = mkdtempSync(join(tmpdir(), 'screen-images-'));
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
  const eventHandlers = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method) {
      eventHandlers.get(message.method)?.(message.params);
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
  const nextEvent = (method) =>
    new Promise((resolve) =>
      eventHandlers.set(method, (params) => {
        eventHandlers.delete(method);
        resolve(params);
      }),
    );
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

  const open = async (url) => {
    const loaded = nextEvent('Page.loadEventFired');
    const { errorText } = await send('Page.navigate', { url });
    if (errorText) {
      throw new Error(`Could not open ${url} (${errorText}): is the site preview running?`);
    }
    await loaded;
    const fontsThatFailed = await evaluate(`document.fonts.ready.then(() =>
      [...document.fonts].filter((font) => font.status === 'error').map((font) => font.family))`);
    if (fontsThatFailed.length > 0) {
      throw new Error(
        `Fonts missing from site/public/fonts/: ${[...new Set(fontsThatFailed)].join(', ')}`,
      );
    }
  };

  const boundsOf = (selector, { marginX, marginY }) =>
    evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) throw new Error(${JSON.stringify(`Nothing matches ${selector}`)});
      const box = element.getBoundingClientRect();
      return { x: box.left - ${marginX}, y: box.top + scrollY - ${marginY},
               width: box.width + ${2 * marginX}, height: box.height + ${2 * marginY}, scale: 1 };
    })()`);

  const capture = async (path, clip, format) => {
    const { data } = await send('Page.captureScreenshot', {
      format,
      ...(format === 'webp' && { quality: webpQuality }),
      clip,
      captureBeyondViewport: true,
    });
    writeFileSync(new URL(path, repoRoot), Buffer.from(data, 'base64'));
    console.log(path);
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

  await open(screensUrl);
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const screenNames = await evaluate(
    `[...document.querySelectorAll('[data-screen]')].map((screen) => screen.dataset.screen)`,
  );
  if (screenNames.length === 0) throw new Error(`No screens on ${screensUrl}`);
  for (const name of screenNames) {
    const phone = await boundsOf(`[data-screen="${name}"] .app-phone`, { marginX: 0, marginY: 0 });
    await capture(`${screensDir}${name}.webp`, phone, 'webp');
  }
  await send('Emulation.setDefaultBackgroundColorOverride');

  // astro preview serves site/dist, built before these images: the hero gets the new ones.
  eventHandlers.set('Fetch.requestPaused', ({ requestId, request }) => {
    const path = `${screensDir}${new URL(request.url).pathname.split('/').pop()}`;
    if (!existsSync(new URL(path, repoRoot))) return send('Fetch.continueRequest', { requestId });
    return send('Fetch.fulfillRequest', {
      requestId,
      responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'image/webp' }],
      body: readFileSync(new URL(path, repoRoot)).toString('base64'),
    });
  });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/screens/*.webp' }] });
  await open(siteUrl);
  await evaluate(`new Promise((resolve) => {
    const page = document.documentElement;
    const resolveWhenShown = () => page.classList.contains('fonts-ready') && resolve();
    new MutationObserver(resolveWhenShown).observe(page, { attributeFilter: ['class'] });
    resolveWhenShown();
  })`);
  await evaluate(`document.querySelector('.hero img').decode().catch(() => {
    throw new Error(${JSON.stringify(`The hero image did not load on ${siteUrl}`)});
  })`);
  await capture(
    'docs/readme/hero.png',
    await boundsOf('.hero', { marginX: 48, marginY: 0 }),
    'png',
  );
} finally {
  socket?.close();
  chrome.kill();
  rmSync(profileDir, { recursive: true, force: true, maxRetries: 3 });
}
