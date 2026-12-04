// Puzzles: LeetCode-style problems, taught top-down. Every puzzle opens with code that already works
// (or a gentle stub), then earns three stars: it works, it survives hidden edge cases ("gremlins"),
// and it scales. Problem statements are written fresh; LeetCode numbers are only for reference.
// Code lines carry their plain-English reading after `#>`, so Plain words works with no AI.
// scripts/check-puzzles.mjs runs every puzzle in real Python: tests, gremlins and the speed claims.
import startPuzzles from './puzzles/start.js';
import hashPuzzles from './puzzles/hash.js';
import pointersPuzzles from './puzzles/pointers.js';
import windowPuzzles from './puzzles/window.js';
import stackPuzzles from './puzzles/stack.js';
import binaryPuzzles from './puzzles/binary.js';
import heapPuzzles from './puzzles/heap.js';
import treePuzzles from './puzzles/tree.js';
import graphPuzzles from './puzzles/graph.js';
import dpPuzzles from './puzzles/dp.js';
import backtrackPuzzles from './puzzles/backtrack.js';
import intervalsPuzzles from './puzzles/intervals.js';
import designPuzzles from './puzzles/design.js';

export const STATIONS = [
  {
    id: 'start',
    name: 'The shape of every puzzle',
    motto: 'Something goes in, an answer comes out',
    like: 'A vending machine: coin in, snack out. Your function is the machine.',
    art: 'shape',
    term: {
      term: 'test case',
      plain: 'an input together with the answer it should give, used to check your code',
      like: 'the answer key at the back of a workbook',
    },
  },
  {
    id: 'hash',
    name: 'Hash maps',
    motto: 'Remember what you’ve seen',
    like: 'A coat check: hand over your ticket and get your coat back instantly, however many coats there are.',
    art: 'hash',
    term: {
      term: 'hash map',
      plain:
        'a lookup table that finds any item by its key in one step, no matter how many items it holds',
      like: 'a coat check with numbered tickets',
    },
  },
  {
    id: 'pointers',
    name: 'Two pointers',
    motto: 'Two fingers walking',
    like: 'Two friends reading a word from opposite ends, meeting in the middle.',
    art: 'pointers',
    term: {
      term: 'two pointers',
      plain:
        'two positions that move through a list, often from both ends towards the middle, so each item is looked at once',
      like: 'two fingers walking towards each other along a row of books',
    },
  },
  {
    id: 'window',
    name: 'Sliding window',
    motto: 'Update, don’t recount',
    like: 'A train window: one tree leaves on the left as another arrives on the right.',
    art: 'window',
    term: {
      term: 'sliding window',
      plain:
        'a stretch of the list that moves one step at a time; you update its total instead of adding it all up again',
      like: 'the view from a train window',
    },
  },
  {
    id: 'stack',
    name: 'Stacks',
    motto: 'Last in, first out',
    like: 'A pile of plates: you only ever touch the top one.',
    art: 'stack',
    term: {
      term: 'stack',
      plain:
        'a list where you only add or remove at the top, so the last thing in is the first thing out',
      like: 'a pile of plates',
    },
  },
  {
    id: 'binary',
    name: 'Binary search',
    motto: 'Throw away half',
    like: 'Guess my number from 1 to 100. “Higher!” “Lower!” Seven guesses are always enough.',
    art: 'binary',
    term: {
      term: 'binary search',
      plain:
        'finding something in a sorted list by checking the middle and throwing away the half it can’t be in',
      like: 'the higher-or-lower guessing game',
    },
  },
  {
    id: 'heap',
    name: 'Heaps',
    motto: 'Always know the biggest',
    like: 'A hospital waiting room: the most urgent patient is always seen next.',
    art: 'heap',
    term: {
      term: 'heap',
      plain:
        'a structure that always knows its smallest (or biggest) item, and lets you add or remove items quickly',
      like: 'a waiting room ordered by urgency',
    },
  },
  {
    id: 'tree',
    name: 'Trees & recursion',
    motto: 'Solve the small one first',
    like: 'Russian dolls: open one, and inside is a smaller doll of the same kind.',
    art: 'tree',
    term: {
      term: 'recursion',
      plain:
        'a function that solves a problem by calling itself on smaller pieces of the same problem',
      like: 'Russian dolls',
    },
  },
  {
    id: 'graph',
    name: 'Graphs & grids',
    motto: 'Spread out in rings',
    like: 'Drop a stone in a pond: the ripple reaches everything one step away, then two steps…',
    art: 'graph',
    term: {
      term: 'breadth-first search',
      plain:
        'exploring a map in rings: everything one step away, then two steps away, and so on, using a queue',
      like: 'ripples in a pond',
    },
  },
  {
    id: 'dp',
    name: 'Dynamic programming',
    motto: 'Write the answer down',
    like: 'A sticky note for every sum you’ve worked out, so you never work it out twice.',
    art: 'dp',
    term: {
      term: 'dynamic programming',
      plain:
        'solving a big problem by solving small versions first and writing their answers down, so nothing is worked out twice',
      like: 'sticky notes with answers on them',
    },
  },
  {
    id: 'backtrack',
    name: 'Backtracking',
    motto: 'Try, undo, try again',
    like: 'A maze: walk until you hit a dead end, step back, try the next turn.',
    art: 'backtrack',
    term: {
      term: 'backtracking',
      plain: 'trying a choice, exploring where it leads, then undoing it to try the next one',
      like: 'stepping back at dead ends in a maze',
    },
  },
  {
    id: 'intervals',
    name: 'Sort, then sweep',
    motto: 'Put things in order first',
    like: 'Tidying a messy calendar by laying the meetings out from morning to night.',
    art: 'intervals',
    term: {
      term: 'sweep line',
      plain: 'sorting things by where they start, then walking through them once, in order',
      like: 'reading a calendar from morning to night',
    },
  },
  {
    id: 'design',
    name: 'Design a tiny system',
    motto: 'Pick the right container',
    like: 'The books on your desk vs. the library: keep what you use close at hand.',
    art: 'design',
    term: {
      term: 'cache',
      plain: 'a small, fast store that keeps recently used things close at hand',
      like: 'the pile of books on your desk',
    },
  },
];

