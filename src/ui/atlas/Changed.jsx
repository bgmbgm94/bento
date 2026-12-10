// Coming back to a project on the web version: what has happened to it since you took it apart. The files that
// changed, each one press from its code as it is now, and a button that makes the map again from today's code.
import { useEffect, useState } from 'react';
import { used } from '../../web.js';
import { changedFiles, dayWord } from '../../web/changes.js';

const WORD = { new: 'New', changed: 'Changed', moved: 'Moved', gone: 'Gone' };
const FEW = 6;

export default function Changed({ full, news, onOpen, onUpdate, onClose }) {
  const [files, setFiles] = useState(null);
  const [all, setAll] = useState(false);
  useEffect(() => {
    let live = true;
    changedFiles(full, news.base).then((list) => live && setFiles(list || []));
    return () => {
      live = false;
    };
  }, [full, news.base]);
  const shown = all ? files || [] : (files || []).slice(0, FEW);
  return (
    <section className="chg" aria-label="What changed">
      <div className="chg-top">
        <span className="chg-h">
          <b>
            {news.more ? `${news.n}+` : news.n} {news.n === 1 ? 'change' : 'changes'} since{' '}
            {dayWord(news.at)}
          </b>
          {news.says && <em>Latest: {news.says}</em>}
        </span>
        <button
          className="btn"
          onClick={() => {
            used('yours-update');
            onUpdate();
          }}
        >
          Update the map
        </button>
        <button className="chg-x" onClick={onClose} aria-label="Hide what changed">
          ×
        </button>
      </div>
      {files === null ? (
        <div className="shimmer" style={{ width: '48%', height: 14, marginTop: 12 }} />
      ) : (
        files.length > 0 && (
          <ul className="chg-files">
            {shown.map((f) => (
              <li key={f.p}>
                <button
                  disabled={f.kind === 'gone'}
                  onClick={() => {
                    used('yours-file');
                    onOpen(f.p);
                  }}
                >
                  <i className={`chg-k is-${f.kind}`}>{WORD[f.kind]}</i>
                  <span title={f.p}>{f.p}</span>
                </button>
              </li>
            ))}
            {!all && files.length > FEW && (
              <li>
                <button className="chg-more" onClick={() => setAll(true)}>
                  Show all {files.length}
                </button>
              </li>
            )}
          </ul>
        )
      )}
    </section>
  );
}
