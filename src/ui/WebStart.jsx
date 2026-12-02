// Learn on the web version: where the demo (Showcase.jsx) ends, and where someone who has seen it
// starts. A box for any GitHub project, and a few to open with one press.
import { useRef, useState } from 'react';
import { bestBuiltin, projectNames, namesALesson } from '../findProject.js';
import { t } from '../i18n.js';
import { DOWNLOAD, needsMac } from '../web.js';
import { parseBlob, parseRepo, parseSite } from './Explore.jsx';

// projects you know, to open with one press
const KNOWN = [
  ['shadcn-ui/taxonomy', 'A website with login'],
  ['pallets/flask', 'Flask'],
  ['expressjs/express', 'Express'],
];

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
        <h1 className="wst-h">{t('Open any app.')}</h1>
        <p className="wst-sub">{t('Paste a GitHub link. See how it works, down to the code.')}</p>
        <form className={`wst-box ${repo ? 'is-repo' : ''}`} onSubmit={go}>
          <input
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('github.com/…')}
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
        <div className="wst-known">
          {KNOWN.map(([full, name]) => (
            <button key={full} onClick={() => onOpenRepo(full)}>
              <b>{t(name)}</b>
              <span>{full}</span>
            </button>
          ))}
        </div>
        <button className="wst-again" onClick={onShow}>
          {t('Watch the demo')}
        </button>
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
        {/* what works where, said once, plainly, before anyone presses something that can't work here */}
        <dl className="wst-where">
          <div>
            <dt>{t('Right here, free')}</dt>
            <dd>{t('Take apart any project on GitHub')}</dd>
            <dd>{t('Read, run and change every lesson')}</dd>
            <dd>{t('Puzzles and learning paths')}</dd>
          </div>
          <div>
            <dt>
              <button className="link" onClick={() => needsMac('connect')}>
                {t('With a free AI')}
              </button>
            </dt>
            <dd>{t('Ask your own questions')}</dd>
            <dd>{t('Have any file explained')}</dd>
            <dd className="soft">{t('One minute to set up, on this device')}</dd>
          </div>
          <div>
            <dt>
              <button className="link" onClick={() => needsMac('mac')}>
                {t('On the Mac')}
              </button>
            </dt>
            <dd>{t('Your own code and folders')}</dd>
            <dd>{t('Take apart any website')}</dd>
            <dd>{t('The Claude or ChatGPT you already pay for')}</dd>
          </div>
        </dl>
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
