// A model you run yourself, or any server that speaks the OpenAI chat protocol (Ollama, LM Studio, oMLX,
// mlx_lm.server, llama.cpp, vLLM…). Unlike the other AIs there is no command-line tool to start: Bento sends the
// request to the address you gave and reads the reply as it streams. The model only ever writes text: no tools are
// offered to it, so none can be called. Nothing here needs Electron, so tests drive it against a pretend server.
'use strict';

const clip = (s, n) => (String(s).length > n ? `${String(s).slice(0, n)}…` : String(s));

// "localhost:11434", "http://localhost:1234/v1/", "http://box:8000/v1/chat/completions" → "http://…/v1"
// Throws a sentence for people when it isn't an address Bento can use.
function cleanBase(input) {
  let text = String(input || '').trim();
  if (!text)
    throw new Error('Type the address of your model server, like http://localhost:11434/v1');
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = `http://${text}`;
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error('That doesn’t look like an address. Try http://localhost:11434/v1');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:')
    throw new Error('The address has to start with http:// or https://');
  if (url.username || url.password)
    throw new Error('Put the key in the key box, not in the address.');
  let p = url.pathname.replace(/\/+$/, '').replace(/\/(chat\/completions|completions|models)$/, '');
  if (!p) p = '/v1'; // just a host and port: every server Bento knows serves the protocol under /v1
  return `${url.protocol}//${url.host}${p}`;
}
const hostOf = (base) => {
  try {
    return new URL(base).host;
  } catch {
    return String(base);
  }
};

const headersFor = (key) => ({
  accept: 'application/json, text/event-stream',
  ...(key ? { authorization: `Bearer ${key}` } : {}),
});

// what a failed request means, as a sentence someone can act on
function explain(base, model, status, body) {
  let said = '';
  try {
    const j = JSON.parse(body);
    said = j?.error?.message || (typeof j?.error === 'string' ? j.error : '') || j?.message || '';
  } catch {
    said = /<html/i.test(body) ? '' : body;
  }
  said = clip(String(said).trim(), 200);
  if (status === 401 || status === 403)
    return `Your model server at ${hostOf(base)} refused the key. Check it in Settings → Connections.`;
  if (status === 404 && (!said || /model/i.test(said)))
    return `Your model server at ${hostOf(base)} has no model called “${model}”. Pick another in Settings → Connections.`;
  if (status === 404)
    return `Nothing answers at ${base}. Most servers want an address ending in /v1.`;
  return `Your model server at ${hostOf(base)} answered with an error (${status})${said ? `: ${said}` : '.'}`;
}
const unreachable = (base) =>
  `Couldn’t reach your model server at ${hostOf(base)}. Start it (or check the address in Settings → Connections), then try again.`;

/**
 * The models a server offers, by name.
 * @param {string} base @param {string} [key] @param {{ timeout?: number, fetch?: typeof fetch }} [o]
 * @returns {Promise<string[]>}
 */
async function listModels(base, key, o = {}) {
  const doFetch = o.fetch || fetch;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), o.timeout || 6000);
  let res;
  try {
    res = await doFetch(`${base}/models`, { headers: headersFor(key), signal: stop.signal });
  } catch {
    throw new Error(unreachable(base));
  } finally {
    clearTimeout(timer);
  }
  const body = await res.text().catch(() => '');
  if (!res.ok) throw new Error(explain(base, '', res.status, body));
  try {
    const j = JSON.parse(body);
    const list = Array.isArray(j?.data) ? j.data : Array.isArray(j?.models) ? j.models : [];
    return list
      .map((m) => (typeof m === 'string' ? m : m?.id || m?.name || m?.model))
      .filter((x) => typeof x === 'string' && x && x.length <= 200)
      .slice(0, 300);
  } catch {
    throw new Error(
      `Nothing that lists models answers at ${base}. Most servers want an address ending in /v1.`,
    );
  }
}

// Some local models write their thinking inline, between <think> and </think>, before the answer. That part goes to
// the "thinking" line, never into the lesson. Text arrives in pieces, so a tag can be cut in half: the tail that
// could still become a tag is held back until the next piece.
function thinkSplitter(onText, onThink) {
  const OPEN = '<think>',
    CLOSE = '</think>';
  let state = 'start', // 'start' (nothing but spaces so far) → 'think' → 'text'
    held = '';
  return {
    push(piece) {
      let s = held + piece;
      held = '';
      if (state === 'start') {
        const t = s.trimStart();
        if (!t || (t.length < OPEN.length && OPEN.startsWith(t))) {
          held = s; // still could be the start of <think>
          return;
        }
        if (!t.startsWith(OPEN)) {
          state = 'text';
          onText(s);
          return;
        }
        state = 'think';
        s = t.slice(OPEN.length);
      }
      if (state === 'think') {
        const i = s.indexOf(CLOSE);
        if (i < 0) {
          // hold back a tail that could be the first letters of </think>
          let keep = 0;
          for (let n = Math.min(CLOSE.length - 1, s.length); n > 0; n--)
            if (CLOSE.startsWith(s.slice(-n))) {
              keep = n;
              break;
            }
          if (s.length > keep) onThink(s.slice(0, s.length - keep));
          held = s.slice(s.length - keep);
          return;
        }
        if (i > 0) onThink(s.slice(0, i));
        state = 'text';
        s = s.slice(i + CLOSE.length).replace(/^\s+/, '');
        if (!s) return;
      }
      onText(s);
    },
    end() {
      if (held && state === 'start') onText(held);
      held = '';
    },
  };
}

