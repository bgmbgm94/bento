// The web version's two additions (web.js): on a computer, a small pill pointing at the Mac app; and one sheet, opened
// by anything that needs an AI ("connect one", with a free one ready to use right here) or the Mac app itself. On a
// device that isn't a Mac, "get the app" becomes "send it to my Mac", since a download would be a dead end.
import { useEffect, useRef, useState } from 'react';
import { DOWNLOAD, aiReady, count, used } from '../web.js';
import { connect, disconnect } from '../web/ai.js';

const AI = {
  lesson: 'Bring an AI to ask that.',
  quick: 'Bring an AI to ask that.',
  explain: 'Let an AI explain it.',
  atlas: 'Let an AI explain it.',
  connect: 'Bring an AI.',
};
// (an iPad says it's a Mac; a Mac has no touch screen)
const ON_MAC = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2;
// a Windows computer has an app of its own now (an early build), so there the sheet offers that, not "send it to my Mac"
const ON_WIN = /Windows/.test(navigator.userAgent);
const APP = ON_WIN ? 'the Windows app' : 'the Mac app';
const MAC = {
  site: `Taking a website apart needs ${APP}.`,
  folder: `Opening your own code needs ${APP}.`,
  github: `That needs ${APP}.`,
  mac: ON_WIN ? 'Bento for Windows.' : 'Bento for Mac.',
};

export default function WebBar() {
  const [ask, setAsk] = useState(null); // { what, then }
  const [sent, setSent] = useState(false);
  const [going, setGoing] = useState('');
  const [on, setOn] = useState(aiReady);
  const sheet = useRef(null);
  const back = useRef(null);
  useEffect(() => {
    const show = (e) => {
      back.current = document.activeElement;
      setSent(false);
      setGoing('');
      setOn(aiReady());
      setAsk(e.detail || {});
    };
    addEventListener('bento:needs-mac', show);
    return () => removeEventListener('bento:needs-mac', show);
  }, []);
  const close = () => {
    setAsk(null);
    back.current?.focus?.();
  };
  useEffect(() => {
    if (!ask) return undefined;
    sheet.current?.querySelector('button, a')?.focus();
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key !== 'Tab') return;
      const all = [...sheet.current.querySelectorAll('button, a')];
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? all[all.length - 1] : all[0]).focus();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [ask]);
  useEffect(() => {
    document.body.classList.toggle('web-ai', on);
  }, [on]);
  // a new version is out (web/fresh.js): one press to switch to it
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    const show = () => setFresh(true);
    addEventListener('bento:fresh', show);
    return () => removeEventListener('bento:fresh', show);
  }, []);

  const signIn = async () => {
    setGoing('Opening OpenRouter…');
    used('connect');
    try {
      await connect(ask.then);
    } catch {
      setGoing('This browser blocked the sign-in. Try again outside a private window.');
    }
  };
  const send = async () => {
    count('get_mac', 'send');
    const link = { title: 'Bento for Mac', url: DOWNLOAD };
    try {
      if (navigator.share) await navigator.share(link);
      else {
        await navigator.clipboard.writeText(DOWNLOAD);
        setSent(true);
      }
    } catch {}
  };
  const mac = ON_WIN ? (
    <a
      className="wst-opt"
      href={DOWNLOAD}
      target="_top"
      onClick={() => count('get_mac', 'sheet-win')}
    >
      <b>Get Bento for Windows</b>
      <span>An early build. Uses the Claude, ChatGPT, Gemini or Copilot you already have.</span>
    </a>
  ) : ON_MAC ? (
    <a className="wst-opt" href={DOWNLOAD} target="_top" onClick={() => count('get_mac', 'sheet')}>
      <b>Get Bento for Mac</b>
      <span>Uses the Claude, ChatGPT, Gemini or Copilot you already have.</span>
    </a>
  ) : (
    <button className="wst-opt" type="button" onClick={send}>
      <b>{sent ? 'Link copied' : 'Send it to my Mac'}</b>
      <span>There it uses the Claude, ChatGPT, Gemini or Copilot you already have.</span>
    </button>
  );
  const what = ask?.what;
  const wantsAI = ask && !(what in MAC);
  return (
    <>
      <a
        className="web-pill"
        href={DOWNLOAD}
        target="_top"
        onClick={(e) => {
          count('get_mac', ON_WIN ? 'pill-win' : 'pill');
          if (ON_MAC || ON_WIN) return;
          e.preventDefault();
          setAsk({ what: 'mac' });
        }}
      >
        <span>
          <span className="web-dot" aria-hidden="true" />
          In your browser
        </span>
        <b>{ON_MAC ? 'Get the Mac app' : ON_WIN ? 'Get the Windows app' : 'On my Mac'}</b>
      </a>
      {fresh && (
        <div className="web-fresh" role="status">
          <span>Bento was updated.</span>
          <button type="button" onClick={() => location.reload()}>
            Refresh
          </button>
          <button
            type="button"
            className="web-fresh-x"
            aria-label="Not now"
            onClick={() => setFresh(false)}
          >
            ×
          </button>
        </div>
      )}
      {ask && (
        <div className="web-veil" onClick={close}>
          <div
            className="web-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="web-sheet-h"
            ref={sheet}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="web-sheet-h">
              {wantsAI ? (on ? 'Your AI is connected.' : AI[what] || AI.connect) : MAC[what]}
            </h2>
            {wantsAI && !on && (
              <button className="wst-opt main" type="button" onClick={signIn} disabled={!!going}>
                <b>Use a free one here</b>
                <span>
                  Sign in to OpenRouter. Up to 50 free requests a day, and it works on this device
                  alone.
                </span>
              </button>
            )}
            {wantsAI && on && (
              <button
                className="wst-opt"
                type="button"
                onClick={() => {
                  disconnect();
                  location.reload();
                }}
              >
                <b>Disconnect</b>
                <span>Forget the sign-in on this device. Your lessons stay.</span>
              </button>
            )}
            {mac}
            {going && (
              <p className="wst-fine" role="status">
                {going}
              </p>
            )}
            {wantsAI && !on && (
              <p className="wst-fine">
                Your questions go straight from this browser to OpenRouter. Free models may keep
                what you send, so don’t paste secrets. Bento has no server and never sees them.
              </p>
            )}
            <button className="wst-close" type="button" onClick={close}>
              Not now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
