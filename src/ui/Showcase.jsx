// The web version's showcase: Bento itself, being used, one step at a time. A bar at the bottom says what's happening in
// one line and Next moves on; everything above it is the real app. Two of them: asking a question, and opening an app.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { emptyLesson, applyBlock } from '../lesson.js';
import { used } from '../web.js';
import { CLOSED, SHOW_BLOCKS, SHOW_ID, SHOW_Q } from '../web/showLesson.js';
import Icon from './Icons.jsx';
import { createPortal } from 'react-dom';

export const SHOW_REPO = 'shadcn-ui/taxonomy';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel) => /** @type {HTMLElement | null} */ (document.querySelector(sel));
const withText = (sel, text) =>
  /** @type {HTMLElement | undefined} */ (
    [...document.querySelectorAll(sel)].find((el) => el.textContent.includes(text))
  );

// a finished lesson, as the showcase would leave it
const finished = () => ({
  ...SHOW_BLOCKS.reduce(
    applyBlock,
    emptyLesson(SHOW_Q, { mode: 'explain', lang: 'javascript', level: 'student' }),
  ),
  id: SHOW_ID,
  status: 'done',
  builtin: true,
});

/**
 * @param {{ kind: 'ask' | 'open', onKind: (kind: 'ask' | 'open' | null) => void, desk: { current: any },
 *   openLesson: (lesson: any) => void, setLessons: (f: (ls: any[]) => any[]) => void, openRepo: (full: string) => void,
 *   setPane: (pane: string) => void, goHome: () => void, phone: boolean }} props
 */
