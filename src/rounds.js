// Interview rounds: the multi-part coding format (one prompt, several parts, each adding a requirement to the code
// you already wrote, with given unit tests and a clock). Each part teaches the thinking, not an answer: "Think it
// through" asks the questions that lead to the approach, from the basics. Solutions are written to be read after
// trying. scripts/check-rounds.mjs runs everything in real Python: every part's solution passes its own and all
// earlier tests, and the previous part's solution fails at least one new test (each part asks for something new).
// Each round's texts and code live in their own file: src/rounds/<id>.js.
import { puzzleById } from './puzzles.js';
import { ideaById } from './ideas.js';
import warmup from './rounds/warmup.js';
import infection from './rounds/infection.js';
import workqueue from './rounds/workqueue.js';
import allocator from './rounds/allocator.js';
import timestore from './rounds/timestore.js';

export const LOOPS = {
  warmup: { name: 'Warm-up', tag: 'Start here', note: 'For anyone new to Python or rusty' },
  openai: { name: 'OpenAI', note: 'Software engineer loop, as candidates reported it in Dec 2026' },
};

export const ROUNDS = [warmup, infection, workqueue, allocator, timestore];

export const roundById = (id) => ROUNDS.find((r) => r.id === id) || null;

// every test up to and including part k (a later part must not break an earlier one)
export const checksUpTo = (round, k) =>
  round.parts
    .slice(0, k + 1)
    .flatMap((p, i) => p.checks.map(([name, code]) => ({ part: i, name, code })));

// code split into [line, plain words] pairs: "code  #> words"
export const linesOf = (src) =>
  String(src || '')
    .replace(/^\s*\n/, '')
    .replace(/\s+$/, '')
    .split('\n')
    .map((l) => {
      const i = l.indexOf('#>');
      return i < 0
        ? [l.replace(/\s+$/, ''), '']
        : [l.slice(0, i).replace(/\s+$/, ''), l.slice(i + 2).trim()];
    });

// "Start at part k from a blank file": the class and its public methods as they are by part k, with nothing inside
// (private helpers like _expire are left out: how to split the work up is part of the answer)
export function blankAt(round, k) {
  const out = [];
  String(round.parts[k].solution)
    .split('\n')
    .forEach((l) => {
      if (/^\s*(from|import)\s/.test(l)) return out.push(l);
      const m = /^(\s*)(def|class)\s+(\w+)/.exec(l);
      if (!m) return;
      if (m[2] === 'def' && m[3].startsWith('_') && m[3] !== '__init__') return;
      if (out.length && !/^\s*class\s/.test(out[out.length - 1])) out.push('');
      out.push(l);
      if (m[2] === 'def') out.push(`${m[1]}    pass  # your code here`);
    });
  return out.join('\n');
}

export function roundLesson(round) {
  const parts = linesOf(round.start);
  return {
    id: `rd-${round.id}`,
    q: round.title,
    mode: 'challenge',
    lang: 'python',
    level: 'student',
    status: 'done',
    error: null,
    builtin: true,
    title: round.title,
    kicker: round.loop === 'warmup' ? 'warm-up' : 'interview round',
    concepts: [],
    story: [{ t: 'p', md: round.hook }],
    code: parts.map((x) => x[0]).join('\n'),
    file: `${round.id}.py`,
    pseudo: parts.map((x) => x[1]),
    notes: [],
    growth: null,
    tests: null,
    hints: [],
    steps: [],
    twin: null,
    work: null,
    context: null,
    round: round.id,
    createdAt: Date.now(),
  };
}

// ─────────────────────────────────────────────── code, one method at a time (Watch and Together)
// A round's code is one class whose methods are indented four spaces (and, sometimes, test functions after it). These find a method, put one in (replacing it, or
// in the order the solution has them), and build the code that checks only your method: Bento's working version of
// the part with your method dropped in, so the other pieces don't have to be finished yet.

/** @returns {{ name: string, from: number, to: number }[]} line indexes, to is exclusive */
function methodsOf(code) {
  const lines = String(code || '').split('\n');
  const out = [];
  lines.forEach((l, i) => {
    const m = /^(?: {4})?def (\w+)\s*\(/.exec(l);
    if (m) out.push({ name: m[1], from: i, to: lines.length });
    else if (out.length && out[out.length - 1].to === lines.length && /^\S/.test(l))
      out[out.length - 1].to = i;
  });
  out.forEach((m, i) => {
    if (out[i + 1] && out[i + 1].from < m.to) m.to = out[i + 1].from;
    while (m.to > m.from + 1 && !lines[m.to - 1].trim()) m.to--;
  });
  return out;
}

export function methodOf(code, name) {
  const m = methodsOf(code).find((x) => x.name === name);
  return m ? String(code).split('\n').slice(m.from, m.to).join('\n') : null;
}

// the lines a method covers, counted from 1 (for marking them in the editor)
export function methodLines(code, name) {
  const m = methodsOf(code).find((x) => x.name === name);
  return m ? [m.from + 1, m.to] : null;
}

/** @param {string[]} order the method names in the order the solution has them */
export function putMethod(code, name, src, order = []) {
  const lines = String(code || '').split('\n');
  const body = String(src).replace(/\s+$/, '').split('\n');
  const have = methodsOf(code);
  const it = have.find((x) => x.name === name);
  if (it) return [...lines.slice(0, it.from), ...body, ...lines.slice(it.to)].join('\n');
  const before = order.slice(0, Math.max(0, order.indexOf(name))).reverse();
  const after = before.map((n) => have.find((x) => x.name === n)).find(Boolean);
  let at;
  if (after) at = after.to;
  else {
    const cls = lines.findIndex((l) => /^class\s/.test(l));
    at = cls < 0 ? lines.length : cls + 1;
  }
  const pad = (i) =>
    lines[i - 1] !== undefined && lines[i - 1].trim() && !/^class\s/.test(lines[i - 1]) ? [''] : [];
  const tail = lines[at] !== undefined && lines[at].trim() ? [''] : [];
  return [...lines.slice(0, at), ...pad(at), ...body, ...tail, ...lines.slice(at)].join('\n');
}

// your turn on a method that isn't there yet: its first line, and room to write it
export const stubOf = (src) => {
  const first = String(src).split('\n')[0];
  return `${first}\n${/^\s*/.exec(first)[0]}    pass  # your turn`;
};

// where a part starts in Watch and Together: Bento's version of the part before, so every piece fits
export const startOf = (round, k) =>
  k === 0
    ? linesOf(round.start)
        .map((x) => x[0])
        .join('\n')
    : round.parts[k - 1].solution;

export const orderOf = (round, k) => methodsOf(round.parts[k].solution).map((m) => m.name);

// Bento's working Part k with only your method in it; null if your method isn't in the code
export function yourPieceIn(round, k, code, name) {
  const mine = methodOf(code, name);
  return mine == null ? null : putMethod(round.parts[k].solution, name, mine, orderOf(round, k));
}

// "What this rests on", as short lines, naming the puzzle or idea to practise each one with
export const basicsOf = (round) =>
  round.basics.map((b) => {
    const also = b.puzzle
      ? ` Practise it: the *${puzzleById(b.puzzle)?.title}* puzzle.`
      : b.idea
        ? ` Read it: *${ideaById[b.idea]?.title}*, in Ideas.`
        : '';
    return `**${b.t}.** ${b.md}${also}`;
  });
