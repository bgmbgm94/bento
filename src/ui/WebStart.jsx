// Learn on the web version: something to pull apart first (PullApart.jsx), then one box for anything of yours (a
// GitHub link, a question) and a few real apps already taken apart.
import { useRef, useState } from 'react';
import { bestBuiltin, projectNames, namesALesson } from '../findProject.js';
import { t } from '../i18n.js';
import { DOWNLOAD, needsMac } from '../web.js';
import { parseBlob, parseRepo, parseSite } from './Explore.jsx';
import Icon from './Icons.jsx';
import IdeaFlow from './IdeaFlow.jsx';
import PullApart from './PullApart.jsx';

// apps people know by name first; the featured ones are already taken apart, the others are read when you open them
const APPS = [
  ['gabrielecirulli/2048', 'a game'],
  ['epidemian/snake', 'a game'],
  ['shadcn-ui/taxonomy', 'a web app', 'u/139895814'],
];

// iPhones and Androids can keep it like an app; a computer that isn't a Mac has nothing to download
const IOS = /iPhone|iPad/.test(navigator.userAgent);
const STANDALONE =
  matchMedia('(display-mode: standalone)').matches || /** @type {any} */ (navigator).standalone;

export default function WebStart({
  builtins,
  samples,
  onAsk,
  onOpen,
  onOpenAt,
  onOpenRepo,
  onOpenSite,
  onScratch,
  onSim,
}) {
  const [text, setText] = useState('');
  const [nudge, setNudge] = useState(false);
  const box = useRef(null);
  const next = useRef(null);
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
        <h1 className="wst-h">{t('Take it apart.')}</h1>
        <PullApart
          onDone={() => {
            setNudge(true);
            // what comes next may be below the fold on a phone: bring it up once you've seen the number jump
            setTimeout(
              () => next.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }),
              1100,
            );
          }}
        />

        <section className="wst-next" ref={next}>
          <h2>{t('Now a real app.')}</h2>
          <form
            className={`wst-box ${repo ? 'is-repo' : ''} ${nudge ? 'nudge' : ''}`}
            onSubmit={go}
          >
            <input
              ref={box}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setNudge(false)}
              placeholder={t('Paste a link, or ask anything')}
              aria-label={t('Paste a link, or ask anything')}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
            />
            <button
              className="wst-go"
              disabled={!value}
              aria-label={repo ? t('Take it apart') : t('Go')}
            >
              {repo ? t('Take apart') : <Icon name="up" size={20} />}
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
          <div className="wst-apps">
            {APPS.map(([full, kind, face]) => {
              const [owner, name] = full.split('/');
              return (
                <button key={full} className="wst-app" onClick={() => onOpenRepo(full)}>
                  <img
                    src={`https://avatars.githubusercontent.com/${face || owner}?s=96`}
                    alt=""
                    loading="lazy"
                  />
                  <b>{name}</b>
                  <span>{t(kind)}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="wst-ideas">
          <h2>{t('Or see one idea run.')}</h2>
          <IdeaFlow
            samples={samples}
            onOpen={onOpen}
            onSim={onSim}
            onScratch={onScratch}
            onAsk={onAsk}
          />
        </section>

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