export default function Showcase(props) {
  const { kind, onKind, desk, openLesson, setLessons, openRepo, setPane, goHome, phone } = props;
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false); // this step has finished playing
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const patch = (p) =>
    setLessons((ls) =>
      ls.map((l) => (l.id === SHOW_ID ? { ...l, ...(typeof p === 'function' ? p(l) : p) } : l)),
    );

  // the lesson writes itself, in the real lesson screen
  const write = () => {
    setLessons((ls) => ls.filter((l) => l.id !== SHOW_ID));
    const blank = {
      ...emptyLesson(SHOW_Q, { mode: 'explain', lang: 'javascript', level: 'student' }),
      id: SHOW_ID,
      builtin: true,
    };
    later(() => openLesson(blank), 0);
    setPane('story');
    const gap = calm() ? 60 : 550;
    SHOW_BLOCKS.forEach((block, i) =>
      later(() => patch((l) => applyBlock(l, block)), 500 + i * gap),
    );
    later(
      () => {
        patch({ status: 'done' });
        setReady(true);
      },
      600 + SHOW_BLOCKS.length * gap,
    );
  };
  const whole = () => patch(finished()); // (Next pressed early: the rest of the lesson arrives at once)
  const lens = (n) => document.querySelectorAll('.lenses .lens')[n];

  const STEPS =
    kind === 'ask'
      ? [
          { say: 'You ask a question. Bento writes you a lesson.', act: write },
          {
            say: 'Its code is real. Watch it search the town.',
            ring: '.desk-stage',
            act: () => {
              whole();
              setPane('code');
              later(() => desk.current?.run(), 300);
              later(() => setReady(true), 1500);
            },
          },
          {
            say: 'Every line, in plain words.',
            ring: '.desk-main',
            act: () => {
              // (a phone has Code and Plain words; a computer has side by side between them)
              /** @type {HTMLElement} */ (lens(1))?.click();
              later(() => setReady(true), 900);
            },
          },
          {
            say: 'Change it. One street closes, and it finds another way.',
            ring: '.desk-stage',
            act: () => {
              /** @type {HTMLElement} */ (lens(0))?.click();
              later(() => {
                desk.current?.setCode(CLOSED);
                later(() => desk.current?.run(), 250);
              }, 250);
              later(() => setReady(true), 1500);
            },
          },
        ]
      : [
          {
            say: 'You paste a link. Bento draws the whole app.',
            ring: phone ? '.fx' : '.bigpic',
            act: () => {
              openRepo(SHOW_REPO);
              later(() => $('#sec-how')?.scrollIntoView({ behavior: 'smooth' }), 1100);
              later(() => setReady(true), 1600);
            },
          },
          {
            say: 'Press any part to see what it does.',
            ring: phone ? '.psheet' : '.dive.open',
            act: () => {
              withText('.fnode, .vf-node, .fx-n', 'The database')?.click();
              later(
                () => $('.dive.open')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
                350,
              );
              later(() => setReady(true), 900);
            },
          },
          {
            say: 'Then go all the way down to its real code.',
            ring: '.drawer:not(.psheet) .dr-code, .drawer[aria-label="File"]',
            act: () => {
              ($('.psheet [data-p="lib/db.ts"]') || withText('.file-chip', 'lib/db.ts'))?.click();
              // (a phone's file opens on what it's for; its code is the next tab)
              if (phone)
                later(() => withText('.drawer[aria-label="File"] button', 'Code')?.click(), 700);
              later(() => setReady(true), 1200);
            },
          },
        ];
  const step = STEPS[at];
  const ended = at >= STEPS.length;

  useEffect(() => {
    setAt(0);
  }, [kind]);
  useEffect(() => {
    if (!step) {
      used(`${kind}-seen`);
      return undefined;
    }
    setReady(false);
    step.act();
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- each step plays once, when it comes up
  }, [at, kind]);
  useEffect(() => {
    document.body.classList.add('showing');
    return () => document.body.classList.remove('showing');
  }, []);

  // a ring around what the line is about
  const [box, setBox] = useState(null);
  useLayoutEffect(() => {
    setBox(null);
    if (!step?.ring) return undefined;
    const look = () => {
      const el = step.ring
        .split(', ')
        .map((sel) => $(sel))
        .find((x) => x?.getBoundingClientRect().width);
      const r = el?.getBoundingClientRect();
      if (!r) return setBox(null);
      const top = Math.max(r.top, 6);
      const bottom = Math.min(
        r.bottom,
        ($('.demo-bar')?.getBoundingClientRect().top ?? innerHeight) - 8,
      );
      setBox((b) => {
        const next = {
          left: Math.max(r.left, 4),
          top,
          width: Math.min(r.width, innerWidth - 8),
          height: bottom - top,
        };
        return next.height < 20
          ? null
          : b && Object.keys(next).every((k) => Math.abs(next[k] - b[k]) < 1)
            ? b
            : next;
      });
    };
    const timer = setInterval(look, 120);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follows this step's target
  }, [at, kind]);

  const closeSheets = () => {
    for (const x of document.querySelectorAll('.drawer .dr-x'))
      /** @type {HTMLElement} */ (x).click();
  };
  const leave = () => {
    closeSheets();
    if (kind === 'ask') whole();
    onKind(null);
    goHome();
  };
  const other = kind === 'ask' ? 'open' : 'ask';
  // (over everything, the sheets a phone opens included)
  return createPortal(
    <>
      {box && !ended && <div className="demo-ring" aria-hidden="true" style={box} />}
      <div className={`demo-bar ${ended ? 'end' : ''}`} role="region" aria-label="Showcase">
        {ended ? (
          <>
            <p className="demo-say" role="status">
              {kind === 'ask' ? 'That’s a lesson. Now see a whole app.' : 'That’s Bento.'}
            </p>
            <div className="demo-acts">
              <button
                className="demo-btn"
                onClick={() => {
                  if (kind === 'open') return leave();
                  closeSheets();
                  return onKind(other);
                }}
              >
                {kind === 'ask' ? 'Open an app' : 'Try your own'}
              </button>
              <button
                className="demo-btn ghost"
                onClick={() => {
                  if (kind === 'ask') return onKind(null);
                  closeSheets();
                  return onKind('ask');
                }}
              >
                {kind === 'ask' ? 'Play with this one' : 'See a lesson'}
              </button>
            </div>
          </>
        ) : (
          <>
            <button className="demo-x" onClick={leave} aria-label="Leave the showcase">
              <Icon name="close" size={16} />
            </button>
            <p className="demo-say" role="status">
              {step.say}
            </p>
            <span className="demo-dots" aria-label={`Step ${at + 1} of ${STEPS.length}`} role="img">
              {STEPS.map((s, i) => (
                <i key={s.say} className={i === at ? 'on' : ''} />
              ))}
            </span>
            <button className={`demo-btn ${ready ? 'go' : ''}`} onClick={() => setAt(at + 1)}>
              Next
            </button>
          </>
        )}
      </div>
    </>,
    document.body,
  );
}
