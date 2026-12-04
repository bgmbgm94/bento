// Inside a puzzle lesson: the mission card (three stars), the race against the obvious and clever ways, the ladder
// from 10 items to a billion, and what comes after it is solved. The Practice page itself is ui/Puzzles.jsx.
import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  puzzleById,
  codeParts,
  codeOf,
  fitScale,
  tierOf,
  humanTime,
  fmtN,
  DEFAULT_RUNGS,
} from '../puzzles.js';
import { ideaById } from '../ideas.js';
import { run as runCode } from '../runtime/runner.js';
import Md from './Md.jsx';
import { Think } from './Rounds.jsx';
import { THINK } from '../think.js';
import {} from './PatternArt.jsx';

const starsOf = (rec) => (rec?.s || []).filter(Boolean).length;

// Measurements of the obvious and clever ways, kept for the session (they don't change)
const baseline = new Map();
async function measure(puzzle, code) {
  const result = await runCode('python', 'scale', code, {
    setup: puzzle.setup,
    call: puzzle.call,
    ns: puzzle.ns || null,
    fresh: !!puzzle.fresh,
  });
  if (result.error && !result.scale) return { error: result.error.msg };
  return {
    pts: result.scale.pts,
    crash: result.scale.crash,
    fit: fitScale(result.scale.pts, puzzle.target),
  };
}
async function measureBase(p, which) {
  const k = `${p.id}:${which}`;
  if (!baseline.has(k)) baseline.set(k, measure(p, codeOf(codeParts(p, which))));
  return baseline.get(k);
}

