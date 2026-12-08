// A model you run yourself (Ollama, LM Studio, oMLX…): give Bento its address, pick one of the models it offers, and
// that's the whole setup. Shown in the row for "Local model" on the connections screen. Only at this computer: the
// address and key never go to a paired phone.
import { useEffect, useState } from 'react';

// the addresses the two most common servers listen on, to fill in with one press
const KNOWN = [
  ['Ollama', 'http://localhost:11434/v1'],
  ['LM Studio', 'http://localhost:1234/v1'],
];

/** @param {{ api: any, setUp: boolean, onChanged: () => void }} props */
export default function LocalSetup({ api, setUp, onChanged }) {
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState('');
  const [key, setKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [models, setModels] = useState(/** @type {string[] | null} */ (null));
  const [model, setModel] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    api.local
      .get()
      .then((c) => {
        if (!c) return;
        setBase(c.base);
        setModel(c.model);
        setHasKey(c.hasKey);
      })
      .catch(() => {});
  }, [open, api]);
  if (!api.local) return null;
  // a key box left empty means "the one already saved" (null), never "no key", unless none was saved
  const sentKey = key ? key : hasKey ? null : '';
  const find = async (at = base) => {
    setBusy('find');
    setError('');
    try {
      const r = await api.local.models(at, sentKey);
      setBase(r.base);
      setModels(r.models);
      if (!r.models.length)
        setError('That server is running but has no models yet. Download one in it first.');
      else if (!r.models.includes(model)) setModel(r.models[0]);
    } catch (e) {
      setModels(null);
      setError(String(e?.message || e));
    }
    setBusy('');
  };
  const save = async () => {
    setBusy('save');
    setError('');
    try {
      await api.local.save({ base, model, key: sentKey });
      setOpen(false);
      setKey('');
      onChanged();
    } catch (e) {
      setError(String(e?.message || e));
    }
    setBusy('');
  };
  const forget = async () => {
    await api.local.forget().catch(() => {});
    setOpen(false);
    setBase('');
    setModel('');
    setModels(null);
    setHasKey(false);
    onChanged();
  };
  if (!open)
    return (
      <div className="cmd-row">
        <button className={`btn small ${setUp ? 'ghost' : ''}`} onClick={() => setOpen(true)}>
          {setUp ? 'Change' : 'Set up'}
        </button>
      </div>
    );
  return (
    <form
      className="local-setup"
      onSubmit={(e) => {
        e.preventDefault();
        if (models?.includes(model)) save();
        else find();
      }}
    >
      <div className="ls-known">
        {KNOWN.map(([name, at]) => (
          <button
            key={name}
            type="button"
            className="chip"
            onClick={() => {
              setBase(at);
              find(at);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <input
        className="set-input"
        value={base}
        onChange={(e) => {
          setBase(e.target.value);
          setModels(null);
        }}
        placeholder="http://localhost:11434/v1"
        aria-label="The address of your model server"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        autoFocus
      />
      <input
        className="set-input"
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder={
          hasKey
            ? 'Key saved. Type a new one to replace it'
            : 'Key (only if your server asks for one)'
        }
        aria-label="A key, only if your server asks for one"
        autoComplete="off"
      />
      {models && models.length > 0 && (
        <select
          className="set-input"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          aria-label="The model to use"
        >
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      )}
      {error && (
        <p className="ls-err" role="alert">
          {error}
        </p>
      )}
      <div className="cmd-row">
        {models?.includes(model) ? (
          <button className="btn small" disabled={!!busy}>
            {busy === 'save' ? 'Saving…' : 'Use this model'}
          </button>
        ) : (
          <button className="btn small" disabled={!!busy || !base.trim()}>
            {busy === 'find' ? 'Looking…' : 'Find its models'}
          </button>
        )}
        <button type="button" className="link small" onClick={() => setOpen(false)}>
          Cancel
        </button>
        {setUp && (
          <button type="button" className="link small" onClick={forget}>
            Remove
          </button>
        )}
      </div>
    </form>
  );
}
