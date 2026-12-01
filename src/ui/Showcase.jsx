// The web version's demo: Bento itself, opened on a small app (web/demoApp.js), and three things to press. Press a part
// and its code opens, ask how it works and a lesson writes itself and runs, close a street and its code changes. There
// is no Next: the thing to press has a ring and one line beside it, and everything around it is the real app.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../i18n.js';
import { emptyLesson, applyBlock } from '../lesson.js';
import { DEMO_NAME, DEMO_ROOT, used } from '../web.js';
import { SHOW_BLOCKS, SHOW_ID, SHOW_Q, toggleSquare } from '../web/showLesson.js';

const PART = 'The route finder';
const FILE = 'server/findWay.js';
const $ = (sel) => /** @type {HTMLElement | null} */ (document.querySelector(sel));
const all = (sel) => /** @type {HTMLElement[]} */ ([...document.querySelectorAll(sel)]);
const withText = (sel, text) => all(sel).find((el) => el.textContent.includes(text));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// someone who has seen it starts on the search box instead
const SEEN = 'bento.web.seen';
export const firstVisit = () => {
  try {
    const ask = new URLSearchParams(location.search);
    return !localStorage.getItem(SEEN) && !['repo', 'code', 'error'].some((k) => ask.has(k));
  } catch {
    return true;
  }
};
const saw = () => {
  try {
    localStorage.setItem(SEEN, '1');
  } catch {}
};

// the town's picture has finished playing, and shows the way (or that there isn't one)
const stage = () => $('.desk-stage')?.textContent || '';
const found = () => /the way there/.test(stage());

// what to press at each step, and the line beside it
const STEPS = [
  {
    say: 'This is a delivery app, opened up. Press this part.',
    target: () => withText('.fnode, .vf-node, .fx-n', PART),
  },
  {
    say: 'That’s its real code. Press to see how it works.',
    target: () => $('.drawer[aria-label="File"] .dr-actions .btn'),
  },
  {
    say: 'Press an orange street to close it.',
    target: () => (found() ? $('.desk-stage .cgrid') : null),
  },
  { say: '', target: () => null },
];

/**
 * @param {{ desk: { current: any }, openLesson: (lesson: any) => void, setLessons: (f: (ls: any[]) => any[]) => void,
 *   openAtlas: (src: any) => void, setPane: (pane: string) => void, goHome: () => void, onDone: () => void,
 *   phone: boolean }} props
 */