/**
 * Ask the model and stream its reply. Resolves with { text, tokens } or rejects with a sentence for people.
 * @param {{ base: string, key?: string, model: string, system: string, prompt: string, signal?: AbortSignal,
 *   onText?: (t: string) => void, onThink?: (t: string) => void, quietMs?: number, fetch?: typeof fetch }} o
 */
async function streamChat(o) {
  const doFetch = o.fetch || fetch;
  const quietMs = o.quietMs || 360000; // a big model can take minutes to load before its first word
  const stop = new AbortController();
  let stalled = false,
    timer = null;
  const alive = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stalled = true;
      stop.abort();
    }, quietMs);
  };
  const onOuter = () => stop.abort();
  if (o.signal?.aborted) throw new Error('Stopped.');
  o.signal?.addEventListener('abort', onOuter, { once: true });
  let text = '',
    tokens = null;
  const split = thinkSplitter(
    (t) => {
      text += t;
      o.onText?.(t);
    },
    (t) => o.onThink?.(t),
  );
  const take = (j) => {
    if (j?.error) throw new Error(explain(o.base, o.model, 500, JSON.stringify(j)));
    if (j?.usage && (j.usage.prompt_tokens != null || j.usage.completion_tokens != null))
      tokens = { in: j.usage.prompt_tokens || 0, out: j.usage.completion_tokens || 0 };
    const c = j?.choices?.[0];
    if (!c) return;
    const d = c.delta || c.message || {};
    const thought = d.reasoning_content ?? d.reasoning;
    if (typeof thought === 'string' && thought) o.onThink?.(thought);
    if (typeof d.content === 'string' && d.content) split.push(d.content);
  };
  alive();
  try {
    let res;
    try {
      res = await doFetch(`${o.base}/chat/completions`, {
        method: 'POST',
        headers: { ...headersFor(o.key), 'content-type': 'application/json' },
        body: JSON.stringify({
          model: o.model,
          stream: true,
          messages: [
            { role: 'system', content: o.system },
            { role: 'user', content: o.prompt },
          ],
        }),
        signal: stop.signal,
      });
    } catch {
      if (o.signal?.aborted) throw new Error('Stopped.');
      if (stalled) throw new Error(quiet(o.base));
      throw new Error(unreachable(o.base));
    }
    if (!res.ok)
      throw new Error(explain(o.base, o.model, res.status, await res.text().catch(() => '')));
    const type = String(res.headers.get('content-type') || '');
    if (!res.body || /application\/json/i.test(type)) {
      // a server that doesn't stream: the whole answer at once
      take(JSON.parse(await res.text()));
    } else {
      const decoder = new TextDecoder();
      let buf = '';
      const line = (raw) => {
        const l = raw.trim();
        if (!l.startsWith('data:')) return;
        const data = l.slice(5).trim();
        if (!data || data === '[DONE]') return;
        let j;
        try {
          j = JSON.parse(data);
        } catch {
          return;
        }
        take(j);
      };
      try {
        for await (const chunk of /** @type {any} */ (res.body)) {
          alive();
          buf += decoder.decode(chunk, { stream: true });
          let i;
          while ((i = buf.indexOf('\n')) >= 0) {
            line(buf.slice(0, i));
            buf = buf.slice(i + 1);
          }
        }
      } catch (e) {
        if (o.signal?.aborted) throw new Error('Stopped.');
        if (stalled) {
          if (!text) throw new Error(quiet(o.base));
        } else if (/^Your model server/.test(String(e?.message))) throw e;
        else if (!text) throw new Error(unreachable(o.base));
      }
      if (buf) line(buf);
    }
    split.end();
    if (!text.trim())
      throw new Error(
        `Your model at ${hostOf(o.base)} answered with nothing. Try again, or pick a different model in Settings → Connections.`,
      );
    return { text, tokens };
  } finally {
    clearTimeout(timer);
    o.signal?.removeEventListener('abort', onOuter);
  }
}
const quiet = (base) =>
  `Your model server at ${hostOf(base)} went quiet for too long, so Bento stopped waiting. Try again, or pick a smaller model.`;

module.exports = { cleanBase, hostOf, listModels, streamChat, thinkSplitter };
