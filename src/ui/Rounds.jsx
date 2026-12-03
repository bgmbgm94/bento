// Interview rounds (src/rounds.js): the multi-part coding format. The Practice page shows them as a shelf; a round opens
// as a lesson whose editor holds the code, with this panel above it (see RoundPanel).
import { useEffect, useRef, useState } from 'react';
import {
  ROUNDS,
  LOOPS,
  roundById,
  checksUpTo,
  blankAt,
  basicsOf,
  methodOf,
  putMethod,
  stubOf,
  startOf,
  orderOf,
  yourPieceIn,
} from '../rounds.js';
import { run as runCode } from '../runtime/runner.js';
import Md from './Md.jsx';
import { shakyOf } from '../learner.js';

const clock = (secs) => {
  const s = Math.max(0, Math.round(Math.abs(secs)));
  return `${secs < 0 ? '−' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const passedOf = (rec, round) => round.parts.map((_, i) => !!rec?.passed?.[i]);

// ─────────────────────────────────────────────── on the Practice page
/** @param {{ progress?: Record<string, any>, onOpen: (round: any) => void,
 *   onReview?: (round: any, k: number) => void }} props */
export function RoundsShelf({ progress = {}, onOpen, onReview }) {
  const recs = progress.rounds || {};
  // what you found hardest lately, to go back over (src/learner.js)
  const again = onReview ? shakyOf(progress, 3).filter((x) => roundById(x.at?.round)) : [];
  return (
    <section className="rd-shelf" aria-label="Interview rounds">
      <div className="rd-shelf-h">
        <b>Interview rounds</b>
        <span>
          One prompt in parts. Each part adds a requirement to your own code, with tests that must
          pass and a clock.
        </span>
      </div>
      {again.length > 0 && (
        <div className="rd-again">
          <span>Worth another look</span>
          {again.map((x) => {
            const r = roundById(x.at.round);
            return (
              <button
                key={x.skill}
                onClick={() => onReview(r, x.at.k)}
                title={x.what ? `You needed help ${x.what}` : ''}
              >
                ↻ {x.name} ·{' '}
                <em>
                  {r.title}, Part {x.at.k + 1}
                </em>
              </button>
            );
          })}
        </div>
      )}
      <div className="rd-cards">
        {ROUNDS.map((r) => {
          const passed = passedOf(recs[r.id], r);
          return (
            <button key={r.id} className="rd-card" onClick={() => onOpen(r)}>
              <span className={`rd-tag${r.loop === 'warmup' ? ' start' : ''}`}>
                {LOOPS[r.loop]?.tag || `${LOOPS[r.loop]?.name} loop`}
              </span>
              <b>{r.title}</b>
              <i>{r.hook}</i>
              <span
                className="rd-dots"
                aria-label={`${passed.filter(Boolean).length} of ${r.parts.length} parts done`}
              >
                {passed.map((on, i) => (
                  <em key={i} className={on ? 'on' : ''} />
                ))}
                <small>{r.mins} min</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────── above the editor
// Calm by default: one card for where you are, with one big button. Everything else (the full brief, planning
// questions, what it rests on, hints, the solution, the clock) waits behind a quiet link until you ask for it.
//   Watch     Bento writes every piece, one at a time, saying what each one does
//   Together  you take turns: Bento writes a piece, you write the next; "Check my reserve()" checks only yours
//   Solo      the real interview: your code, the tests, a clock
const MODES = [
  ['watch', 'Watch'],
  ['together', 'Together'],
  ['solo', 'Solo'],
];
const defaultMode = (level) =>
  level === 'kid' ? 'watch' : level === 'engineer' ? 'solo' : 'together';

/**
 * @param {{ lesson: any, rec?: any, setRec: (patch: any) => void, getCode: () => string,
 *   setCode: (code: string) => void, setWho?: (who: any) => void, pyReady?: boolean, level?: string,
 *   onLearn?: (skill: string, kind: 'shaky' | 'solid', what?: string, at?: any) => void,
 *   shaky?: (skill: string) => boolean }} props
 */
export function RoundPanel({
  lesson,
  rec,
  setRec,
  getCode,
  setCode,
  setWho,
  pyReady,
  level,
  onLearn,
  shaky,
}) {
  const round = roundById(lesson.round);
  const passed = round ? passedOf(rec, round) : [];
  const firstOpen = passed.findIndex((p) => !p);
  const [k, setK] = useState(() => rec?.k ?? Math.max(0, firstOpen));
  const mode = rec?.mode || defaultMode(level);
  const at = rec?.turn?.[k] ?? -1; // -1: the part's start · 0…: a turn · turns.length: every piece is in
  const [res, setRes] = useState(null); // the last check: { tests, error, mine?: name }
  const [busy, setBusy] = useState(false);
  const [stuck, setStuck] = useState(0); // how much help you've asked for on this step
  const [open, setOpen] = useState(null); // 'brief' | 'plan' | 'basics' | 'help' | null
  const [picked, setPicked] = useState({});
  const [misses, setMisses] = useState(0); // failed checks on this step
  const [helped, setHelped] = useState(0); // how often this part needed help (for what to suggest next)
  const [usedHelp, setUsedHelp] = useState(false); // Solo: opened "I'm stuck"
  const [, tick] = useState(0);
  const timer = useRef(null);
  const run = rec?.clock || { at: null, banked: 0 };
  useEffect(() => {
    clearInterval(timer.current);
    if (run.at) timer.current = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(timer.current);
  }, [run.at]);
  // a new step starts clean
  useEffect(() => {
    setRes(null);
    setStuck(0);
    setMisses(0);
  }, [k, at, mode]);
  useEffect(() => {
    setOpen(null);
    setPicked({});
    setHelped(0);
    setUsedHelp(false);
  }, [k, mode]);
  // the editor marks who wrote what
  const turns = round?.parts[k]?.turns || [];
  useEffect(() => {
    if (!round || mode === 'solo' || at < 0) return setWho?.(null);
    const upTo = turns.slice(0, Math.min(at + 1, turns.length));
    const bentos = (t) => mode === 'watch' || t.who === 'bento' || rec?.wrote?.[k]?.[t.m];
    setWho?.({
      bento: upTo.filter(bentos).map((t) => t.m),
      you: upTo.filter((t) => !bentos(t)).map((t) => t.m),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follows the step
  }, [k, at, mode, round?.id]);
  if (!round) return null;

  const part = round.parts[k];
  const total = checksUpTo(round, k).length;
  const spent = run.banked + (run.at ? (Date.now() - run.at) / 1000 : 0);
  const unlocked = (i) => i === 0 || passed[i - 1] || rec?.drilled?.[i];
  const order = orderOf(round, k);
  const turn = turns[at];
  const yours = mode === 'together' && turn?.who === 'you';
  const where = { round: round.id, k };
  // what you found tricky before gets its nudge straight away; so does a third try
  const tricky = yours && !!shaky?.(turn.skill);
  const autoNudge = yours && (tricky || misses >= 2);
  const learn = (skill, kind, what) => {
    onLearn?.(skill, kind, what, where);
    if (kind === 'shaky') setHelped((h) => h + 1);
  };

  const setAt = (n, extra = {}) => setRec({ turn: { ...(rec?.turn || {}), [k]: n }, ...extra });
  const go = (i) => {
    setK(i);
    setRec({ k: i });
  };
  const goNext = (m) => {
    setK(k + 1);
    setRec({ k: k + 1, mode: m, turn: { ...(rec?.turn || {}), [k + 1]: -1 } });
  };
  const setMode = (m) => {
    setRec({ mode: m, turn: { ...(rec?.turn || {}), [k]: -1 } });
  };
  // move to turn n: Bento's pieces go in; your piece gets room to write it
  const enter = (n, code = getCode()) => {
    const t = turns[n];
    if (t && (mode === 'watch' || t.who === 'bento'))
      code = putMethod(code, t.m, methodOf(part.solution, t.m), order);
    else if (t && methodOf(code, t.m) == null)
      code = putMethod(code, t.m, stubOf(methodOf(part.solution, t.m)), order);
    setCode(code);
    setAt(n);
  };
  const start = () => {
    if (mode === 'solo') {
      // your own code carries on from a part you did on your own; otherwise you start from Bento's part before
      if (!(k > 0 && rec?.by?.solo?.[k - 1])) setCode(startOf(round, k));
      if (!run.at) setRec({ clock: { at: Date.now(), banked: run.banked } });
      return setAt(0);
    }
    enter(0, startOf(round, k));
  };
  const check = async (code, mine) => {
    setBusy(true);
    setRes(null);
    const all = checksUpTo(round, k);
    const r = await runCode('python', 'checks', code, {
      checks: all.map((c) => ({ code: c.code })),
    });
    const tests = all.map((c, i) => ({
      ...c,
      ok: !!r.tests?.[i]?.ok,
      got: r.tests?.[i]?.got || (r.error ? r.error.msg : 'didn’t run'),
    }));
    setBusy(false);
    setRes({ tests, error: r.tests ? null : r.error, mine });
    return tests.every((x) => x.ok);
  };
  const checkMine = async () => {
    const code = yourPieceIn(round, k, getCode(), turn.m);
    if (code == null)
      return setRes({
        tests: [],
        error: {
          msg: `Can’t find ${turn.m}() in the editor. Keep its first line: def ${turn.m}(…):`,
        },
        mine: turn.m,
      });
    if (await check(code, turn.m)) {
      // how it went, for next time: help or several tries mean it's shaky; quick and alone means solid
      if (misses >= 2 || stuck > 0)
        learn(turn.skill, 'shaky', `writing ${turn.m}() in ${round.title}`);
      else if (misses <= 1) learn(turn.skill, 'solid');
    } else setMisses((f) => f + 1);
  };
  const checkAll = async () => {
    if (await check(getCode())) {
      if (mode === 'solo' && !rec?.by?.solo?.[k]) {
        if (usedHelp)
          learn(part.skills[0], 'shaky', `Part ${k + 1} of ${round.title}, on your own`);
        else part.skills.forEach((sk) => learn(sk, 'solid'));
      }
      if (!rec?.by?.[mode]?.[k])
        setRec({
          passed: { ...(rec?.passed || {}), [k]: true },
          by: { ...(rec?.by || {}), [mode]: { ...(rec?.by?.[mode] || {}), [k]: true } },
          splits: { ...(rec?.splits || {}), [k]: Math.round(spent) },
          turn: { ...(rec?.turn || {}), [k]: Math.max(at, turns.length) },
          ...(k === round.parts.length - 1 && run.at ? { clock: { at: null, banked: spent } } : {}),
        });
    }
  };
  const writeIt = () => {
    learn(turn.skill, 'shaky', `writing ${turn.m}() in ${round.title}`);
    const code = putMethod(getCode(), turn.m, methodOf(part.solution, turn.m), order);
    setRec({
      wrote: { ...(rec?.wrote || {}), [k]: { ...(rec?.wrote?.[k] || {}), [turn.m]: true } },
    });
    enter(at + 1, code);
  };

  const ok = res && !res.error && res.tests.length && res.tests.every((x) => x.ok);
  const fails = res ? res.tests.filter((x) => !x.ok) : [];
  // done in this mode: watching a part doesn't mean you've done it on your own
  const done = !!rec?.by?.[mode]?.[k] && at >= (mode === 'solo' ? 0 : turns.length);
  const big = (label, onClick, disabled) => (
    <button className="rd2-big" onClick={onClick} disabled={busy || disabled}>
      {busy ? 'Checking…' : label}
    </button>
  );
  const needsPy = !pyReady && 'Starting Python…';

  // ── the card: where you are, and the one thing to do
  let card;
  if (done) {
    card = (
      <div className="rd2-card ok">
        <div className="rd2-kick ok">✓ Part {k + 1} done</div>
        <h2>{k < round.parts.length - 1 ? 'On to the next part' : 'You finished the round'}</h2>
        <p>
          {k < round.parts.length - 1
            ? `Part ${k + 2} adds a requirement to the same code: ${round.parts[k + 1].goal.replace(/`/g, '')}`
            : mode === 'solo'
              ? `All ${round.parts.length} parts, in ${clock(spent)}.`
              : 'Next, try it in Solo: your own code, the tests and a clock.'}
        </p>
        {k < round.parts.length - 1
          ? big(`Part ${k + 2}: ${round.parts[k + 1].t} →`, () => go(k + 1))
          : mode === 'solo'
            ? big('Again, from a blank file', () => {
                setCode(blankAt(round, 0));
                setRec({ k: 0, clock: { at: Date.now(), banked: 0 }, turn: {} });
                setK(0);
              })
            : big('Try it in Solo →', () => {
                setRec({ mode: 'solo', k: 0, turn: {}, clock: { at: null, banked: 0 } });
                setK(0);
              })}
        {mode !== 'solo' && (
          <div className="rd2-links">
            {k < round.parts.length - 1 && mode === 'together' && helped >= 2 ? (
              <button onClick={() => goNext('watch')}>
                That took some help. Watch Part {k + 2} first?
              </button>
            ) : k < round.parts.length - 1 && mode === 'together' && helped === 0 ? (
              <button onClick={() => goNext('solo')}>
                That went smoothly. Try Part {k + 2} on your own?
              </button>
            ) : (
              <button onClick={() => setMode(mode === 'watch' ? 'together' : 'solo')}>
                Try Part {k + 1} {mode === 'watch' ? 'with Bento, taking turns' : 'on your own'}
              </button>
            )}
          </div>
        )}
      </div>
    );
  } else if (at < 0) {
    card = (
      <div className="rd2-card">
        <div className="rd2-kick">
          Part {k + 1} of {round.parts.length}
        </div>
        <h2>{part.t}</h2>
        <p>
          <Md text={part.goal} />
        </p>
        {big(
          needsPy && mode === 'solo'
            ? needsPy
            : mode === 'watch'
              ? '▶ Watch Bento write it'
              : mode === 'together'
                ? 'Start: Bento writes the first piece'
                : `▶ Start (${round.mins}-minute clock)`,
          start,
          mode === 'solo' && !pyReady,
        )}
        {mode !== 'solo' && k > 0 && (
          <p className="rd2-fine">Starts from Bento’s Part {k}, so the pieces fit.</p>
        )}
        <div className="rd2-links">
          <button
            onClick={() => setOpen(open === 'brief' ? null : 'brief')}
            aria-expanded={open === 'brief'}
          >
            Read the full brief
          </button>
          <button
            onClick={() => setOpen(open === 'plan' ? null : 'plan')}
            aria-expanded={open === 'plan'}
          >
            Plan it first ({part.think.length} questions)
          </button>
          {k === 0 && (
            <button
              onClick={() => setOpen(open === 'basics' ? null : 'basics')}
              aria-expanded={open === 'basics'}
            >
              What this rests on
            </button>
          )}
        </div>
      </div>
    );
  } else if (mode === 'solo') {
    card = (
      <div className={`rd2-card ${ok ? 'ok' : ''}`}>
        <div className="rd2-kick">
          Part {k + 1} of {round.parts.length} · on your own
        </div>
        <h2>{part.t}</h2>
        <p>
          <Md text={part.goal} />
        </p>
        <Result res={res} fails={fails} total={total} />
        {big(
          needsPy || (res ? '▶ Run the tests again' : `▶ Run the tests (${total})`),
          checkAll,
          !pyReady,
        )}
        <div className="rd2-links">
          <button
            onClick={() => setOpen(open === 'brief' ? null : 'brief')}
            aria-expanded={open === 'brief'}
          >
            Read the full brief
          </button>
          <button
            onClick={() => {
              setUsedHelp(true);
              setOpen(open === 'help' ? null : 'help');
            }}
            aria-expanded={open === 'help'}
          >
            I’m stuck
          </button>
        </div>
      </div>
    );
  } else if (at >= turns.length) {
    card = (
      <div className={`rd2-card ${ok ? 'ok' : ''}`}>
        <div className="rd2-kick">Every piece is in</div>
        <h2>Run all of Part {k + 1}’s tests</h2>
        <p>
          The {total} tests check the whole class together
          {k > 0 ? ', and that the earlier parts still work' : ''}.
        </p>
        <Result res={res} fails={fails} total={total} />
        {big(
          needsPy || (res ? '▶ Run them again' : `▶ Run all ${total} tests`),
          checkAll,
          !pyReady,
        )}
      </div>
    );
  } else if (yours) {
    const worked = ok && res?.mine === turn.m;
    card = (
      <div className={`rd2-card you ${worked ? 'ok' : ''}`}>
        <div className={`rd2-kick ${worked ? 'ok' : 'you'}`}>
          {worked ? '✓ It works' : 'Your turn'}
        </div>
        <h2>
          {worked ? '' : 'Write '}
          <code>{turn.m}()</code>
        </h2>
        <p>
          <Md text={turn.note} />
        </p>
        {(stuck > 0 || autoNudge) && turn.nudge && !worked && (
          <div className="rd2-nudge">
            {stuck === 0 && (
              <span className="rd2-why-nudge">
                {tricky
                  ? 'This kind of thing was tricky last time, so here’s a nudge. '
                  : 'A nudge: '}
              </span>
            )}
            <Md text={turn.nudge} />
          </div>
        )}
        {!worked && res && (
          <div className="rd2-not">
            {res.error ? (
              res.error.msg
            ) : (
              <>
                <b>Not yet:</b> “{fails[0]?.name}”. <span>{fails[0]?.got}</span>
                {fails.length > 1 && <em> ({fails.length - 1} more)</em>}
              </>
            )}
          </div>
        )}
        {worked
          ? big(
              at + 1 < turns.length ? `Next: ${turns[at + 1].m}() →` : 'Next: run all the tests →',
              () => enter(at + 1),
            )
          : big(needsPy || `Check my ${turn.m}()`, checkMine, !pyReady)}
        {!worked && (
          <div className="rd2-links">
            {!(autoNudge && stuck === 0) && (
              <button onClick={() => setStuck((s) => s + 1)} disabled={stuck > 0 && !turn.nudge}>
                {stuck ? 'Still stuck? Let Bento write it ↓' : 'I’m stuck'}
              </button>
            )}
            <button onClick={writeIt}>Bento, write this one</button>
          </div>
        )}
      </div>
    );
  } else {
    card = (
      <div className="rd2-card bento">
        <div className="rd2-kick bento">{mode === 'watch' ? 'Bento writes' : 'Bento wrote'}</div>
        <h2>
          <code>{turn.m}()</code>
        </h2>
        <p>
          <Md text={turn.note} />
        </p>
        {big(
          at + 1 < turns.length
            ? `Got it. Next: ${turns[at + 1].m}() →`
            : 'Got it. Now run the tests →',
          () => enter(at + 1),
        )}
      </div>
    );
  }

  return (
    <div className="rd2 fade-in">
      <div className="rd2-top">
        <div className="rd2-where">
          <b>{round.title}</b>
          <span className="rd2-dots" role="tablist" aria-label="Parts">
            {round.parts.map((p, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === k}
                aria-label={`Part ${i + 1}: ${p.t}${passed[i] ? ', done' : unlocked(i) ? '' : ', locked'}`}
                title={unlocked(i) ? `Part ${i + 1}: ${p.t}` : 'Locked: finish the part before'}
                className={`${i === k ? 'on' : ''} ${passed[i] ? 'done' : ''}`}
                disabled={!unlocked(i)}
                onClick={() => go(i)}
              />
            ))}
          </span>
        </div>
        <div className="rd2-modes" role="radiogroup" aria-label="How you want to do it">
          {MODES.map(([m, name]) => (
            <button
              key={m}
              role="radio"
              aria-checked={mode === m}
              className={mode === m ? 'on' : ''}
              onClick={() => setMode(m)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {mode !== 'solo' && at >= 0 && (
        <div className="rd2-trail">
          {turns.map((t, i) => {
            const by =
              mode === 'watch' || t.who === 'bento' || rec?.wrote?.[k]?.[t.m] ? 'bento' : 'you';
            return (
              <div key={t.m} className={`${by} ${i === at ? 'now' : i < at ? 'did' : 'later'}`}>
                <code>{t.m}()</code>
                <small>{by === 'bento' ? 'Bento' : 'You'}</small>
              </div>
            );
          })}
        </div>
      )}

      {card}

      {mode === 'solo' && run.at != null && at >= 0 && (
        <button
          className="rd2-clock"
          onClick={() =>
            setRec({
              clock: run.at ? { at: null, banked: spent } : { at: Date.now(), banked: run.banked },
            })
          }
        >
          {run.at ? '⏸' : '▶'} {clock(round.mins * 60 - spent)} left
        </button>
      )}

      {open === 'brief' && (
        <div className="rd2-drawer">
          <Md text={part.md} />
          <div className="rd2-api">
            {part.api.map((a) => (
              <code key={a}>{a}</code>
            ))}
          </div>
        </div>
      )}
      {open === 'basics' && (
        <div className="rd2-drawer">
          {basicsOf(round).map((b, i) => (
            <p key={i}>
              <Md text={b} />
            </p>
          ))}
          <p className="rd2-src">
            <Md text={`*${round.where}*`} />
          </p>
        </div>
      )}
      {open === 'plan' && (
        <div className="rd2-drawer plan">
          <Think
            part={part}
            picked={picked}
            onPick={(i, j) => {
              setPicked((p) => ({ ...p, [i]: j }));
              if (j !== part.think[i].ok)
                learn(part.skills[0], 'shaky', `planning Part ${k + 1} of ${round.title}`);
            }}
          />
        </div>
      )}
      {open === 'help' && (
        <Help round={round} k={k} setCode={setCode} setRec={setRec} rec={rec} setK={setK} />
      )}
    </div>
  );
}

// what the last run said, in one line (and the first failing test, so you know where to look)
function Result({ res, fails, total }) {
  if (!res) return null;
  if (res.error) return <div className="rd2-not">{res.error.msg}</div>;
  if (!fails.length) return <div className="rd2-pass">✓ All {total} tests pass</div>;
  return (
    <div className="rd2-not">
      <b>
        {fails.length} of {total} tests fail.
      </b>{' '}
      First: “{fails[0].name}”. <span>{fails[0].got}</span>
    </div>
  );
}

// Solo's "I'm stuck": a hint at a time, the solution (asked twice), or a blank file at any part
function Help({ round, k, setCode, setRec, rec, setK }) {
  const part = round.parts[k];
  const [hint, setHint] = useState(1);
  const [sol, setSol] = useState(0);
  return (
    <div className="rd2-drawer">
      <ol className="rd2-hints">
        {part.hints.slice(0, hint).map((h, i) => (
          <li key={i}>
            <Md text={h} />
          </li>
        ))}
      </ol>
      <div className="rd2-links left">
        {hint < part.hints.length && (
          <button onClick={() => setHint((h) => h + 1)}>Another hint</button>
        )}
        <button onClick={() => setSol((s) => Math.min(2, s + 1))} disabled={sol === 2}>
          {sol === 0 ? 'Show a solution' : sol === 1 ? 'Sure? Press again' : 'Solution below'}
        </button>
        <span className="rd2-sep" />
        {round.parts.map((p, i) => (
          <button
            key={i}
            onClick={() => {
              setCode(blankAt(round, i));
              setRec({
                k: i,
                drilled: { ...(rec?.drilled || {}), [i]: true },
                clock: { at: Date.now(), banked: 0 },
              });
              setK(i);
            }}
          >
            {i === 0 ? 'Blank file at Part 1' : `Part ${i + 1}`}
          </button>
        ))}
      </div>
      {sol === 2 && (
        <div className="rd-sol">
          <div className="rd-sol-h">
            <b>One way to write Part {k + 1}</b>
            <button className="chip" onClick={() => setCode(part.solution)}>
              Put it in the editor
            </button>
          </div>
          <pre>
            <code>{part.solution}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

// "Plan it first": one question at a time, as options you pick; picking shows why, right or wrong
export function Think({ part, picked, onPick }) {
  const shown = part.think.findIndex((_, i) => picked[i] == null);
  const upTo = shown < 0 ? part.think.length : shown + 1;
  return part.think.slice(0, upTo).map((q, i) => (
    <div key={i} className="rd-q">
      <p className="rd-qq">
        <Md text={q.q} />
      </p>
      <div className="rd-a" role="radiogroup">
        {q.a.map((a, j) => {
          const state =
            picked[i] == null ? '' : j === q.ok ? 'right' : picked[i] === j ? 'wrong' : 'dim';
          return (
            <button
              key={j}
              role="radio"
              aria-checked={picked[i] === j}
              className={`rd-opt ${state}`}
              disabled={picked[i] != null}
              onClick={() => onPick(i, j)}
            >
              <i aria-hidden="true">{state === 'right' ? '✓' : state === 'wrong' ? '✗' : ''}</i>
              <span>
                <Md text={a} />
              </span>
            </button>
          );
        })}
      </div>
      {picked[i] != null && (
        <div className={`rd-why ${picked[i] === q.ok ? 'right' : 'wrong'}`}>
          <b>{picked[i] === q.ok ? 'Yes.' : 'Not quite.'}</b> <Md text={q.why} />
        </div>
      )}
    </div>
  ));
}
