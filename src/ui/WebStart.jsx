// Learn on the web version: what Bento is in one line, the two things it does (each plays in the real app:
// Showcase.jsx), and a box for anything of yours.
import { useRef, useState } from 'react';
import { bestBuiltin, projectNames, namesALesson } from '../findProject.js';
import { t } from '../i18n.js';
import { DOWNLOAD, needsMac } from '../web.js';
import { SHOW_Q } from '../web/showLesson.js';
import { parseBlob, parseRepo, parseSite } from './Explore.jsx';

// the town from the showcase's lesson, searched and solved
const TOWN = [
  '222231111111',
  '133223333311',
  '111132222311',
  '133133320003',
  '113111122300',
  '131133312220',
  '111311111322',
];
const TownArt = () => (
  <svg viewBox="0 0 240 140" className="wst-art" aria-hidden="true">
    {TOWN.flatMap((row, y) =>
      [...row].map((c, x) => (
        <rect
          key={`${x}-${y}`}
          x={x * 20 + 1}
          y={y * 20 + 1}
          width="18"
          height="18"
          rx="4"
          className={`tw-${c}`}
          style={c === '2' ? { animationDelay: `${(x + y) * 0.12}s` } : undefined}
        />
      )),
    )}
  </svg>
);
// an app as one picture: its parts, and what travels between them
const AppArt = () => (
  <svg viewBox="0 0 240 140" className="wst-art" aria-hidden="true">
    {['M64 70 H88', 'M152 70 C164 70 164 34 176 34', 'M152 70 C164 70 164 106 176 106'].map(
      (d, i) => (
        <g key={d}>
          <path d={d} className="ap-line" />
          <circle r="4" className="ap-dot">
            <animateMotion dur="1.8s" begin={`${i * 0.3}s`} repeatCount="indefinite" path={d} />
          </circle>
        </g>
      ),
    )}
    {[
      [4, 48, 60, 'You', 'a'],
      [88, 48, 64, 'Pages', 'b'],
      [176, 12, 60, 'Login', 'c'],
      [176, 84, 60, 'Data', 'd'],
    ].map(([x, y, w, label, k]) => (
      <g key={label}>
        <rect x={x} y={y} width={w} height="44" rx="12" className={`ap-box ap-${k}`} />
        <text x={+x + +w / 2} y={+y + 27} textAnchor="middle">
          {label}
        </text>
      </g>
    ))}
  </svg>
);

const IOS = /iPhone|iPad/.test(navigator.userAgent);
const STANDALONE =
  matchMedia('(display-mode: standalone)').matches || /** @type {any} */ (navigator).standalone;

export default function WebStart({ builtins, onAsk, onOpenAt, onOpenRepo, onOpenSite, onShow }) {
  const [text, setText] = useState('');
  const box = useRef(null);
  const value = text.trim();
  const repo = parseRepo(value);
  const site = !repo && parseSite(value);
  const ready =
    !repo &&
    !site &&
    value.length > 5 &&
    !projectNames(value).some((n) => !namesALesson(n, builtins))
      ? bestBuiltin(value, builtins)
      : null;
  const go = (e) => {
    e.preventDefault();
    if (!value) return box.current?.focus();
    const blob = parseBlob(value);
    setText('');
    box.current?.blur();
    if (blob) return onOpenAt(blob.full, blob.path);
    if (repo) return onOpenRepo(repo);
    if (site) return onOpenSite(site);
    return onAsk(value, {});
  };
  return (
    <div className="wst">
      <div className="wst-in">
        <h1 className="wst-h">{t('See how software works.')}</h1>
        <p className="wst-sub">{t('Two ways. Pick one to watch.')}</p>
        <div className="wst-two">
          <button className="wst-card" onClick={() => onShow('ask')}>
            <TownArt />
            <b>{t('Ask a question')}</b>
            <span>“{SHOW_Q}”</span>
          </button>
          <button className="wst-card" onClick={() => onShow('open')}>
            <AppArt />
            <b>{t('Open an app')}</b>
            <span>{t('See every part, down to the code.')}</span>
          </button>
        </div>

        <form className={`wst-box ${repo ? 'is-repo' : ''}`} onSubmit={go}>
          <input
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('Or try your own: a GitHub link')}
            aria-label={t('A GitHub link, or a question')}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <button className="wst-go" disabled={!value}>
            {repo ? t('Open') : t('Go')}
          </button>
        </form>
        {ready && (
          <button
            className="cx-ready fade-in"
            onClick={() => {
              setText('');
              ready.run();
            }}
          >
            <span className="cr-ic" aria-hidden="true">
              ▶
            </span>
            <span className="cr-t">
              {t('Ready now')}: <b>{ready.label}</b>
            </span>
            <em>{t('opens instantly, no AI needed')}</em>
          </button>
        )}
        <footer className="wst-foot">
          {IOS && !STANDALONE && <p>{t('Keep it: tap Share, then Add to Home Screen.')}</p>}
          <p>
            <button className="link" onClick={() => needsMac('mac')}>
              {t('Bento for Mac')}
            </button>
            {' · '}
            <a href={DOWNLOAD} target="_top">
              {t('About')}
            </a>
            {' · '}
            <a href="https://github.com/lhz56/bento" target="_blank" rel="noopener noreferrer">
              {t('Open source')}
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