export function PuzzlePanel({
  lesson,
  rec,
  getCode,
  setPuzzleCode,
  onResult,
  pyReady,
  onOpenUrl,
  foot,
}) {
  const puzzle = puzzleById(lesson.puzzle);
  const [phase, setPhase] = useState(null); // null | { lane } | 'done'
  const [res, setRes] = useState(null);
  const [party, setParty] = useState(0);
  const [think, setThink] = useState(false);
  const [picked, setPicked] = useState({});
  useEffect(() => {
    setPhase(null);
    setRes(null);
    setThink(false);
    setPicked({});
  }, [lesson.id]);
  if (!puzzle) return null;
  const stars = rec?.s || [];
  const check = async () => {
    const code = getCode?.() ?? lesson.work ?? lesson.code;
    setRes(null);
    setPhase({ lane: 'tests' });
    const testRun = await runCode('python', 'tests', code, {
      fn: puzzle.fn,
      cases: puzzle.tests.map(([args, expect]) => ({ args, expect })),
    });
    const gremlin = await runCode('python', 'tests', code, {
      fn: puzzle.fn,
      cases: puzzle.gremlins.map(([, args, expect]) => ({ args, expect })),
    });
    const tests =
      testRun.tests ||
      puzzle.tests.map(() => ({ ok: false, got: testRun.error?.msg || 'didn’t run' }));
    const grem =
      gremlin.tests ||
      puzzle.gremlins.map(() => ({ ok: false, got: gremlin.error?.msg || 'didn’t run' }));
    const works = tests.every((x) => x.ok);
    const lanes = {};
    if (puzzle.startWorks) {
      setPhase({ lane: 'obvious' });
      lanes.obvious = await measureBase(puzzle, 'start');
    }
    setPhase({ lane: 'yours' });
    const same = puzzle.startWorks && code.trim() === codeOf(codeParts(puzzle, 'start')).trim();
    lanes.yours = !works ? { skipped: true } : same ? lanes.obvious : await measure(puzzle, code);
    setPhase({ lane: 'clever' });
    lanes.clever = await measureBase(puzzle, 'fast');
    const scales =
      works &&
      !lanes.yours.crash &&
      !lanes.yours.error &&
      lanes.yours.fit &&
      lanes.yours.fit.tier <= tierOf(puzzle.target);
    const stars = [works, works && grem.every((x) => x.ok), !!scales];
    const result = { tests, grem, lanes, stars, same };
    setRes(result);
    setPhase('done');
    const before = starsOf(rec);
    onResult?.(puzzle.id, { s: stars, label: lanes.yours?.fit?.label });
    if (stars.every(Boolean) && before < 3) setParty((x) => x + 1);
  };
  const busy = phase && phase !== 'done';
  return (
    <div className="pz-card fade-in">
      <div className="pz-mission">
        {[
          ['✓', 'Works', `${puzzle.tests.length} tests pass`],
          ['👾', 'Gremlin-proof', `${puzzle.gremlins.length} hidden edge cases`],
          ['🚀', `Scales: ${puzzle.target}`, 'fast at a million'],
        ].map(([icon, label, sub], k) => (
          <Star
            key={k}
            on={res ? res.stars[k] : stars[k]}
            icon={icon}
            label={label}
            sub={res && !res.stars[k] && stars[k] ? 'earned before, not this time' : sub}
          />
        ))}
      </div>
      <div className="pz-modes">
        <button className="btn" disabled={busy || !pyReady} onClick={check}>
          {busy ? 'Checking…' : !pyReady ? 'Starting Python…' : res ? '▶ Check again' : '▶ Check'}
        </button>
        <button
          className="chip"
          onClick={() => setPuzzleCode(puzzle, 'blank')}
          title="Start from an empty function, like on LeetCode"
        >
          ⌨ Blank page
        </button>
        {puzzle.startWorks && (
          <button
            className="chip"
            onClick={() => setPuzzleCode(puzzle, 'start')}
            title="Put the obvious way back in the editor"
          >
            ↺ Obvious way
          </button>
        )}
        {THINK[puzzle.id] && (
          <button
            className={`chip${think ? ' on' : ''}`}
            onClick={() => setThink((x) => !x)}
            aria-expanded={think}
            title="A few questions that lead to the idea, before any code"
          >
            🧭 Think it through
          </button>
        )}
        {puzzle.lc && (
          <button
            className="link pz-lclink"
            onClick={() => onOpenUrl?.(`https://leetcode.com/problems/${puzzle.lc[1]}/`)}
            title="The same puzzle on LeetCode"
          >
            LeetCode #{puzzle.lc[0]} ↗
          </button>
        )}
      </div>
      {think && THINK[puzzle.id] && (
        <div className="pz-think">
          <Think
            part={{ think: THINK[puzzle.id] }}
            picked={picked}
            onPick={(i, j) => setPicked((p) => ({ ...p, [i]: j }))}
          />
        </div>
      )}
      {busy && <Race puzzle={puzzle} lane={phase.lane} />}
      {res && <Results puzzle={puzzle} result={res} />}
      {foot}
      {party > 0 && (
        <div className="confetti" key={party}>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
      )}
    </div>
  );
}

function Star({ on, icon, label, sub }) {
  return (
    <div className={`pz-star ${on ? 'on' : ''}`}>
      <span className="ps-i">{on ? icon : '☆'}</span>
      <div>
        <b>{label}</b>
        <span>{sub}</span>
      </div>
    </div>
  );
}

const LANES = [
  ['obvious', 'The obvious way'],
  ['yours', 'Your code'],
  ['clever', 'The clever way'],
];
function Race({ puzzle, lane }) {
  const order = ['tests', ...(puzzle.startWorks ? ['obvious'] : []), 'yours', 'clever'];
  const at = order.indexOf(lane);
  return (
    <div className="pz-race">
      <div className="mini-h">
        {lane === 'tests'
          ? 'running the tests and the gremlins…'
          : `racing on bigger and bigger inputs: ${fmtN((puzzle.ns || [16])[0])} → ${fmtN((puzzle.ns || [131072]).slice(-1)[0])}`}
      </div>
      {LANES.filter(([lane]) => order.includes(lane)).map(([k, label]) => {
        const i = order.indexOf(k);
        return (
          <div key={k} className={`pr-lane ${i < at ? 'done' : i === at ? 'now' : ''}`}>
            <span>{label}</span>
            <i>
              <b />
            </i>
            <em>{i < at ? '✓' : i === at ? 'timing…' : ''}</em>
          </div>
        );
      })}
    </div>
  );
}

