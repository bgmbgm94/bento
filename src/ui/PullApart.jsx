// The first thing on the web version (WebStart.jsx): a like button you can use, pull apart, and change. It shows what
// Bento is without saying it: any app is a few layers, you can see each one, and changing one changes the app. Each tap
// really goes through the three layers, in order.
import { useEffect, useRef, useState } from 'react';
import { used } from '../web.js';
import { TOUCH } from '../platform.js';
import { haptic } from './touch.js';

const STEP = 420; // how long a tap spends in each layer, so you can follow it
const RULES = [1, 10, 100];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// what to do next, one line at a time
const say = (stage) =>
  ({
    tap: `${TOUCH ? 'Tap' : 'Click'} the heart.`,
    pull: 'It counts. How? Pull it apart.',
    watch: `Now ${TOUCH ? 'tap' : 'click'} it again and watch.`,
    change: 'Change the rule: press the 1.',
    again: `Now ${TOUCH ? 'tap' : 'click'} the heart.`,
    done: 'You just changed an app.',
  })[stage];

function Heart({ on }) {
  return (
    <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" className={on ? 'on' : ''}>
      <path d="M12 20.5S3.5 15.4 3.5 9.3A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.5 3.1c0 6.1-8.5 11.2-8.5 11.2Z" />
    </svg>
  );
}

export default function PullApart({ onDone }) {
  const [likes, setLikes] = useState(12); // what the screen shows
  const [saved, setSaved] = useState(12); // what the memory holds
  const [rule, setRule] = useState(1);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(null); // the layer the tap is in: 'see' | 'rule' | 'memory' | 'back'
  const [sum, setSum] = useState(null); // what the rule just worked out
  const [stage, setStage] = useState('tap');
  const busy = useRef(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const move = (from, to) => setStage((s) => (from.includes(s) ? to : s));

  const tap = () => {
    if (busy.current) return;
    haptic?.('light');
    const next = saved + rule;
    const finish = () => {
      setLikes(next);
      setAt(null);
      busy.current = false;
      if (!open) move(['tap'], 'pull');
      else if (rule !== 1) {
        setStage((s) => {
          if (s !== 'done') {
            used('changed');
            onDone?.();
          }
          return 'done';
        });
      } else move(['watch'], 'change');
    };
    if (!open || still()) {
      setSaved(next);
      setSum(`${saved} + ${rule} = ${next}`);
      return finish();
    }
    busy.current = true;
    setAt('see');
    later(() => {
      setAt('rule');
      setSum(`${saved} + ${rule} = ${next}`);
    }, STEP);
    later(() => {
      setAt('memory');
      setSaved(next);
    }, STEP * 2.2);
    later(() => setAt('back'), STEP * 3.2);
    later(finish, STEP * 3.8);
  };
  const pull = (yes) => {
    if (yes === open || busy.current) return;
    haptic?.('medium');
    setOpen(yes);
    setSum(null);
    if (yes) {
      used('pulled');
      move(['tap', 'pull'], 'watch');
    }
  };
  // the handle: drag it down (or press it) to open, up to close
  const from = useRef(null);
  const drag = {
    onPointerDown: (e) => {
      from.current = e.clientY;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e) => {
      if (from.current == null) return;
      const dy = e.clientY - from.current;
      if (Math.abs(dy) < 18) return;
      from.current = null;
      dragged.current = true;
      pull(dy > 0);
    },
    onPointerUp: () => {
      from.current = null;
    },
    onPointerCancel: () => {
      from.current = null;
    },
  };
  const dragged = useRef(false);
  const layer = (id) => `pull-l pull-${id} ${at === id ? 'now' : ''}`;
  return (
    <div className={`pull ${open ? 'open' : ''} ${at ? `at-${at}` : ''}`}>
      <p className="pull-say" role="status" key={stage}>
        {say(stage)}
      </p>
      <div className="pull-box">
        <div className={`${layer('see')} ${at === 'back' ? 'now' : ''}`}>
          <span className="pull-tag">What you see</span>
          <button
            className={`pull-like ${stage === 'tap' || stage === 'watch' || stage === 'again' ? 'pull-hint' : ''}`}
            onClick={tap}
            aria-label={`Like. ${likes} likes`}
          >
            <Heart on={likes > 12} />
            <b key={likes}>{likes}</b>
          </button>
        </div>
        <div className={layer('rule')} inert={!open || undefined} aria-hidden={!open || undefined}>
          <span className="pull-tag">The rule</span>
          <span className="pull-code">
            likes = likes +{' '}
            <button
              className={`pull-num ${stage === 'change' ? 'pull-hint' : ''}`}
              aria-label={`Adds ${rule}. Change it`}
              onClick={() => {
                haptic?.('light');
                setRule(RULES[(RULES.indexOf(rule) + 1) % RULES.length]);
                move(['watch', 'change'], 'again');
              }}
            >
              {rule}
            </button>
          </span>
          <span className="pull-sum" aria-live="polite">
            {sum || ' '}
          </span>
        </div>
        <div
          className={layer('memory')}
          inert={!open || undefined}
          aria-hidden={!open || undefined}
        >
          <span className="pull-tag">The memory</span>
          <span className="pull-code">
            likes <i>is</i> <b key={saved}>{saved}</b>
          </span>
        </div>
      </div>
      <button
        className={`pull-pull ${stage === 'pull' ? 'pull-hint' : ''}`}
        {...drag}
        onClick={() => {
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          pull(!open);
        }}
        aria-expanded={open}
      >
        <i aria-hidden="true" />
        {open ? 'Put it back together' : 'Pull it apart'}
      </button>
    </div>
  );
}
