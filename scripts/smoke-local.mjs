// A model you run yourself, end to end in the real app: a pretend model server on this computer stands in for Ollama
// or LM Studio. A new person sets it up on the welcome screen (address → its models → use this one), asks a question
// and watches the lesson arrive from it; then AI is switched off and the server hears nothing more.
// No real AI is asked and no command-line AI is started, so it costs nothing and runs anywhere (CI included).
//
//   npx vite build && node scripts/smoke-local.mjs [--shots <folder>] [--dark]
//   node scripts/smoke-local.mjs --packaged                      the app electron-builder made
import { _electron as electron } from 'playwright-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const P = require('../electron/providers.cjs');
const packaged = process.argv.includes('--packaged');
function packagedApp() {
  const rel = process.env.BENTO_RELEASE_DIR || path.join(root, 'release');
  const dirs = fs.existsSync(rel) ? fs.readdirSync(rel) : [];
  if (process.platform === 'darwin') {
    const d = dirs.find(
      (x) => x.startsWith('mac') && fs.existsSync(path.join(rel, x, 'Bento.app')),
    );
    return d && path.join(rel, d, 'Bento.app', 'Contents', 'MacOS', 'Bento');
  }
  if (process.platform === 'win32') {
    const d = dirs.find((x) => x.startsWith('win') && x.endsWith('unpacked'));
    return d && path.join(rel, d, 'Bento.exe');
  }
  const d = dirs.find((x) => x.startsWith('linux') && x.endsWith('unpacked'));
  return d && ['bento', 'Bento'].map((n) => path.join(rel, d, n)).find((f) => fs.existsSync(f));
}
const exe = packaged ? packagedApp() : require('electron');
if (!exe || !fs.existsSync(exe)) {
  console.error('✗ can’t find the app');
  process.exit(1);
}

const shotsAt = process.argv.indexOf('--shots');
const shots = shotsAt > 0 ? path.resolve(process.argv[shotsAt + 1]) : null;
if (shots) fs.mkdirSync(shots, { recursive: true });

// what the pretend AI would answer (the same canned lesson the other tests use), as plain text
P._resetCodexFeatures([
  'shell_tool',
  'unified_exec',
  'apps',
  'plugins',
  'browser_use',
  'computer_use',
  'view_image',
  'image_generation',
]); // the features the pretend Codex knows
const answerTo = (system, prompt) =>
  new Promise((resolve) => {
    const built = P.ADAPTERS.codex.build({ name: 'default', system, prompt });
    const child = spawn(
      process.execPath,
      [path.join(root, 'test/fixtures/fake-ai.mjs'), '--as', 'codex', ...built.args],
      { env: { ...process.env, FAKE_AI_THINK_MS: '1', FAKE_AI_STEP_MS: '1' } },
    );
    let out = '',
      full = '';
    const sink = {
      text: (t) => (full += t),
      think: () => {},
      tokens: () => {},
      error: () => {},
      full: () => full,
    };
    child.stdout.on('data', (d) => (out += d));
    child.on('close', () => {
      for (const line of out.split('\n')) {
        try {
          P.ADAPTERS.codex.parse(JSON.parse(line), sink);
        } catch {}
      }
      resolve(full);
    });
    child.stdin.end(built.stdin);
  });