function Results({ puzzle, result }) {
  const failed = result.tests.map((t, i) => [t, i]).filter(([t]) => !t.ok);
  return (
    <div className="pz-res">
      <div className="pz-checks">
        <div className={`pz-line ${result.stars[0] ? 'ok' : 'bad'}`}>
          <span>{result.stars[0] ? '✓' : '✗'}</span>
          {result.stars[0] ? (
            `All ${puzzle.tests.length} tests pass.`
          ) : (
            <>
              {failed.length} of {puzzle.tests.length} tests fail. First:{' '}
              <code>
                {puzzle.fn}({puzzle.tests[failed[0][1]][0].map((a) => JSON.stringify(a)).join(', ')}
                )
              </code>{' '}
              should be <code>{JSON.stringify(puzzle.tests[failed[0][1]][1])}</code>, got{' '}
              <code>{String(failed[0][0].got).slice(0, 80)}</code>
            </>
          )}
        </div>
        <div className="pz-grem">
          {puzzle.gremlins.map(([label, args, want], i) => {
            const gremlin = result.grem[i];
            return (
              <div
                key={i}
                className={`gr ${gremlin.ok ? 'ok' : 'bad'}`}
                title={
                  gremlin.ok
                    ? 'caught'
                    : `${puzzle.fn}(${args.map((a) => JSON.stringify(a)).join(', ')}) should be ${JSON.stringify(want)}, got ${gremlin.got}`
                }
              >
                <span>{gremlin.ok ? '🪤' : '👾'}</span>
                <b>{label}</b>
                {!gremlin.ok && (
                  <em>
                    got {String(gremlin.got).slice(0, 40)}, wanted{' '}
                    {JSON.stringify(want).slice(0, 40)}
                  </em>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <Ladder puzzle={puzzle} lanes={result.lanes} />
    </div>
  );
}

// The scale ladder: measured on this Mac, then extrapolated with the measured Big-O
function Ladder({ puzzle, lanes }) {
  const rungs = useMemo(() => {
    if (puzzle.rungs) return puzzle.rungs;
    const rs = [...DEFAULT_RUNGS];
    if (puzzle.big && !rs.some(([n]) => n === puzzle.big))
      rs.push([puzzle.big, '🧩', 'LeetCode’s biggest']);
    return rs.sort((a, b) => a[0] - b[0]);
  }, [puzzle]);
  const rows = LANES.filter(([k]) => lanes[k]).map(([k, label]) => ({ k, label, ...lanes[k] }));
  const at = (row, N) =>
    row.crash && N >= row.crash.n
      ? { t: 'crashes', e: '💥', c: 5, crash: true }
      : row.fit
        ? humanTime(row.fit.at(N))
        : null;
  const mine = lanes.yours;
  const ob = lanes.obvious;
  const cl = lanes.clever;
  const cap = 1e6 > rungs[rungs.length - 1][0] ? rungs[rungs.length - 1][0] : 1e6;
  const sentence = (() => {
    if (mine?.skipped) return 'Make the tests pass first, then Bento will race your code.';
    if (mine?.crash)
      return (
        <>
          Your code crashed at n = {fmtN(mine.crash.n)}: <code>{mine.crash.msg.slice(0, 90)}</code>.{' '}
          {/Recursion/i.test(mine.crash.msg)
            ? 'Too many nested calls: try your own queue or loop instead.'
            : ''}
        </>
      );
    if (!mine?.fit) return null;
    const y = mine.fit.at(cap);
    const vs = ob?.fit && !ob.crash ? ob.fit.at(cap) / y : null;
    if (lanes.yours === lanes.obvious)
      return (
        <>
          At {fmtN(cap)}, the obvious way would take <b>{humanTime(y).t}</b>
          {cl?.fit ? (
            <>
              ; the clever way, <b>{humanTime(cl.fit.at(cap)).t}</b>
            </>
          ) : (
            ''
          )}
          . Can you close the gap?
        </>
      );
    if (ob?.crash)
      return (
        <>
          The obvious way crashes at n = {fmtN(ob.crash.n)}. Yours handles {fmtN(cap)} in{' '}
          <b>{humanTime(y).t}</b>.
        </>
      );
    return (
      <>
        At {fmtN(cap)}, your code would take <b>{humanTime(y).t}</b>
        {vs && vs > 3 ? (
          <>
            ; the obvious way, <b>{humanTime(ob.fit.at(cap)).t}</b> (
            {Math.round(vs).toLocaleString()}× slower)
          </>
        ) : (
          ''
        )}
        .
      </>
    );
  })();
  return (
    <div className="ladder">
      <div className="ld-h">
        <span className="mini-h">🚀 scale it up</span>
        <span className="muted small">
          measured on this Mac, then stretched with each curve’s Big-O
        </span>
      </div>
      <div
        className="ld-grid"
        style={{ gridTemplateColumns: `minmax(92px, 1.1fr) repeat(${rows.length}, 1fr)` }}
      >
        <div />
        {rows.map((row) => (
          <div key={row.k} className={`ld-row ${row.k}`}>
            <b>{row.label}</b>
            <span>
              {row.skipped
                ? 'needs green tests'
                : row.error
                  ? 'didn’t run'
                  : row.crash
                    ? `💥 at ${fmtN(row.crash.n)}`
                    : row.fit
                      ? `≈ ${row.fit.label}`
                      : ''}
            </span>
          </div>
        ))}
        {rungs.map(([rung, icon, label]) => (
          <Fragment key={rung}>
            <div className={`ld-col ${label.includes('LeetCode') ? 'lc' : ''}`}>
              <span className="ld-e">{icon}</span>
              <div>
                <b>{fmtN(rung)}</b>
                <span>{label}</span>
              </div>
            </div>
            {rows.map((row) => {
              const h = row.skipped ? null : at(row, rung);
              const tle =
                label.includes('LeetCode') && h && !h.crash && row.fit && row.fit.at(rung) > 1;
              return (
                <div key={row.k} className={`ld-cell c${h?.c ?? 'x'}`}>
                  {h ? (
                    <>
                      <span>{h.e}</span>
                      {h.t}
                    </>
                  ) : (
                    '·'
                  )}
                  {tle && <em className="tle">Time Limit Exceeded</em>}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
      <Curves rows={rows} />
      {sentence && <div className="ld-say">{sentence}</div>}
    </div>
  );
}

// What was actually measured: time per call vs n, log–log
function Curves({ rows }) {
  const all = rows.flatMap((r) => r.pts || []);
  if (all.length < 2) return null;
  const width = 520,
    height = 120,
    pad = { l: 44, r: 10, t: 8, b: 20 };
  const lin = rows.some(
    (r) => r.pts?.length > 2 && r.pts[1][0] - r.pts[0][0] === r.pts[2][0] - r.pts[1][0],
  );
  const xs = all.map((q) => q[0]),
    ts = all.map((q) => Math.max(q[1], 1e-7));
  const fx = (n) => (lin ? n : Math.log2(n)),
    x0 = Math.min(...xs.map(fx)),
    x1 = Math.max(...xs.map(fx));
  const y0 = Math.log10(Math.min(...ts)),
    y1 = Math.log10(Math.max(...ts));
  const xAt = (n) => pad.l + ((fx(n) - x0) / Math.max(1e-9, x1 - x0)) * (width - pad.l - pad.r);
  const yAt = (t) =>
    height -
    pad.b -
    ((Math.log10(Math.max(t, 1e-7)) - y0) / Math.max(0.5, y1 - y0)) * (height - pad.t - pad.b);
  const lab = (t) =>
    t < 1e-3
      ? `${(t * 1e6).toFixed(0)}µs`
      : t < 1
        ? `${(t * 1e3).toFixed(t < 0.01 ? 1 : 0)}ms`
        : `${t.toFixed(1)}s`;
  return (
    <svg
      className="ld-curves"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={rows
        .filter((r) => r.pts?.length)
        .map(
          (r) =>
            `${r.label || r.k}: ${r.pts.map(([n, s]) => `n=${fmtN(n)} ${lab(s)}`).join(', ')}${r.crash ? ', then crashed' : ''}`,
        )
        .join('. ')}
    >
      {[Math.min(...ts), Math.max(...ts)].map((t, i) => (
        <text key={i} x={pad.l - 6} y={yAt(t) + 4} textAnchor="end">
          {lab(t)}
        </text>
      ))}
      <text x={pad.l} y={height - 5}>
        n = {fmtN(Math.min(...xs))}
      </text>
      <text x={width - pad.r} y={height - 5} textAnchor="end">
        {fmtN(Math.max(...xs))} →
      </text>
      {rows.map(
        (row) =>
          row.pts?.length > 0 && (
            <g key={row.k} className={`lc-${row.k}`}>
              <polyline points={row.pts.map(([n, t]) => `${xAt(n)},${yAt(t)}`).join(' ')} />
              {row.pts.map(([n, t]) => (
                <circle key={n} cx={xAt(n)} cy={yAt(t)} r="2.6">
                  <title>{`n = ${fmtN(n)}: ${lab(t)} per call`}</title>
                </circle>
              ))}
              {row.crash && (
                <text
                  x={Math.min(width - 20, xAt(row.pts[row.pts.length - 1]?.[0] || xs[0]) + 8)}
                  y={yAt(row.pts[row.pts.length - 1]?.[1] || ts[0]) + 4}
                  className="boom"
                >
                  💥
                </text>
              )}
            </g>
          ),
      )}
    </svg>
  );
}

// After the story: the solution, and where this puzzle lives at real scale
export function PuzzleEnd({ lesson, rec, setPuzzleCode, onIdea, onOpenAt, onOpenUrl, onSeen }) {
  const puzzle = puzzleById(lesson.puzzle);
  const [sure, setSure] = useState(false);
  if (!puzzle) return null;
  const idea = puzzle.scale?.idea ? ideaById[puzzle.scale.idea] : null;
  const real = puzzle.scale?.real;
  return (
    <div className="pz-end fade-in">
      <div className="pz-reveal">
        {!rec?.seen ? (
          <button
            className="try"
            onClick={() => {
              if (!sure) return setSure(true);
              setPuzzleCode(puzzle, 'fast');
              onSeen?.(puzzle.id);
            }}
          >
            <span className="try-i">🔓</span>
            {sure
              ? 'Sure? The hints above might get you there. Click again to see it.'
              : 'Show me a clever solution'}
          </button>
        ) : (
          <button className="try" onClick={() => setPuzzleCode(puzzle, 'fast')}>
            <span className="try-i">🔓</span>Load the clever solution again
          </button>
        )}
      </div>
      <div className="pz-scale">
        <div className="mini-h">🌍 when n is bigger than one computer</div>
        <p>
          <Md text={puzzle.scale?.text || ''} />
        </p>
        <div className="pz-scale-acts">
          {idea && (
            <button className="idea-src strong" onClick={() => onIdea(idea)}>
              ⬡ Clever idea: <b>{idea.title}</b>
            </button>
          )}
          {real &&
            (real.repo ? (
              <button className="idea-src" onClick={() => onOpenAt(real.repo, real.file)}>
                ◈ Real code: <b>{real.label}</b>
              </button>
            ) : (
              <button className="idea-src" onClick={() => onOpenUrl(real.url)}>
                Real code: <b>{real.label}</b> ↗
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
