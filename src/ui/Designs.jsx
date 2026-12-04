// System design (src/designs.js): the shelf on Practice, and the studio a design opens in. The studio is a live diagram
// (dots flowing along the links) and one card with one big button: break it, see what goes wrong, pick the move that
// fixes it, watch the diagram grow. At the end, the design in five lines, the way you'd say it in an interview.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { DESIGNS, FORCES, diagramAt, forceById, nodeWidth } from '../designs.js';
import { ideaById } from '../ideas.js';
import Md from './Md.jsx';
import { useShare } from './Daily.jsx';
import { used } from '../web.js';

export function DesignShelf({ progress, onOpen, onIdea }) {
  const [force, setForce] = useState(null);
  const done = progress.designs || {};
  const f = force && forceById(force);
  return (
    <section className="ds-shelf" aria-label="System design">
      <div className="rd-shelf-h">
        <b>System design</b>
        <span>Start simple, break it on purpose, fix it. Every design answers six forces.</span>
      </div>
      <div className="ds-forces" role="tablist" aria-label="The six forces">
        {FORCES.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={force === x.id}
            className={`ds-force ${force === x.id ? 'on' : ''}`}
            onClick={() => setForce(force === x.id ? null : x.id)}
          >
            <i aria-hidden="true">{x.icon}</i>
            {x.name}
          </button>
        ))}
      </div>
      {f && (
        <div className="ds-force-open fade-in" role="tabpanel">
          <b>{f.line}</b>
          <ul>
            {f.moves.map(([m, idea]) => (
              <li key={m}>
                {m}
                {idea && ideaById[idea] && (
                  <button className="link" onClick={() => onIdea?.(ideaById[idea])}>
                    {ideaById[idea].company} ↗
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="rd-cards">
        {DESIGNS.map((d) => (
          <button key={d.id} className="rd-card ds-card" onClick={() => onOpen(d)}>
            <MiniDiagram design={d} />
            <b>{d.title}</b>
            <i>{d.hook}</i>
            <span className="rd-dots">
              <small>
                {done[d.id]?.done ? '✓ done' : `${d.breaks.length} breaks · ${d.mins} min`}
              </small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function MiniDiagram({ design }) {
  const { nodes, edges } = diagramAt(design, 0);
  return (
    <svg className="ds-mini" viewBox="0 0 100 56" aria-hidden="true">
      {edges.map(([a, b]) => (
        <line key={a + b} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
      ))}
      {Object.entries(nodes).map(([id, n]) => (
        <text key={id} x={n.x} y={n.y + 3} textAnchor="middle">
          {n.icon}
        </text>
      ))}
    </svg>
  );
}

// the live diagram: hurt parts pulse red and their links stop; parts added by the last fix pop in
function Diagram({ design, k, phase, brk }) {
  const { nodes, edges } = diagramAt(design, phase === 'fixed' ? k + 1 : k);
  const before = diagramAt(design, k).nodes;
  const hurtN = new Set(phase === 'broken' ? brk?.hurt?.nodes || [] : []);
  const hurtE = new Set(phase === 'broken' ? (brk?.hurt?.edges || []).map((e) => e.join('>')) : []);
  return (
    <svg
      className="ds-dia"
      viewBox="0 0 100 56"
      role="img"
      aria-label={`${design.title}: ${Object.values(nodes)
        .map((n) => n.label)
        .join(', ')}`}
    >
      {edges.map(([a, b], i) => {
        const A = nodes[a],
          B = nodes[b],
          hurt = hurtE.has(`${a}>${b}`),
          path = `M${A.x} ${A.y} L${B.x} ${B.y}`;
        return (
          <g key={`${a}>${b}`} className={`ds-edge ${hurt ? 'hurt' : ''}`}>
            <path d={path} />
            {hurt ? (
              <text
                x={(A.x + B.x) / 2}
                y={(A.y + B.y) / 2 + 1.4}
                textAnchor="middle"
                className="ds-x"
              >
                ✕
              </text>
            ) : (
              [0, 1].map((j) => (
                <circle key={j} r="0.9">
                  <animateMotion
                    dur="1.8s"
                    begin={`${(j * 0.9 + i * 0.27).toFixed(2)}s`}
                    repeatCount="indefinite"
                    path={path}
                  />
                </circle>
              ))
            )}
          </g>
        );
      })}
      {Object.entries(nodes).map(([id, n]) => {
        const w = nodeWidth(n.label);
        const fresh = phase === 'fixed' && !before[id];
        return (
          <g
            key={id}
            transform={`translate(${n.x} ${n.y})`}
            className={`ds-node ${hurtN.has(id) ? 'hurt' : ''} ${fresh ? 'fresh' : ''} ${n.added ? 'added' : ''}`}
          >
            <g className="ds-node-in">
              <rect x={-w / 2} y={-6} width={w} height={12} rx={3} />
              <text y={-0.4} textAnchor="middle" className="ds-ico">
                {n.icon}
              </text>
              <text y={4.1} textAnchor="middle" className="ds-lab">
                {n.label}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// 0..n-1, turned round by `by` (so the right move lands in a different place from break to break)
const mixed = (n, by) => [...Array(n).keys()].map((i) => (i + by) % n);

/** @param {any} props */
export function DesignStudio({ design, onClose, onDone, onIdea, onLearn, onWrong }) {
  const N = design.breaks.length;
  const [k, setK] = useState(0);
  const [phase, setPhase] = useState('intro'); // intro | calm | broken | fixed | done
  const [tried, setTried] = useState([]); // wrong options picked on this break
  const { copied, share } = useShare();
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  const brk = design.breaks[Math.min(k, N - 1)];
  const force = brk && forceById(brk.force);
  const right = brk?.options.find((o) => o.ok);
  // the options in a fixed but mixed order, so the right one isn't always first (same order every time for a break)
  const order = brk ? mixed(brk.options.length, k * 2 + design.id.length) : [];
  const idea = right?.idea && ideaById[right.idea];

  const pick = (o, i) => {
    if (o.ok) {
      setPhase('fixed');
      if (!tried.length)
        onLearn?.(design.skills[0], 'solid', `fixing “${brk.t}” in ${design.title}`);
      return;
    }
    if (!tried.includes(i)) {
      setTried([...tried, i]);
      onWrong?.();
      if (tried.length === 1)
        onLearn?.(design.skills[0], 'shaky', `fixing “${brk.t}” in ${design.title}`);
    }
  };
  const next = () => {
    setTried([]);
    if (k + 1 >= N) {
      setPhase('done');
      setK(N);
      onDone?.(design.id);
    } else {
      setK(k + 1);
      setPhase('calm');
    }
  };

  const meter =
    phase === 'broken'
      ? { tone: 'bad', v: brk.bad }
      : phase === 'fixed'
        ? { tone: 'good', v: brk.good }
        : { tone: 'calm', v: phase === 'done' ? 'Ready for the interview' : 'Working fine' };

  // drawn at the top of the page, so it covers a phone's top and tab bars (the page it opens from is a layer of its own)
  return createPortal(
    <div
      className="ds"
      role="dialog"
      aria-modal="true"
      aria-label={`System design: ${design.title}`}
    >
      <header className="ds-top">
        <button className="ib" aria-label="Close" onClick={onClose}>
          ✕
        </button>
        <div className="ds-title">
          <b>{design.title}</b>
          <span>{design.like}</span>
        </div>
        <div
          className="ds-steps"
          role="img"
          aria-label={`${Math.min(k + (phase === 'fixed' ? 1 : 0), N)} of ${N} breaks fixed`}
        >
          {design.breaks.map((_, i) => (
            <em
              key={i}
              className={
                i < k || (i === k && phase === 'fixed') || phase === 'done'
                  ? 'on'
                  : i === k
                    ? 'now'
                    : ''
              }
            />
          ))}
        </div>
      </header>
      <div className="ds-body">
        <div className="ds-stage">
          <Diagram
            design={design}
            k={Math.min(k, N)}
            phase={phase === 'done' ? 'calm' : phase}
            brk={brk}
          />
          <div className={`ds-meter ${meter.tone}`} aria-live="polite">
            <span>{design.meter}</span>
            <b>{meter.v}</b>
          </div>
        </div>
        <div className={`rd2-card ds-cardx ${phase === 'fixed' || phase === 'done' ? 'ok' : ''}`}>
          {phase === 'intro' && (
            <>
              <div className="rd2-kick">The interview question</div>
              <h2>{design.prompt}</h2>
              <p className="ds-fine">Here’s the simplest version that works. Now let’s break it.</p>
              <button className="rd2-big" onClick={() => setPhase('calm')}>
                Start
              </button>
            </>
          )}
          {phase === 'calm' && (
            <>
              <div className="rd2-kick">
                Break {k + 1} of {N} · {force?.icon} {force?.name}
              </div>
              <h2>{brk.t}</h2>
              <button className="rd2-big ds-break" onClick={() => setPhase('broken')}>
                💥 Break it
              </button>
            </>
          )}
          {phase === 'broken' && (
            <>
              <div className="rd2-kick bad">{brk.t}</div>
              <p className="ds-story">{brk.story}</p>
              <h2>{brk.ask}</h2>
              <div className="ds-opts">
                {order
                  .map((i) => brk.options[i])
                  .map((o, j) => {
                    const i = order[j];
                    return (
                      <button
                        key={i}
                        className={`ds-opt ${tried.includes(i) ? 'no' : ''}`}
                        disabled={tried.includes(i)}
                        onClick={() => pick(o, i)}
                      >
                        <span>{o.label}</span>
                        {tried.includes(i) && <small>{o.why}</small>}
                      </button>
                    );
                  })}
              </div>
            </>
          )}
          {phase === 'fixed' && (
            <>
              <div className="rd2-kick ok">✓ Fixed</div>
              <h2>{right.label}</h2>
              <p className="ds-why">
                <Md text={right.why} />
              </p>
              {idea && (
                <button className="link ds-idea" onClick={() => onIdea?.(idea)}>
                  How {idea.company} does it ↗
                </button>
              )}
              <button className="rd2-big" onClick={next}>
                {k + 1 >= N ? 'Finish' : 'Next break →'}
              </button>
            </>
          )}
          {phase === 'done' && (
            <>
              <div className="rd2-kick ok">✓ Design done</div>
              <h2>Say it in the interview</h2>
              <ol className="ds-say">
                {design.say.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ol>
              <button className="rd2-big" onClick={onClose}>
                Back to Practice
              </button>
              <button
                className="chip ds-share"
                onClick={() => {
                  used('design-share');
                  share(
                    `System design: ${design.title}. I broke it ${N} ways and fixed it.`,
                    `https://takeitapart.app/try/?design=${design.id}`,
                  );
                }}
              >
                {copied ? 'Copied' : 'Share this design'}
              </button>
              <button
                className="link"
                onClick={() => {
                  setK(0);
                  setPhase('intro');
                }}
              >
                Do it again
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
