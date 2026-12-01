// What the web version keeps in this browser between visits (IndexedDB): the projects you've taken apart, so opening
// one again is instant and asks GitHub for nothing. The newest 20 stay. Where there's no storage (a private window),
// every call quietly does nothing.
const DB = 'bento-web';
const STORE = 'projects';
const KEEP = 20;

let opening = null;
function open() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return opening;
}
async function run(mode, act) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const store = db.transaction(STORE, mode).objectStore(STORE);
    const req = act(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const get = (key) => run('readonly', (s) => s.get(key)).catch(() => null);
export const all = () => run('readonly', (s) => s.getAll()).catch(() => []);
export async function put(key, value) {
  try {
    if (value == null) {
      await run('readwrite', (s) => s.delete(key));
      return;
    }
    await run('readwrite', (s) => s.put({ ...value, key }, key));
    const rows = await all();
    const old = rows.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(KEEP);
    for (const row of old) await run('readwrite', (s) => s.delete(row.key));
  } catch {}
}