export const TIERS = { warm: ['🌱', 'warm-up'], classic: ['🧩', 'classic'], boss: ['🔥', 'boss'] };

// The puzzles themselves live one station to a file, in src/puzzles/, in the order the stations run.
export const PUZZLES = [
  ...startPuzzles,
  ...hashPuzzles,
  ...pointersPuzzles,
  ...windowPuzzles,
  ...stackPuzzles,
  ...binaryPuzzles,
  ...heapPuzzles,
  ...treePuzzles,
  ...graphPuzzles,
  ...dpPuzzles,
  ...backtrackPuzzles,
  ...intervalsPuzzles,
  ...designPuzzles,
];

// ─────────────────────────────────────────────── building lessons
const parse = (src = '') =>
  !src.trim()
    ? []
    : src
        .replace(/^\n+/, '')
        .replace(/\s+$/, '')
        .split('\n')
        .map((l) => {
          const m = /\s+#>\s?(.*)$/.exec(l);
          return m ? [l.slice(0, m.index).replace(/\s+$/, ''), m[1]] : [l.replace(/\s+$/, ''), ''];
        });
const join = (...parts) => {
  const out = [];
  parts
    .filter((p) => p?.length)
    .forEach((p) => {
      if (out.length) out.push(['', '']);
      out.push(...p);
    });
  return out;
};

// puzzles from installed content packs (src/packs.js) live alongside the built-in ones
const COMMUNITY = {
  id: 'community',
  name: 'From your packs',
  motto: 'Puzzles other people wrote',
  like: 'A shelf of puzzles shared by teachers and friends, checked the same way as the built-in ones.',
  art: 'beyond',
  term: {
    term: 'content pack',
    plain: 'a file of puzzles, paths or ideas that anyone can write and share with Bento',
    like: 'a mixtape of lessons',
  },
};
let EXTRA = [];
export const setPackPuzzles = (list) => {
  EXTRA = Array.isArray(list) ? list : [];
};
export const allPuzzles = () => (EXTRA.length ? [...PUZZLES, ...EXTRA] : PUZZLES);
export const allStations = () =>
  EXTRA.some((p) => p.st === 'community') ? [...STATIONS, COMMUNITY] : STATIONS;
