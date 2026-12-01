// takeitapart.app as it's published, end to end: the site from site/ and Bento in the browser at /try (dist-web/),
// served together the way .github/workflows/pages.yml puts them, then opened in Chromium on a computer and WebKit on
// an iPhone. It checks the site loads, /try opens on Learn, every tab opens without an error, and a Python lesson
// runs in the page (Pyodide must load from /try/pyodide/, not the site's root). The visit counter is blocked, so
// nothing is counted. GitHub and the AI are played by this script.
//
//   npm run build:web && node scripts/smoke-web.mjs
// WebKit comes from Playwright (npx playwright-core install webkit chromium); WK=/path/to/pw_run.sh picks another build.
import { chromium, devices, webkit } from 'playwright-core';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB_BUILD = path.join(root, 'dist-web');
const SITE = path.join(root, 'site');
if (!fs.existsSync(path.join(WEB_BUILD, 'index.html'))) {
  console.error('No web build: run `npm run build:web` first.');
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};

// a request the published site would answer with 404
const missing = [];
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const inTry = urlPath === '/try' || urlPath.startsWith('/try/');
  let file = inTry ? path.join(WEB_BUILD, urlPath.slice('/try'.length)) : path.join(SITE, urlPath);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(inTry ? WEB_BUILD : SITE) || !fs.existsSync(file)) {
    missing.push(urlPath);
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

let failures = 0;
async function step(name, run) {
  try {
    const detail = await run();
    console.log(`✓ ${name}${detail ? ` (${detail})` : ''}`);
  } catch (err) {
    failures++;
    console.log(`✗ ${name}: ${String(err.message || err).split('\n')[0]}`);
  }
}

const webkitBuild =
  process.env.WK ||
  ['webkit-2388', 'webkit-2370', 'webkit-2336']
    .map((dir) => path.join(os.homedir(), 'Library/Caches/ms-playwright', dir, 'pw_run.sh'))
    .find((file) => fs.existsSync(file));

const browsers = [
  {
    label: 'a computer (Chromium)',
    type: chromium,
    device: { viewport: { width: 1400, height: 900 } },
  },
  {
    label: 'an iPhone (WebKit)',
    type: webkit,
    device: devices['iPhone 15 Pro'],
    launch: webkitBuild ? { executablePath: webkitBuild } : {},
  },
];

for (const { label, type, device, launch = {} } of browsers) {
  console.log(`\n${label}`);
  const browser = await type.launch(launch);
  const context = await browser.newContext(device);
  // nothing is counted, and the real clipboard is never touched
  await context.route(/supabase\.co/, (route) => route.abort());
  await context.addInitScript(() => {
    try {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => {}, readText: async () => '' },
        configurable: true,
      });
    } catch {}
  });
  // GitHub and the AI are played by this script: nothing is fetched from them, and no AI is asked
  const json = (body, status = 200) => ({
    status,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
    body: JSON.stringify(body),
  });
  const FILES = {
    'package.json': '{"name":"tiny","dependencies":{"react":"18"}}',
    'src/index.js': "import { add } from './add.js';\nimport React from 'react';\nadd(1, 2);",
    'src/add.js': 'export const add = (a, b) => a + b;',
  };
  const asked = [];
  let limited = false; // GitHub's hourly limit reached
  await context.route('https://api.github.com/**', (route) => {
    const url = route.request().url();
    if (limited) return route.fulfill(json({ message: 'rate limit' }, 403));
    if (/\/git\/trees\//.test(url))
      return route.fulfill(
        json({
          tree: Object.entries(FILES).map(([p, x]) => ({ path: p, type: 'blob', size: x.length })),
        }),
      );
    if (/\/repos\//.test(url))
      return route.fulfill(
        json({ full_name: 'me/tiny', description: 'A tiny app', stargazers_count: 3, owner: {} }),
      );
    return route.fulfill(json({ items: [] }));
  });
  await context.route('https://data.jsdelivr.com/**', (route) =>
    route.fulfill(
      json({ files: Object.entries(FILES).map(([p, x]) => ({ name: `/${p}`, size: x.length })) }),
    ),
  );
  await context.route('https://raw.githubusercontent.com/**', (route) => {
    const file = new URL(route.request().url()).pathname.split('/HEAD/')[1];
    return FILES[file]
      ? route.fulfill({ ...json(null), contentType: 'text/plain', body: FILES[file] })
      : route.fulfill({ ...json(null), status: 404, body: '' });
  });
  await context.route('https://avatars.githubusercontent.com/**', (route) => route.abort());
  await context.route('https://openrouter.ai/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill(json({}));
    if (url.pathname === '/auth') {
      asked.push({ auth: url.searchParams });
      const back = new URL(url.searchParams.get('callback_url'));
      back.search = new URLSearchParams({ code: 'c0de', state: url.searchParams.get('state') });
      // (a page, not a redirect: WebKit doesn't follow a faked one)
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<script>location.replace(${JSON.stringify(String(back))})</script>`,
      });
    }
    asked.push({ path: url.pathname, body: req.postDataJSON(), key: req.headers().authorization });
    if (url.pathname === '/api/v1/auth/keys') return route.fulfill(json({ key: 'test-key' }));
    const blocks = [
      { t: 'title', title: 'Made by the test', kicker: '', lang: 'javascript', concepts: [] },
      { t: 'p', md: 'It works.' },
      { t: 'code', file: 'a.js', code: 'show([1, 2])' },
      { t: 'pseudo', lines: ['show two bars'] },
    ];
    const text = blocks.map((b) => JSON.stringify(b)).join('\n');
    const sse = text
      .match(/[\s\S]{1,40}/g)
      .map((content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`)
      .join('');
    return route.fulfill({
      ...json(null),
      contentType: 'text/event-stream',
      body: `: OPENROUTER PROCESSING\n\n${sse}data: [DONE]\n\n`,
    });
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  missing.length = 0;

  await step('the site loads', async () => {
    await page.goto(`${base}/`);
    const title = await page.title();
    if (!/Bento/.test(title)) throw new Error(`title is “${title}”`);
    return title;
  });

  await step('/try opens on Learn', async () => {
    await page.goto(`${base}/try/`);
    await page.locator('.wst-card').first().waitFor({ timeout: 30000 });
  });

  const press = (sel) =>
    page
      .locator(sel)
      .first()
      .evaluate((el) => el.click());
  const enter = async (text) => {
    await page.locator('.wst-box input').fill(text);
    await page.locator('.wst-box').evaluate((form) => form.requestSubmit());
  };
  const next = async (say) => {
    await press('.demo-btn');
    await page.getByText(say).waitFor({ timeout: 8000 });
    await page.waitForTimeout(900);
    // nothing (a sheet, a drawer) may cover the bar, or there's no way on
    const onTop = await page
      .locator('.demo-btn')
      .first()
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
    if (!onTop) throw new Error(`“${say}”: something covers Next`);
  };
  const noSheet = async () => {
    if (await page.locator('.web-sheet').count()) throw new Error('a sheet got in the way');
  };
  await step('the showcase: a question becomes a lesson that runs, and changes', async () => {
    await press('.wst-card');
    await page.locator('.demo-bar').waitFor();
    await page.locator('.demo-btn.go').waitFor({ timeout: 15000 });
    await next('Its code is real');
    await page.locator('.desk-stage .cgrid').waitFor({ timeout: 10000 });
    await next('Every line, in plain words');
    await next('One street closes');
    await page.waitForTimeout(3000);
    await noSheet();
    await next('That’s a lesson');
  });

  await step('the showcase: an app, a part of it, its code', async () => {
    await next('Bento draws the whole app');
    await page.locator('.demo-btn.go').waitFor({ timeout: 8000 });
    await next('Press any part');
    await page.waitForTimeout(1500);
    await next('real code');
    await page.locator('.drawer[aria-label="File"]').waitFor({ timeout: 8000 });
    await next('That’s Bento');
    await press('.demo-btn');
    await page.locator('.wst-card').first().waitFor();
    await noSheet();
  });

  await step('editing code never brings up the sheet', async () => {
    await page.evaluate(() =>
      window.__openLesson({
        id: 'web-edit',
        q: 'edit me',
        mode: 'explain',
        lang: 'javascript',
        level: 'student',
        status: 'done',
        title: 'Edit me',
        kicker: '',
        concepts: [],
        story: [{ t: 'p', md: '.' }],
        code: 'show([1, 2])',
        file: 'a.js',
        pseudo: ['show two bars'],
        notes: [],
        steps: [],
        chat: [],
        createdAt: Date.now(),
        builtin: true,
      }),
    );
    await page.locator('.cm-content').first().waitFor({ state: 'attached' });
    await page.evaluate(() => {
      const el = document.querySelector('.cm-content');
      /** @type {any} */ (el).cmTile?.view?.dispatch?.({
        changes: { from: 0, insert: 'show([3])\n' },
      });
      /** @type {any} */ (el).cmView?.view?.dispatch?.({
        changes: { from: 0, insert: 'show([3])\n' },
      });
    });
    const text = await page
      .locator('.cm-content')
      .first()
      .evaluate((el) => el.textContent);
    if (!text.includes('show([3])')) throw new Error('the edit didn’t happen');
    await page.waitForTimeout(4500);
    await noSheet();
    await page.goto(`${base}/try/`);
    await page.locator('.wst-card').first().waitFor();
  });

  await step('any public repo is taken apart, with no AI', async () => {
    await enter('https://github.com/me/tiny');
    await page.locator('.plain-card').waitFor({ timeout: 15000 });
    const text = await page.locator('.atlas').innerText();
    if (!/A tiny app/.test(text) || !/React/.test(text)) throw new Error('its facts are missing');
  });

  await step('opened again, it comes from this browser', async () => {
    limited = true;
    await page.goto(`${base}/try/?repo=me/tiny`);
    await page.locator('.plain-card').waitFor({ timeout: 15000 });
    if (/repo=/.test(page.url())) throw new Error('the link is still in the address bar');
  });

  await step('GitHub’s hourly limit: the mirror answers instead', async () => {
    await page.goto(`${base}/try/?repo=you/other`);
    await page.locator('.plain-card').waitFor({ timeout: 15000 });
    limited = false;
  });

  await step(
    'a question with no AI offers one, signs in, and comes back to the question',
    async () => {
      await page.goto(`${base}/try/`);
      await page.locator('.wst-card').first().waitFor();
      await enter('zyxwv qponm lkjih');
      await page.locator('.web-sheet').waitFor();
      await press('.wst-opt.main');
      await page.locator('#content').getByText('It works.').first().waitFor({ timeout: 20000 });
      const { auth } = asked.find((x) => x.auth);
      if (auth.get('code_challenge_method') !== 'S256') throw new Error('no PKCE');
      const swap = asked.find((x) => x.path === '/api/v1/auth/keys');
      if (!swap.body.code_verifier || /code=/.test(page.url())) throw new Error('code left behind');
      const chat = asked.find((x) => x.path === '/api/v1/chat/completions');
      if (chat.key !== 'Bearer test-key') throw new Error('the key wasn’t used');
      if (!chat.body.models.every((m) => /:free$|\/free$/.test(m))) throw new Error('not free');
    },
  );

  await step('a sign-in this tab didn’t start is ignored', async () => {
    await page.evaluate(() => localStorage.removeItem('bento.web.ai'));
    await page.goto(`${base}/try/?code=stolen&state=x`);
    await page.waitForTimeout(1200);
    if (await page.evaluate(() => localStorage.getItem('bento.web.ai')))
      throw new Error('signed in');
  });

  await step('/try opens again', async () => {
    await page.goto(`${base}/try/`);
    await page.locator('.wst-card').first().waitFor();
  });

  await step('every tab opens without an error', async () => {
    const tabs = ['Explore', 'Practice', 'Path', 'You', 'Learn'];
    for (const tab of tabs) {
      await page
        .getByRole('button', { name: tab, exact: true })
        .first()
        .evaluate((el) => el.click());
      await page.waitForTimeout(400);
    }
    if (errors.length) throw new Error(errors[0]);
    return tabs.join(' · ');
  });

  await step('a Python lesson runs in the page', async () => {
    await page.evaluate(() =>
      window.__openLesson({
        id: 'web-python',
        q: 'web python',
        mode: 'explain',
        lang: 'python',
        level: 'student',
        status: 'done',
        title: 'Python on the web',
        kicker: '',
        concepts: [],
        story: [{ t: 'p', md: '.' }],
        code: 'print(sum(range(10)) * 1001)',
        file: 'a.py',
        pseudo: [],
        notes: [],
        steps: [],
        chat: [],
        createdAt: Date.now(),
        builtin: true,
      }),
    );
    // the lesson runs itself as soon as Python is ready; its output is 45045
    await page.getByText('45045').first().waitFor({ state: 'attached', timeout: 90000 });
  });

  await step('nothing it asked for was missing', async () => {
    const real = missing.filter((p) => !/favicon/.test(p));
    if (real.length) throw new Error(`404: ${[...new Set(real)].join(', ')}`);
  });

  await step('no page errors', async () => {
    if (errors.length) throw new Error(errors.join(' | '));
  });
  await browser.close();
}

server.close();
console.log(failures ? `\n${failures} failed` : '\nThe site and /try work.');
process.exit(failures ? 1 : 0);