export default function Showcase(props) {
  const { desk, openLesson, setLessons, openAtlas, setPane, goHome, onDone, phone } = props;
  const [at, setAt] = useState(0);
  const [box, setBox] = useState(null);
  const [lost, setLost] = useState(false); // you went somewhere else: a way back instead of a ring
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState(''); // of the rider: 'found' | 'blocked' | still looking
  const [onWay, setOnWay] = useState(true); // the square you closed was one it used
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const patch = (f) => setLessons((ls) => ls.map((l) => (l.id === SHOW_ID ? f(l) : l)));
  const closeSheets = () => all('.drawer .dr-x').forEach((x) => x.click());

  const start = () => {
    stop();
    closeSheets();
    setBusy(false);
    openAtlas({ kind: 'local', root: DEMO_ROOT, name: DEMO_NAME });
  };
  const openFile = () => {
    let tries = 0;
    const look = () => {
      const row =
        $(`.psheet [data-p="${FILE}"]`) ||
        all('.dive .file-chip').find((el) => el.textContent.startsWith(FILE));
      if (row) {
        row.click();
        // (a phone's file opens on what it's for; its code is the next tab)
        if (phone) later(() => withText('.drawer[aria-label="File"] button', 'Code')?.click(), 60);
      } else if (tries++ < 20) later(look, 80);
    };
    later(look, phone ? 30 : 250);
    setAt(1);
  };
  // the lesson writes itself, in the real lesson screen, then runs
  const write = () => {
    stop();
    closeSheets();
    setBusy(true);
    setLessons((ls) => ls.filter((l) => l.id !== SHOW_ID));
    later(
      () =>
        openLesson({
          ...emptyLesson(SHOW_Q, { mode: 'explain', lang: 'javascript', level: 'student' }),
          id: SHOW_ID,
          builtin: true,
        }),
      0,
    );
    setPane('story');
    const gap = calm() ? 30 : 420;
    SHOW_BLOCKS.forEach((block, i) =>
      later(() => patch((l) => applyBlock(l, block)), 350 + i * gap),
    );
    later(
      () => {
        patch((l) => ({ ...l, status: 'done' }));
        setBusy(false);
        if (phone) setPane('code');
      },
      450 + SHOW_BLOCKS.length * gap,
    );
    setAt(2);
  };

  // pressing the thing that's ringed does what the line says
  useEffect(() => {
    const click = (e) => {
      const el = /** @type {HTMLElement} */ (e.target);
      if (!el?.closest) return;
      if (at === 0 && STEPS[0].target()?.contains(el)) openFile();
      if (at === 1 && STEPS[1].target()?.contains(el)) {
        e.preventDefault();
        e.stopPropagation();
        write();
      }
      if (at >= 2 && !busy && el.matches('.desk-stage .cgrid i')) {
        const n = [...el.parentElement.children].indexOf(el);
        // (the kitchen and the door stay open)
        if (n === 0 || n === 83) return;
        const next = toggleSquare(desk.current?.getCode() || '', Math.floor(n / 12), n % 12);
        if (!next) return;
        // (the door's square is the colour of the way)
        const door = /** @type {HTMLElement} */ (el.parentElement.lastElementChild);
        setOnWay(el.style.background === door.style.background);
        desk.current.setCode(next);
        later(() => desk.current?.run(), 30);
        // the line of code it changed lights up
        later(() => {
          const rows = all('.desk-main .cm-line').filter((x) => /"[03]{12}"/.test(x.textContent));
          rows[Math.floor(n / 12)]?.animate?.(
            [{ background: 'var(--accent)' }, { background: 'transparent' }],
            { duration: 1800, easing: 'ease-out' },
          );
        }, 60);
        if (at === 2) {
          used('changed');
          saw();
        }
        setAt(3);
      }
    };
    document.addEventListener('click', click, true);
    return () => document.removeEventListener('click', click, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follows the step
  }, [at, busy, phone]);

  useEffect(() => {
    start();
    document.body.classList.add('showing');
    return () => {
      stop();
      document.body.classList.remove('showing');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- opens once
  }, []);
  useEffect(() => {
    used(`demo-${at}`);
  }, [at]);

  // the ring follows what to press
  useEffect(() => {
    let away = 0;
    const look = () => {
      setState(found() ? 'found' : /no way through/.test(stage()) ? 'blocked' : '');
      const el = busy ? null : STEPS[at].target();
      const r = el?.getBoundingClientRect();
      const seen = r && r.width > 0 && r.bottom > 60 && r.top < innerHeight - 20;
      away = seen || busy || at === 3 ? 0 : away + 1;
      setLost(away > (at === 2 ? 80 : 25));
      const next = seen
        ? { left: r.left - 5, top: r.top - 5, width: r.width + 10, height: r.height + 10 }
        : null;
      setBox((b) =>
        b && next && Object.keys(next).every((k) => Math.abs(next[k] - b[k]) < 1) ? b : next,
      );
    };
    look();
    const timer = setInterval(look, 100);
    return () => clearInterval(timer);
  }, [at, busy]);

  const leave = () => {
    stop();
    saw();
    closeSheets();
    if (at >= 2) patch((l) => (l.status === 'done' ? l : { ...l, status: 'done' }));
    goHome();
    onDone();
  };
  const back = () => {
    setLost(false);
    if (at === 2) return write();
    setAt(0);
    return start();
  };
  // the line sits under what to press, or above it where there's no room
  const width = Math.min(330, innerWidth - 24);
  const under = box && box.top + box.height + 90 < innerHeight;
  const tip = box && {
    width,
    left: Math.max(12, Math.min(innerWidth - width - 12, box.left + box.width / 2 - width / 2)),
    ...(under
      ? { top: box.top + box.height + 12 }
      : { bottom: Math.min(innerHeight - 130, innerHeight - box.top + 12) }),
  };
  return createPortal(
    <>
      <header className="demo-top">
        <b>{t('Bento')}</b>
        <span>{t('See how any app works')}</span>
        <button onClick={leave}>{t('Skip')}</button>
      </header>
      {box && (
        <>
          <div className={`demo-ring ${at === 2 ? 'still' : ''}`} aria-hidden="true" style={box} />
          <p className={`demo-tip ${under ? 'under' : 'over'}`} role="status" style={tip}>
            {t(STEPS[at].say)}
          </p>
        </>
      )}
      {lost && (
        <button className="demo-back" onClick={back}>
          {t('Back to the demo')}
        </button>
      )}
      {at === 3 && (
        <div className="demo-end" role="status">
          <span>
            {state === 'blocked'
              ? t('No way through. Press a building to open it.')
              : state !== 'found'
                ? t('You changed its code. It’s looking again…')
                : onWay
                  ? t('You changed its code, and it found another way.')
                  : t('You changed its code, and it ran again.')}
          </span>
          <button className="demo-btn" onClick={leave}>
            {t('Open any app')}
          </button>
        </div>
      )}
    </>,
    document.body,
  );
}