const heard = []; // every request the pretend server got
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', async () => {
    heard.push(`${req.method} ${req.url}`);
    if (req.url === '/v1/models') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ data: [{ id: 'pretend:7b' }, { id: 'pretend/tiny-mlx' }] }));
    }
    if (req.url === '/v1/chat/completions') {
      const asked = JSON.parse(body);
      const text = await answerTo(asked.messages[0].content, asked.messages[1].content);
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const say = (content) =>
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`);
      say('<think>The learner asked about');
      say(' hash maps.</think>\n\n');
      for (let i = 0; i < text.length; i += 80) {
        say(text.slice(i, i + 80));
        await new Promise((r) => setTimeout(r, 15));
      }
      res.write('data: [DONE]\n\n');
      return res.end();
    }
    res.writeHead(404);
    return res.end('no');
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/v1`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bento-local-'));
const env = {
  ...process.env,
  BENTO_HIDDEN: '1',
  BENTO_USERDATA: profile,
  BENTO_PRETEND_MISSING: [...P.IDS, 'gh'].join(','),
  BENTO_NO_GH: '1',
};
delete env.ELECTRON_RUN_AS_NODE;
delete env.BENTO_DEV;
delete env.BENTO_FAKE_AI;
const app = await electron.launch({
  executablePath: exe,
  args: packaged ? [] : [root],
  env,
  timeout: 90000,
});
const p = await app.firstWindow();
if (process.argv.includes('--dark')) await p.emulateMedia({ colorScheme: 'dark' });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
let fail = 0;
const step = async (label, fn) => {
  const t0 = Date.now();
  try {
    const note = await fn();
    console.log(
      `✓ ${label}${note ? ` · ${note}` : ''} (${((Date.now() - t0) / 1000).toFixed(1)}s)`,
    );
  } catch (e) {
    fail++;
    console.log(`✗ ${label}: ${String(e.message).split('\n')[0]}`);
  }
};
const shot = async (name) => {
  if (shots) await p.screenshot({ path: path.join(shots, `${name}.png`) });
};
const row = p.locator('.conn', { has: p.locator('b', { hasText: /^Local model$/ }) });

await step('the welcome lists a local model beside the other AIs', async () => {
  await p.waitForSelector('.onb', { timeout: 60000 });
  await p.getByRole('button', { name: 'Get started' }).click();
  await row.waitFor({ timeout: 30000 }).catch(async (e) => {
    await shot('0-stuck');
    console.log((await p.locator('body').innerText()).slice(0, 600));
    throw e;
  });
  await row.getByRole('button', { name: 'Set up' }).waitFor({ timeout: 30000 });
  await shot('1-welcome');
});
await step('a wrong address is said plainly', async () => {
  await row.getByRole('button', { name: 'Set up' }).click();
  await row.locator('input').first().fill('http://127.0.0.1:9/v1');
  await row.getByRole('button', { name: 'Find its models' }).click();
  await row.locator('[role=alert]:has-text("Couldn’t reach your model server")').waitFor({
    timeout: 15000,
  });
  return (await row.locator('[role=alert]').innerText()).slice(0, 60);
});
await step('the right address lists the server’s models', async () => {
  await row.locator('input').first().fill(base.replace('http://', '').replace('/v1', ''));
  await row.getByRole('button', { name: 'Find its models' }).click();
  await row.locator('select').waitFor({ timeout: 15000 });
  const options = await row.locator('select option').allInnerTexts();
  if (options.join() !== 'pretend:7b,pretend/tiny-mlx') throw new Error(options.join());
  await row.locator('select').selectOption('pretend/tiny-mlx');
  await shot('2-form');
  return options.join(', ');
});
await step('using it makes the row ready, and the app counts it as an AI', async () => {
  await row.getByRole('button', { name: 'Use this model' }).click();
  await row.locator('.conn-what:has-text("Ready")').waitFor({ timeout: 30000 });
  const found = await p.evaluate(() => window.bento.providers());
  if (!found.local || found.claude || found.codex) throw new Error(JSON.stringify(found));
  const saved = JSON.parse(fs.readFileSync(path.join(profile, 'local-ai.json'), 'utf8'));
  if (saved.base !== base || saved.model !== 'pretend/tiny-mlx' || saved.key || saved.keyEnc)
    throw new Error(JSON.stringify(saved));
  await shot('3-ready');
  return await row.locator('.conn-what').innerText();
});
await step('the rest of the welcome goes through to Home', async () => {
  await p.locator('.onb-go', { hasText: 'Continue' }).click();
  await p.locator('.onb-go', { hasText: 'Continue' }).click();
  await shot('3b-last-step');
  await p.locator('.onb-ask').click();
  await p.waitForSelector('.cx textarea', { timeout: 30000 });
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem('bento.settings') || '{}'));
  if (s.model !== 'local:default') throw new Error(`model ${s.model}`);
  return s.model;
});
await step('a question is answered by the local model, and its thinking stays out', async () => {
  await p.click('.cx textarea');
  await p.keyboard.type('How does a hash map find things so fast?');
  await p.keyboard.press('Enter');
  await p
    .waitForSelector('.story-head h1:not(.sr-only):has-text("hash map")', { timeout: 20000 })
    .catch(async (e) => {
      await shot('4-stuck');
      console.log('heard:', heard.join(' | '));
      console.log((await p.locator('main, body').first().innerText()).slice(0, 500));
      throw e;
    });
  await p.waitForSelector('.cm-content:has-text("hook_for")', { timeout: 30000 });
  await p.waitForFunction(
    () => /red coat/.test(document.querySelector('.stage-body')?.innerText || ''),
    null,
    { timeout: 60000 },
  );
  if (/The learner asked about/.test(await p.locator('body').innerText()))
    throw new Error('the thinking is on screen');
  if (!heard.includes('POST /v1/chat/completions')) throw new Error(heard.join(' | '));
  await shot('4-lesson');
});
await step('the request is counted as the local model’s', async () => {
  const u = await p.evaluate(() => window.bento.usage());
  if (!u.by?.local?.lessons) throw new Error(JSON.stringify(u.by));
  return `${u.by.local.lessons} lesson`;
});
await step('with AI switched off, the server hears nothing', async () => {
  await p.evaluate(() => window.bento.setPrefs({ voice: 'English', fallback: false, noAI: true }));
  const found = await p.evaluate(() => window.bento.providers());
  if (found.local) throw new Error('still counted');
  const before = heard.length;
  const said = await p.evaluate(() =>
    window.bento.quick('local:default', 'Reply JSON: {}').then(
      () => 'answered',
      (e) => e.message,
    ),
  );
  if (heard.length !== before) throw new Error(`the server was asked: ${heard.slice(before)}`);
  if (!/isn’t set up/.test(said)) throw new Error(said);
});
await step('no page errors', async () => {
  if (errors.length) throw new Error(errors.join(' | '));
});

await app.close().catch(() => {});
await new Promise((r) => server.close(r));
fs.rmSync(profile, { recursive: true, force: true });
console.log(fail ? `\n${fail} failed.` : '\nA local model teaches.');
process.exit(fail ? 1 : 0);