export const stationOf = (p) => STATIONS.find((s) => s.id === p.st) || COMMUNITY;
export const puzzleById = (id) =>
  PUZZLES.find((p) => p.id === id) || EXTRA.find((p) => p.id === id);

// The parts of a puzzle's code: [code, english] pairs
export function codeParts(p, which = 'start') {
  const body = which === 'blank' ? blankOf(p) : parse(which === 'fast' ? p.fast : p.start);
  return join(body, parse(p.helpers), parse(p.demo));
}
// LeetCode mode: just the signatures
function blankOf(puzzle) {
  const out = [];
  parse(puzzle.start).forEach(([c, e]) => {
    if (/^\s*(from|import)\s/.test(c)) return;
    const m = /^(\s*)(def|class)\s/.exec(c);
    if (!m) return;
    out.push([c, e]);
    if (m[2] === 'def') out.push([`${m[1]}    pass  # your code here`, 'your code goes here']);
  });
  return out;
}
export const codeOf = (parts) => parts.map((x) => x[0]).join('\n');
export const englishMap = (parts) =>
  Object.fromEntries(parts.filter(([c, e]) => c.trim() && e).map(([c, e]) => [c.trim(), e]));

export function puzzleLesson(puzzle) {
  const station = stationOf(puzzle);
  const parts = codeParts(puzzle, 'start');
  const size = parse(puzzle.start).length;
  const story = [
    { t: 'p', md: puzzle.md },
    ...(puzzle.fun ? [{ t: 'p', md: `*${puzzle.fun}*` }] : []),
    { t: 'term', ...station.term },
    { t: 'h', text: puzzle.startWorks ? 'The obvious way' : 'Your move' },
    {
      t: 'p',
      md: puzzle.startWorks
        ? `[[1-${size}|The code in the editor]] already works: open **Tests** and press **Run tests**. Then press **Check** above to race it on bigger and bigger inputs, and make it scale.`
        : `[[1-${size}|The code in the editor]] isn’t finished yet. Fill it in until the **Tests** go green, then press **Check** above.`,
    },
  ];
  return {
    id: `pz-${puzzle.id}`,
    q: puzzle.title,
    mode: 'challenge',
    lang: 'python',
    level: 'student',
    status: 'done',
    error: null,
    builtin: true,
    title: puzzle.title,
    kicker: `puzzle · ${station.name}`,
    concepts: [station.term.term],
    story,
    code: codeOf(parts),
    file: `${puzzle.id}.py`,
    pseudo: parts.map((x) => x[1]),
    notes: [],
    growth: null,
    tests: {
      t: 'tests',
      fn: puzzle.fn,
      cases: puzzle.tests.map(([args, expect]) => ({ args, expect })),
    },
    hints: puzzle.hints,
    steps: [],
    twin: null,
    work: null,
    context: null,
    puzzle: puzzle.id,
    createdAt: Date.now(),
  };
}

// ─────────────────────────────────────────────── how it scales
// Classes and how to extrapolate them
const GROWTH = {
  'O(1)': () => 1,
  'O(log n)': (n) => Math.log2(Math.max(2, n)),
  'O(n)': (n) => n,
  'O(n log n)': (n) => n * Math.log2(Math.max(2, n)),
  'O(n²)': (n) => n * n,
  'O(n³)': (n) => n * n * n,
};
export const tierOf = (label) =>
  /2ⁿ|n!/.test(label)
    ? 4
    : /n³/.test(label)
      ? 3
      : /n²/.test(label)
        ? 2
        : /O\(n( log n)?\)/.test(label)
          ? 1
          : 0;

