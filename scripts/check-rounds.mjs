// Checks every interview round in real Python (python3 on this machine):
//  - each part's solution passes that part's tests and every earlier part's
//  - the previous part's solution fails at least one of the new part's tests (each part asks for something new)
//  - the starter and every "blank file" drill run, and fail at least one test (nothing is already solved)
//  - every "Think it through" question has a valid answer
//  - Watch and Together: Bento writing every turn gives a part that passes (the turns cover every change), and each
//    of your turns, left as it starts, fails a test when checked on its own (so "Check my reserve()" means something)
// node scripts/check-rounds.mjs            (ONLY=infection to check one)
import { spawnSync } from 'node:child_process';
import { SKILLS } from '../src/skills.js';
import {
  ROUNDS,
  checksUpTo,
  blankAt,
  linesOf,
  methodOf,
  putMethod,
  stubOf,
  startOf,
  orderOf,
  yourPieceIn,
} from '../src/rounds.js';

const PY = ['python3', 'python'].find((c) => {
  const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
  return r.status === 0 && /Python 3/.test(r.stdout + r.stderr);
});
if (!PY) {
  console.log('· skipped round checks: Python 3 not found');
  process.exit(0);
}

// runs the code, then each check in a fresh namespace; returns one true/false (and the reason) per check
const RUNNER = String.raw`
import json, sys
job = json.load(sys.stdin)
out = []
for c in job['checks']:
    g = {'__name__': '__main__'}
    try:
        exec(compile(job['code'], '<code>', 'exec'), g)
        exec(compile(c, '<check>', 'exec'), g)
        out.append([True, ''])
    except BaseException as e:
        out.append([False, '%s: %s' % (type(e).__name__, e)])
print(json.dumps(out))
`;
const runChecks = (code, checks) => {
  const r = spawnSync(PY, ['-I', '-c', RUNNER], {
    input: JSON.stringify({ code, checks: checks.map((c) => c.code) }),
    encoding: 'utf8',
    timeout: 30000,
  });
  if (r.status !== 0) throw new Error(r.stderr || 'python failed');
  return JSON.parse(r.stdout);
};

const which = process.env.ONLY
  ? ROUNDS.filter((r) => process.env.ONLY.split(',').includes(r.id))
  : ROUNDS;
let bad = 0;
const fail = (msg) => {
  bad++;
  console.log('✗ ' + msg);
};
for (const round of which) {
  const ids = new Set();
  round.parts.forEach((part, k) => {
    const all = checksUpTo(round, k);
    // the solution passes everything so far
    runChecks(part.solution, all).forEach(([ok, why], i) => {
      if (!ok) fail(`${round.id} part ${k + 1}: its solution fails “${all[i].name}” (${why})`);
    });
    // and the part before couldn't already do it
    if (k > 0) {
      const mine = all.filter((c) => c.part === k);
      if (runChecks(round.parts[k - 1].solution, mine).every(([ok]) => ok))
        fail(
          `${round.id} part ${k + 1}: part ${k}'s solution already passes it (it asks for nothing new)`,
        );
    }
    // a blank file at this part isn't already solved
    if (runChecks(blankAt(round, k), all).every(([ok]) => ok))
      fail(`${round.id} part ${k + 1}: the blank file already passes`);
    // questions have a real answer
    part.think.forEach((q, i) => {
      if (!(q.ok >= 0 && q.ok < q.a.length) || !q.why)
        fail(`${round.id} part ${k + 1}: question ${i + 1} has no valid answer`);
    });
    // the turns
    const order = orderOf(round, k);
    let code = startOf(round, k);
    part.turns.forEach((turn) => {
      const src = methodOf(part.solution, turn.m);
      if (src == null)
        return fail(`${round.id} part ${k + 1}: turn ${turn.m}() isn't in the solution`);
      if (!turn.note) fail(`${round.id} part ${k + 1}: turn ${turn.m}() says nothing about itself`);
      if (turn.who === 'you') {
        const asStarts =
          methodOf(code, turn.m) == null ? putMethod(code, turn.m, stubOf(src), order) : code;
        const alone = yourPieceIn(round, k, asStarts, turn.m);
        if (!alone || runChecks(alone, all).every(([ok]) => ok))
          fail(
            `${round.id} part ${k + 1}: your turn ${turn.m}() already passes before you write it`,
          );
      }
      code = putMethod(code, turn.m, src, order);
    });
    runChecks(code, all).forEach(([ok, why], i) => {
      if (!ok)
        fail(`${round.id} part ${k + 1}: with every turn written, “${all[i].name}” fails (${why})`);
    });
    // skills are real ones (src/skills.js), so what you find hard shows up in the right place
    const SK = new Set(SKILLS.map((x) => x[0]));
    if (!part.skills?.length || part.skills.some((x) => !SK.has(x)))
      fail(`${round.id} part ${k + 1}: its skills aren't all real skills`);
    part.turns.forEach((t) => {
      if (t.who === 'you' && !SK.has(t.skill))
        fail(`${round.id} part ${k + 1}: your turn ${t.m}() has no real skill`);
    });
    part.checks.forEach(([name]) => {
      if (ids.has(name)) fail(`${round.id}: two tests are called “${name}”`);
      ids.add(name);
    });
  });
  // the starter runs and isn't already solved
  const start = linesOf(round.start)
    .map((x) => x[0])
    .join('\n');
  const first = checksUpTo(round, 0);
  const res = runChecks(start, first);
  if (res.every(([ok]) => ok)) fail(`${round.id}: the starter already passes part 1`);
  if (res.some(([, why]) => /SyntaxError|IndentationError/.test(why)))
    fail(`${round.id}: the starter doesn't run`);
  const tests = round.parts.reduce((n, p) => n + p.checks.length, 0);
  if (!bad) console.log(`✓ round ${round.id}: ${round.parts.length} parts, ${tests} tests`);
}
if (bad) process.exit(1);
console.log(`all ${which.length} interview rounds check out`);
