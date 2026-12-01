// The web version's way in (takeitapart.app/try): finishing a sign-in you came back from and picking up what you were
// doing, or opening the project a shared link names (?repo=owner/name).
import { useEffect, useRef, useState } from 'react';
import { used, WEB } from '../web.js';
import { parseRepo } from '../ui/Explore.jsx';

export default function useWebStart({ askLesson, openRepo, refreshProviders }) {
  const ran = useRef(false);
  const [notice, setNotice] = useState(null);
  useEffect(() => {
    if (!WEB || ran.current) return;
    ran.current = true;
    const shared = parseRepo(new URLSearchParams(location.search).get('repo') || '');
    import('../web/ai.js').then(async ({ finishSignIn }) => {
      const back = await finishSignIn();
      if (!back) {
        if (shared) {
          history.replaceState(history.state, '', location.pathname);
          used('shared');
          openRepo(shared);
        }
        return;
      }
      used(back.ok ? 'connected' : 'connect-failed');
      if (back.ok) {
        document.body.classList.add('web-ai');
        refreshProviders();
        if (!back.then) setNotice('Connected. Ask anything.');
      } else setNotice(back.error);
      if (back.then?.repo) openRepo(back.then.repo);
      else if (back.ok && back.then?.q) askLesson(back.then.q, back.then.o || {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, when the page opens
  }, []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);
  return notice;
}