// pts: [[n, seconds per call]] from the worker. Returns { label, tier, k, base?, at(N) }
export function fitScale(pts, target = 'O(n)') {
  if (!pts || pts.length < 2) return null;
  const linear = pts.length > 2 && pts[1][0] - pts[0][0] === pts[2][0] - pts[1][0];
  let use = pts.filter(([, t]) => t > 4e-5);
  if (use.length < 3) use = pts;
  use = use.slice(-4); // the biggest sizes show the true shape; small ones are mostly fixed costs
  const [n0, t0] = pts[pts.length - 1];
  if (linear && use.length >= 2) {
    const first = use[0],
      last = use[use.length - 1];
    const base = Math.pow(last[1] / Math.max(first[1], 1e-9), 1 / Math.max(1, last[0] - first[0]));
    if (base > 1.22) {
      const label = tierOf(target) === 4 ? target : 'O(2ⁿ)';
      return { label, tier: 4, base, at: (N) => t0 * Math.pow(base, N - n0) };
    }
  }
  // small sizes stepped one by one (4, 6, 8…): the only question there is "exponential or not",
  // and microsecond timings can't tell O(n) from O(n²), so report the target rather than noise
  if (linear && GROWTH[target])
    return {
      label: target,
      tier: tierOf(target),
      k: null,
      at: (N) => (t0 * GROWTH[target](N)) / GROWTH[target](n0),
    };
  // the median of every pairwise slope (Theil–Sen): one hiccup in one measurement can't swing it
  const sl = [];
  for (let i = 0; i < use.length; i++)
    for (let j = i + 1; j < use.length; j++)
      sl.push(
        Math.log(Math.max(use[j][1], 1e-9) / Math.max(use[i][1], 1e-9)) /
          Math.log(use[j][0] / use[i][0]),
      );
  sl.sort((a, b) => a - b);
  const k =
    sl.length % 2 ? sl[(sl.length - 1) / 2] : (sl[sl.length / 2 - 1] + sl[sl.length / 2]) / 2;
  // generous bands: O(n log n) code bends up to ~1.45 at big sizes (memory effects); real O(n²) settles near 2
  let tier = k < 0.5 ? 0 : k < 1.7 ? 1 : k < 2.6 ? 2 : 3;
  // never claim better than the target: at small sizes fixed costs hide the real shape
  if (tier < tierOf(target) && GROWTH[target]) tier = tierOf(target);
  let label =
    tier === tierOf(target)
      ? target
      : ['O(log n)', k < 1.15 ? 'O(n)' : 'O(n log n)', 'O(n²)', 'O(n³)'][tier];
  if (!GROWTH[label]) label = ['O(log n)', 'O(n)', 'O(n²)', 'O(n³)'][tier];
  return { label, tier, k, at: (N) => (t0 * GROWTH[label](N)) / GROWTH[label](n0) };
}

/** @type {Array<[size: number, icon: string, say: string]>} */
export const DEFAULT_RUNGS = [
  [10, '✋', 'a handful'],
  [1000, '🏫', 'a school'],
  [1e6, '🏙', 'a big city'],
  [1e9, '🌍', 'a continent'],
];

const YEAR = 365.25 * 86400;
export function humanTime(human) {
  if (!isFinite(human) || human > 13.8e9 * YEAR)
    return { t: 'longer than the universe’s age', e: '🌌', c: 5 };
  if (human < 1e-3) return { t: 'instant', e: '⚡', c: 0 };
  if (human < 1) return { t: `${Math.round(human * 1000)} ms`, e: '⚡', c: human < 0.1 ? 0 : 1 };
  if (human < 60)
    return { t: `${human < 10 ? human.toFixed(1) : Math.round(human)} s`, e: '⏳', c: 2 };
  if (human < 3600) return { t: `${Math.round(human / 60)} min`, e: '☕', c: 2 };
  const pl = (v, w) => `${v} ${w}${v === '1' || v === 1 ? '' : 's'}`;
  if (human < 86400)
    return { t: pl(+(human / 3600).toFixed(human < 36000 ? 1 : 0), 'hour'), e: '🌙', c: 3 };
  if (human < YEAR) return { t: pl(Math.round(human / 86400), 'day'), e: '📅', c: 3 };
  const y = human / YEAR;
  if (y < 1e3) return { t: pl(Math.round(y), 'year'), e: '🦕', c: 4 };
  if (y < 1e6)
    return { t: `${Math.round(y / 1e3).toLocaleString()} thousand years`, e: '🦕', c: 4 };
  if (y < 1e9) return { t: `${Math.round(y / 1e6).toLocaleString()} million years`, e: '🦕', c: 5 };
  return { t: `${(y / 1e9).toFixed(1)} billion years`, e: '🌌', c: 5 };
}
export const fmtN = (n) =>
  n >= 1e9 ? `${n / 1e9} billion` : n >= 1e6 ? `${n / 1e6} million` : n.toLocaleString();
