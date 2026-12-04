// The rest of the interview loop: the rounds where you talk instead of type. A deep dive on something you built,
// behavioral questions, a mock loop that strings every round together, and a plan made from a job posting.
//
// Nothing here uses an AI, so it costs nothing and works anywhere: the questions are written by hand, a story is
// checked by counting (how long it takes to say, whether the action is the biggest part, whether the result has a
// number), a deep dive names the real parts of a project Bento has already taken apart, and a job posting is matched
// to what Bento has by its words. What you write stays with your progress on this device.
import { ROUNDS } from './rounds.js';
import { DESIGNS } from './designs.js';
import { IDEAS } from './ideas.js';
import { allPuzzles, allStations } from './puzzles.js';
import { SKILLS } from './skills.js';

/** the rounds of a real loop (the warm-up is for learning Python, not for interviews) */
const LOOP_ROUNDS = ROUNDS.filter((r) => r.loop !== 'warmup');

// ─────────────────────────────────────────────── saying it
/** about how fast people talk when they explain something */
const WORDS_A_MINUTE = 140;
export const wordsIn = (text) => (String(text || '').match(/[\p{L}\p{N}’'-]+/gu) || []).length;
export const secondsToSay = (text) => Math.round((wordsIn(text) / WORDS_A_MINUTE) * 60);
export const clockOf = (secs) => {
  const s = Math.max(0, Math.round(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// ─────────────────────────────────────────────── behavioral: a story in four boxes
/** The four boxes of a story. `share` is about how much of the telling each should be. */
const BOXES = [
  { id: 's', name: 'Situation', ask: 'Where were you, and what was going on?', share: 0.15 },
  { id: 't', name: 'Task', ask: 'What was yours to do?', share: 0.1 },
  { id: 'a', name: 'Action', ask: 'What did you do? Step by step. Say “I”.', share: 0.55 },
  { id: 'r', name: 'Result', ask: 'What changed? A number, if you have one.', share: 0.2 },
];
const WHY_BOXES = [
  { id: 's', name: 'The pull', ask: 'What made you look at this place at all?', share: 0.25 },
  { id: 't', name: 'The proof', ask: 'What have you already done that shows it?', share: 0.3 },
  {
    id: 'a',
    name: 'The work',
    ask: 'What would you want to work on here, and why you?',
    share: 0.3,
  },
  { id: 'r', name: 'The doubt', ask: 'What do you think is hard about it?', share: 0.15 },
];

/**
 * One story answers several questions: write these and most of a behavioral round is covered.
 * `hear` is what the interviewer is listening for; `next` is what they ask after you finish.
 */
export const STORIES = [
  {
    id: 'conflict',
    icon: '🤝',
    title: 'A disagreement',
    ask: 'Tell me about a time you disagreed with someone you worked with.',
    also: ['A time you pushed back on a decision', 'A time someone pushed back on you'],
    hear: 'That you can disagree without making it personal, and change your mind for a good reason.',
    next: ['What did the other person think afterwards?', 'What would you do differently?'],
  },
  {
    id: 'mistake',
    icon: '💥',
    title: 'A mistake',
    ask: 'Tell me about a time you got something wrong.',
    also: ['A project that failed', 'Something you would do over'],
    hear: 'That you own it, say what it cost, and changed how you work because of it.',
    next: ['How did you find out?', 'What do you do now that you didn’t do then?'],
  },
  {
    id: 'hard',
    icon: '🧗',
    title: 'The hardest problem',
    ask: 'What is the hardest technical problem you have solved?',
    also: ['A bug that took days', 'Something you had no idea how to do'],
    hear: 'How you think when you are stuck: what you tried, what you ruled out, and why.',
    next: ['What did you rule out first?', 'How did you know it was really fixed?'],
  },
  {
    id: 'unclear',
    icon: '🌫️',
    title: 'An unclear goal',
    ask: 'Tell me about a time you had to move without clear requirements.',
    also: ['A time the priorities changed halfway', 'A time nobody knew the answer'],
    hear: 'That you make the problem smaller, pick something, and check it early.',
    next: ['How did you decide what to do first?', 'What did you get wrong at the start?'],
  },
  {
    id: 'lead',
    icon: '🧭',
    title: 'Leading without the title',
    ask: 'Tell me about a time you got people to do something you couldn’t tell them to do.',
    also: ['A time you changed your team’s mind', 'Something you took on that nobody owned'],
    hear: 'That you bring people along with reasons, not rank.',
    next: ['Who was hardest to convince?', 'What did it cost you?'],
  },
  {
    id: 'feedback',
    icon: '🪞',
    title: 'Hard feedback',
    ask: 'Tell me about feedback that was hard to hear.',
    also: ['A time you gave hard feedback', 'What would your last manager say you should work on?'],
    hear: 'That you can hear it, and that something changed afterwards.',
    next: ['Was the feedback fair?', 'What did you change the week after?'],
  },
  {
    id: 'tradeoff',
    icon: '⏱️',
    title: 'Fast or right',
    ask: 'Tell me about a time you had to choose between fast and right.',
    also: ['A deadline you nearly missed', 'A corner you cut'],
    hear: 'That you chose on purpose, said the cost out loud, and went back for it.',
    next: ['Would you cut that corner again?', 'Who did you tell?'],
  },
  {
    id: 'proud',
    icon: '⭐',
    title: 'What you’re proudest of',
    ask: 'What work are you proudest of, and why?',
    also: ['Your biggest impact', 'Something you built that people still use'],
    hear: 'What you care about, and which part was really yours.',
    next: ['Which part did you do yourself?', 'What would you add now?'],
  },
  {
    id: 'why',
    icon: '🎯',
    title: 'Why here',
    ask: 'Why do you want to work here?',
    also: ['Why this team?', 'What do you think is hard about what we do?'],
    hear: 'That you looked closely, and that you’d still want it on a bad week.',
    next: ['What would make you leave?', 'What do you disagree with us about?'],
    boxes: WHY_BOXES,
  },
];
export const storyById = (id) => STORIES.find((s) => s.id === id) || null;
export const boxesOf = (story) => story?.boxes || BOXES;
export const storyText = (rec) => ['s', 't', 'a', 'r'].map((b) => rec?.[b] || '').join(' ');

/**
 * What a story still needs, found by counting. Each check is { id, ok, label, tip }.
 * @param {any} story @param {Record<string, string>} [rec] the four boxes as written
 */
export function storyChecks(story, rec = {}) {
  const boxes = boxesOf(story);
  const n = Object.fromEntries(boxes.map((b) => [b.id, wordsIn(rec[b.id])]));
  const total = boxes.reduce((s, b) => s + n[b.id], 0);
  const secs = secondsToSay(storyText(rec));
  const filled = boxes.every((b) => n[b.id] >= 3);
  const I = (String(rec.a || '').match(/\b(I|I’m|I'm|I’d|I'd|I’ve|I've|my|me)\b/g) || []).length;
  const we = (String(rec.a || '').match(/\b(we|our|us|we’d|we'd|we’ve|we've)\b/gi) || []).length;
  const plain = !story?.boxes; // the four STAR boxes (the checks below are about those)
  const checks = [
    {
      id: 'all',
      ok: filled,
      label: 'All four boxes',
      tip: `Still empty: ${
        boxes
          .filter((b) => n[b.id] < 3)
          .map((b) => b.name)
          .join(', ') || 'nothing'
      }.`,
    },
    {
      id: 'time',
      ok: secs >= 60 && secs <= 150,
      label: 'One to two and a half minutes',
      tip:
        secs < 60
          ? 'Too short to believe. Add what you actually did, step by step.'
          : 'Too long. They stop listening after two minutes: cut the setup first.',
    },
  ];
  if (plain)
    checks.push(
      {
        id: 'action',
        ok: total > 0 && n.a / total >= 0.4,
        label: 'Mostly what you did',
        tip: 'The action should be the biggest box. Shrink the situation, grow the action.',
      },
      {
        id: 'i',
        ok: I > 0 && I >= we,
        label: '“I”, not “we”',
        tip: 'They are hiring you, not your team. Say which part was yours.',
      },
      {
        id: 'number',
        ok: /\d|percent|half|twice|double|tripled|zero\b/i.test(rec.r || ''),
        label: 'A number in the result',
        tip: 'How much, how many, how fast? Even a rough number makes it real.',
      },
    );
  return checks;
}
export const storyReady = (story, rec) => storyChecks(story, rec).every((c) => c.ok);

// ─────────────────────────────────────────────── the deep dive: your own project, questioned
/** The questions, in the order interviewers go deeper. `aim` is how long an answer should take, in seconds. */
export const DIVE = [
  {
    id: 'pitch',
    icon: '🎤',
    title: 'In one breath',
    ask: 'What is it, and who is it for?',
    tip: 'Two sentences. No technical words yet.',
    aim: 30,
    next: ['Who uses it today?', 'Why did you build it?'],
  },
  {
    id: 'walk',
    icon: '🗺️',
    title: 'Walk me through it',
    ask: 'Someone uses it. What happens, from the first tap to the last?',
    tip: 'Name each part once, in the order things happen.',
    aim: 120,
    next: ['Where does the data live?', 'Which step is slowest?'],
  },
  {
    id: 'why',
    icon: '🤔',
    title: 'Why this way',
    ask: 'Why did you build it like this, and what did you turn down?',
    tip: 'One choice, the other option, and what tipped it.',
    aim: 90,
    next: ['What did that choice cost you later?', 'When would the other option be right?'],
  },
  {
    id: 'hard',
    icon: '🐛',
    title: 'The hardest part',
    ask: 'What was the hardest thing to get right?',
    tip: 'What you saw, what you tried, what it turned out to be.',
    aim: 120,
    next: ['How did you find it?', 'How do you know it can’t come back?'],
  },
  {
    id: 'break',
    icon: '💥',
    title: 'What breaks first',
    ask: 'Ten times the people show up tomorrow. What breaks first?',
    tip: 'Pick one part, say why that one, then what you’d do.',
    aim: 90,
    next: ['How would you see it breaking?', 'What would you do in the first hour?'],
  },
  {
    id: 'yours',
    icon: '🙋',
    title: 'Your part',
    ask: 'Which parts did you write, and which did an AI or someone else write?',
    tip: 'Be exact. Then say how you know the parts you didn’t write are right.',
    aim: 60,
    next: ['Explain a part you didn’t write.', 'What did you have to fix by hand?'],
  },
  {
    id: 'redo',
    icon: '↩️',
    title: 'Do it again',
    ask: 'If you started over today, what would you do differently?',
    tip: 'One real thing, and what it would have saved.',
    aim: 60,
    next: ['Why didn’t you do that the first time?', 'What would you keep exactly as it is?'],
  },
];
/** a deep-dive answer with enough in it to say out loud */
export const diveReady = (rec) => wordsIn(rec?.x) >= 20;

const LAYER_WORDS = {
  ui: 'the screens',
  logic: 'the logic',
  server: 'the server',
  data: 'the data',
  support: 'the setup',
};

/**
 * What an interviewer who had read your project would ask: one line per question that names its real parts.
 * Works from what Bento already found when it took the project apart (an atlas); returns {} when it has none.
 * @param {any} [atlas] @returns {Record<string, string>}
 */
export function diveAbout(atlas) {
  const facts = atlas?.facts;
  if (!facts?.files?.length) return {};
  const narr = atlas.narr || {};
  /** @type {Record<string, string>} */
  const out = {};
  const files = facts.files.filter((f) => f.lang);
  const hub = [...files].sort((a, b) => (b.used || 0) - (a.used || 0))[0];
  const biggest = [...files].sort((a, b) => (b.lines || 0) - (a.lines || 0))[0];
  const layers = {};
  for (const f of files) layers[f.layer] = (layers[f.layer] || 0) + (f.lines || 0);
  const top = Object.entries(layers).sort((a, b) => b[1] - a[1])[0];
  const nodes = (narr.flow?.nodes || []).map((n) => n.label || n.name).filter(Boolean);
  const stack = Object.values(narr.stack || {})
    .map((s) => s?.name)
    .filter(Boolean);
  if (narr.gist?.one) out.pitch = `Bento’s one line for it: “${narr.gist.one}” Say yours.`;
  if (nodes.length >= 3) out.walk = `Your map has these parts: ${nodes.slice(0, 6).join(' → ')}.`;
  else if (top)
    out.walk = `Most of your code is ${LAYER_WORDS[top[0]] || top[0]} (${top[1].toLocaleString()} lines). Start there.`;
  if (stack.length >= 2)
    out.why = `You chose ${stack.slice(0, 3).join(', ')}. Pick one and say what you turned down for it.`;
  if (biggest?.lines > 150)
    out.hard = `Your biggest file is \`${biggest.p}\` (${biggest.lines.toLocaleString()} lines). Was that the hard part?`;
  if (hub?.used >= 3)
    out.break = `${hub.used} files depend on \`${hub.p}\`. What happens when it is slow, or wrong?`;
  if (facts.totals?.files)
    out.yours = `It has ${facts.totals.files.toLocaleString()} files. Which ones could you rewrite from memory?`;
  if (narr.hot?.[0]?.title)
    out.redo = `Bento flagged this: “${narr.hot[0].title}”. Would you change it?`;
  return out;
}

// ─────────────────────────────────────────────── the mock loop
/** The stations of a loop, in the order a day of interviews runs. */
export const STATIONS = [
  {
    id: 'code',
    icon: '⌨️',
    name: 'Coding',
    mins: 60,
    what: 'One prompt in four parts, your own code, a clock.',
  },
  {
    id: 'design',
    icon: '🧩',
    name: 'System design',
    mins: 45,
    what: 'Start simple, then keep it standing as it breaks.',
  },
  {
    id: 'dive',
    icon: '🔍',
    name: 'Deep dive',
    mins: 30,
    what: 'Three questions about something you built. Out loud.',
  },
  {
    id: 'story',
    icon: '💬',
    name: 'Behavioral',
    mins: 30,
    what: 'Three questions about how you work. Out loud.',
  },
];

// a small, repeatable shuffle (the same seed gives the same picks, so a test can check them)
function pickSome(list, n, seed) {
  const a = [...list];
  let x = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

/**
 * Pick what a mock loop asks: the round and the design you have done least, and three questions each for the two
 * rounds you say out loud (ones you have written an answer for come first, because those are the ones to practise).
 * @param {Record<string, any>} progress @param {{ seed?: number, want?: Partial<Record<string, any>> }} [o]
 */
export function newMock(progress = {}, { seed = Date.now(), want = {} } = {}) {
  const soloDone = (r) => r.parts.filter((_, k) => progress.rounds?.[r.id]?.by?.solo?.[k]).length;
  const designDone = (d) => +!!progress.designs?.[d.id]?.done;
  const round =
    LOOP_ROUNDS.find((r) => r.id === want.round) ||
    pickSome(LOOP_ROUNDS, LOOP_ROUNDS.length, seed).sort((a, b) => soloDone(a) - soloDone(b))[0];
  const design =
    DESIGNS.find((d) => d.id === want.design) ||
    pickSome(DESIGNS, DESIGNS.length, seed + 1).sort((a, b) => designDone(a) - designDone(b))[0];
  const written = (kind, id) => {
    const rec = progress[kind]?.[id];
    return wordsIn(storyText(rec) + (rec?.x || '')) > 0;
  };
  const three = (all, kind, s, wanted) => {
    const first = all.filter((q) => wanted?.includes(q.id));
    const rest = pickSome(
      all.filter((q) => !first.includes(q)),
      all.length,
      s,
    ).sort((a, b) => +written(kind, b.id) - +written(kind, a.id));
    return [...first, ...rest].slice(0, 3).map((q) => q.id);
  };
  return {
    at: Date.now(),
    picks: {
      round: round.id,
      design: design.id,
      // a deep dive always opens with the pitch
      dive: [
        'pitch',
        ...three(
          DIVE.filter((q) => q.id !== 'pitch'),
          'dive',
          seed + 2,
          want.dive,
        ),
      ].slice(0, 3),
      story: three(STORIES, 'stories', seed + 3, want.story),
    },
    done: {},
  };
}

/** the station a mock is on now, or null when all four are done */
export const mockAt = (mock) => STATIONS.find((s) => !mock?.done?.[s.id]) || null;

/** how a talked answer went, as you judged it yourself */
export const RATES = [
  ['good', 'Said it well'],
  ['ok', 'Got through it'],
  ['lost', 'Lost the thread'],
];

/**
 * The report at the end: one line per station, and up to three things to work on.
 * @returns {{ lines: { id: string, score: number, line: string }[], next: { kind: string, id: string, label: string }[] }}
 */
export function mockReport(mock) {
  const d = mock?.done || {};
  const lines = [];
  const next = [];
  const round = ROUNDS.find((r) => r.id === mock?.picks?.round);
  const design = DESIGNS.find((x) => x.id === mock?.picks?.design);
  if (d.code && round) {
    const n = round.parts.length;
    lines.push({
      id: 'code',
      score: d.code.parts / n,
      line: `${d.code.parts} of ${n} parts passed${d.code.secs ? ` in ${clockOf(d.code.secs)}` : ''}`,
    });
    if (d.code.parts < n)
      next.push({ kind: 'round', id: round.id, label: `${round.title}, Part ${d.code.parts + 1}` });
  }
  if (d.design && design) {
    const n = design.breaks.length;
    const wrong = d.design.wrong || 0;
    lines.push({
      id: 'design',
      score: d.design.fixed ? Math.max(0.25, 1 - wrong / (n * 2)) : 0,
      line: d.design.fixed
        ? `${n} breaks fixed, ${wrong ? `${wrong} wrong turn${wrong === 1 ? '' : 's'}` : 'no wrong turns'}`
        : 'Not finished',
    });
    if (!d.design.fixed || wrong >= 2)
      next.push({ kind: 'design', id: design.id, label: `${design.title}, once more` });
  }
  for (const id of ['dive', 'story']) {
    if (!d[id]) continue;
    const all = id === 'dive' ? DIVE : STORIES;
    const rates = d[id].rates || {};
    const ids = mock.picks[id] || [];
    const good = ids.filter((q) => rates[q] === 'good').length;
    const lost = ids.filter((q) => rates[q] === 'lost');
    lines.push({
      id,
      score: ids.length
        ? ids.reduce((s, q) => s + ({ good: 1, ok: 0.6 }[rates[q]] || 0.2), 0) / ids.length
        : 0,
      line: `${good} of ${ids.length} said well${lost.length ? `, ${lost.length} lost the thread` : ''}`,
    });
    for (const q of lost) {
      const item = all.find((x) => x.id === q);
      if (item) next.push({ kind: id, id: q, label: item.title });
    }
  }
  return { lines, next: next.slice(0, 3) };
}

// ─────────────────────────────────────────────── a plan from a job posting
// Words in a posting, and what they point to in Bento: skills (src/skills.js), a design, stories, clever ideas.
// Matching is by whole words, so "go" doesn't match "good".
const SIGNS = [
  { label: 'Python', re: /\bpython\b/i, skills: ['class', 'dict', 'list'] },
  {
    label: 'Algorithms',
    re: /\b(algorithms?|data structures?|leetcode|problem[- ]solving)\b/i,
    skills: ['hashmap', 'graph', 'dp', 'search'],
  },
  {
    label: 'Distributed systems',
    re: /\b(distributed|scal(e|able|ability|ing)|high[- ]availability|fault[- ]toleran\w+|reliab\w+|micro-?services)\b/i,
    skills: ['dist', 'sharding'],
    stations: ['design'],
    ideas: ['raft', 'ring', 'kafka'],
    round: 'workqueue',
    design: 'payments',
  },
  {
    label: 'Payments',
    re: /\b(payments?|billing|fintech|ledger|transactions?|checkout)\b/i,
    design: 'payments',
    ideas: ['idem'],
    skills: ['database'],
  },
  {
    label: 'AI products',
    re: /\b(llms?|language models?|inference|gpus?|machine learning|\bml\b|generative|chatbots?|agents?|prompt\w*|fine-?tun\w+)\b/i,
    design: 'chatgpt',
    skills: ['nn', 'cache'],
    ideas: ['recs', 'fanout'],
  },
  {
    label: 'Real-time data',
    re: /\b(real-?time|streams?|streaming|telemetry|sensors?|iot|control systems?|energy|grid|events?[- ]driven|kafka)\b/i,
    design: 'powergrid',
    skills: ['streams', 'async'],
    ideas: ['kafka', 'truetime'],
  },
  {
    label: 'Databases',
    re: /\b(sql|postgres\w*|mysql|databases?|data model\w*|schemas?|storage)\b/i,
    skills: ['database', 'search'],
    ideas: ['lsm', 'bloom'],
  },
  {
    label: 'APIs and backends',
    re: /\b(apis?|backend|back-end|rest|grpc|services?)\b/i,
    skills: ['http', 'ratelimit'],
    ideas: ['bucket', 'idem', 'jitter'],
  },
  {
    label: 'Caching and speed',
    re: /\b(cach\w+|latency|performance|low-latency|throughput|optimi[sz]\w+)\b/i,
    skills: ['cache', 'bigo'],
    stations: ['design'],
    ideas: ['lru', 'hedge', 'lease'],
  },
  {
    label: 'Front end',
    re: /\b(front-?end|react|typescript|javascript|ui|ux|web apps?|css)\b/i,
    skills: ['browserjs', 'html', 'async'],
    ideas: ['figma', 'ot'],
  },
  {
    label: 'Systems programming',
    re: /\b(systems programming|kernel|memory|allocators?|c\+\+|rust|low-level|compilers?|runtime)\b/i,
    skills: ['bigo', 'debug'],
    round: 'allocator',
  },
  {
    label: 'Queues and jobs',
    re: /\b(queues?|workers?|jobs?|schedul\w+|pipelines?|orchestrat\w+|retries|retry)\b/i,
    round: 'workqueue',
    skills: ['dist'],
    ideas: ['kafka', 'jitter'],
  },
  {
    label: 'Simulations and grids',
    re: /\b(simulat\w+|grids?|matrix|matrices|games?|robot\w*|path-?finding)\b/i,
    round: 'infection',
    skills: ['graph'],
    stations: ['graph'],
    ideas: ['astar'],
  },
  {
    label: 'State over time',
    re: /\b(version\w*|history|time-?series|snapshots?|audit|caching layer|key-value|kv store)\b/i,
    round: 'timestore',
    skills: ['search', 'dict'],
    ideas: ['vclock', 'merkle'],
  },
  {
    label: 'Security and privacy',
    re: /\b(security|privacy|encrypt\w+|auth\w*|trust|safety|abuse)\b/i,
    skills: ['auth'],
    ideas: ['dh', 'dp'],
    stories: ['tradeoff'],
  },
  {
    label: 'Testing and quality',
    re: /\b(tests?|testing|quality|ci|code review\w*|debugg\w+|on-?call|incidents?)\b/i,
    skills: ['testing', 'debug'],
    ideas: ['chaos'],
    stories: ['mistake'],
  },
  {
    soft: true,
    label: 'Leading',
    re: /\b(lead\w*|mentor\w*|ownership|own\b|drive|influence|senior|staff|principal)\b/i,
    stories: ['lead', 'proud'],
  },
  {
    soft: true,
    label: 'Working with others',
    re: /\b(collaborat\w+|cross-functional|stakeholders?|partner\w*|communicat\w+|team\w*)\b/i,
    stories: ['conflict', 'feedback'],
  },
  {
    soft: true,
    label: 'Unclear problems',
    re: /\b(ambigu\w+|fast-paced|startup|zero to one|0 to 1|autonom\w+|self-directed|scrappy|research)\b/i,
    stories: ['unclear', 'tradeoff'],
  },
  {
    soft: true,
    label: 'The mission',
    re: /\b(mission|values|passion\w*|care about|beneficial|humanity|impact)\b/i,
    stories: ['why'],
  },
];

const uniq = (list) => [...new Set(list)];
const BASIC = new Set(SKILLS.filter((s) => s[1] === 'basics').map((s) => s[0]));
const STATION_SKILL = {
  hash: 'hashmap',
  pointers: 'pointers',
  window: 'pointers',
  stack: 'stack',
  binary: 'search',
  heap: 'heap',
  tree: 'tree',
  graph: 'graph',
  dp: 'dp',
  backtrack: 'backtrack',
  intervals: 'sort',
  design: 'cache',
};

/**
 * A job posting in, a plan out: what it asks for, and what in Bento practises exactly that.
 * @param {string} text @param {Record<string, any>} [progress]
 * @returns {null | { found: string[], round: any, design: any, puzzles: any[], ideas: any[], stories: any[] }}
 */
export function planFor(text, progress = {}) {
  const brief = String(text || '');
  if (wordsIn(brief) < 12) return null;
  const hits = SIGNS.map((s) => ({
    ...s,
    n: (brief.match(new RegExp(s.re.source, 'gi')) || []).length,
  }))
    .filter((s) => s.n)
    // what the work is comes before how they want you to work
    .sort((a, b) => +!!a.soft - +!!b.soft || b.n - a.n);
  const skills = uniq(hits.flatMap((h) => h.skills || []));
  // the round a sign names; otherwise the one whose parts share the most skills with the posting
  // (a skill past the basics counts double: most rounds share lists and loops)
  const overlap = (r) =>
    uniq(r.parts.flatMap((p) => p.skills))
      .filter((s) => skills.includes(s))
      .reduce((n, s) => n + (BASIC.has(s) ? 1 : 2), 0);
  const round =
    LOOP_ROUNDS.find((r) => r.id === hits.find((h) => h.round)?.round) ||
    [...LOOP_ROUNDS].sort((a, b) => overlap(b) - overlap(a))[0];
  const design = DESIGNS.find((d) => d.id === hits.find((h) => h.design)?.design) || DESIGNS[0];
  // puzzles: the stations the posting points at (by name or by skill), three you haven't finished
  const stations = uniq([
    ...hits.flatMap((h) => h.stations || []),
    ...allStations()
      .map((s) => s.id)
      .filter((id) => skills.includes(STATION_SKILL[id])),
    'hash',
    'graph',
  ]);
  const stars = (p) => (progress.puzzles?.[p.id]?.s || []).filter(Boolean).length;
  const puzzles = stations
    .flatMap((st) =>
      allPuzzles()
        .filter((p) => p.st === st && stars(p) < 3)
        .slice(0, 1),
    )
    .slice(0, 3);
  const ideaIds = uniq([
    ...hits.flatMap((h) => h.ideas || []),
    ...(design.id === 'payments' ? ['idem'] : []),
  ]);
  const ideas = ideaIds
    .map((id) => IDEAS.find((i) => i.id === id))
    .filter(Boolean)
    .slice(0, 2);
  const storyIds = uniq([...hits.flatMap((h) => h.stories || []), 'hard', 'conflict', 'why']).slice(
    0,
    4,
  );
  return {
    found: hits.slice(0, 6).map((h) => h.label),
    round,
    design,
    puzzles,
    ideas,
    stories: storyIds.map(storyById).filter(Boolean),
  };
}

// ─────────────────────────────────────────────── how ready you are, for the shelf
/** @returns {{ code: number, design: number, dive: number, story: number }} each from 0 to 1 */
export function readiness(progress = {}) {
  const parts = LOOP_ROUNDS.reduce((s, r) => s + r.parts.length, 0);
  const passed = LOOP_ROUNDS.reduce(
    (s, r) => s + r.parts.filter((_, k) => progress.rounds?.[r.id]?.passed?.[k]).length,
    0,
  );
  return {
    code: parts ? passed / parts : 0,
    design: DESIGNS.filter((d) => progress.designs?.[d.id]?.done).length / DESIGNS.length,
    dive: DIVE.filter((q) => diveReady(progress.dive?.[q.id])).length / DIVE.length,
    story: STORIES.filter((s) => storyReady(s, progress.stories?.[s.id])).length / STORIES.length,
  };
}
