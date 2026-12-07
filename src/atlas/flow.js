// The picture of a project before (or without) an AI explaining it, from Bento's own reading alone. An app with real
// screens or a real server is drawn as you → its layers → its outside tools; anything else (a library, a command-line
// tool, a compiler) is drawn as its biggest folders, or, all in one folder, its main files, because file names and
// imports can't tell how its parts talk to each other.
import { projectParts, areaOf, guessRole, fmtN } from './analyze.js';

/**
 * @typedef {{ p: string, lang?: string | null, lines?: number, used?: number, entry?: boolean, layer?: string,
 *   sub?: string, vendored?: boolean }} FileFact
 * @typedef {{ id: string, label: string, kind: string, does?: string, term?: string, layer?: string,
 *   stack?: string, files?: string[] }} FlowNode
 */

/** the project's own code: not docs, tests, settings or code copied in from elsewhere @param {FileFact} f */
const code = (f) =>
  !!f.lang && f.sub !== 'docs' && f.sub !== 'tests' && f.layer !== 'support' && !f.vendored;
// (a file that only passes things on, or a drawer of helpers, says less about it than the files that do the work)
const HELPER =
  /^(index|main|mod|lib|utils?|helpers?|common|constants?|types?|typings?|errors?|exceptions?|globals?|compat|_compat|version|__init__)$/;
/** @param {FileFact} f */
const weight = (f) => {
  const base = (f.p.split('/').pop() || '').replace(/\.[^.]+$/, '').toLowerCase();
  if ((f.lines || 0) < 25) return f.lines || 0;
  const w = (f.used || 0) * 1000 + (f.lines || 0) + (f.entry ? 2000 : 0);
  return HELPER.test(base) ? w / 12 : w;
};
/** @param {FileFact[]} files */
const mainFiles = (files, n = 4) =>
  [...files]
    .sort((a, b) => weight(b) - weight(a))
    .slice(0, n)
    .map((f) => f.p);
/** @param {string} s */
const plainName = (s) => {
  const w = String(s)
    .replace(/[-_.]+/g, ' ')
    .trim();
  return w.charAt(0).toUpperCase() + w.slice(1);
};
/** a file's name on a box: a package's own file (__init__.py, index.js, mod.rs) is named after its folder @param {string} p */
const boxName = (p) => {
  const parts = p.split('/');
  const file = parts.pop() || '';
  const base = file.replace(/\.[^.]+$/, '');
  if (/^(__init__|__main__|index|mod)$/i.test(base) && parts.length) return plainName(parts.pop());
  return plainName(base) || file;
};

/**
 * @param {{ files: FileFact[] }} facts
 * @param {{ id: string, name: string, cat: string, what: string }[]} tools what it's built with (detectStack)
 * @returns {{ nodes: FlowNode[], edges: { from: string, to: string }[], fallback: true }}
 */
export function fallbackFlow(facts, tools = []) {
  const files = (facts?.files || []).filter(code);
  const has = (l) => files.some((f) => f.layer === l);
  // (electron/atlas-core.cjs keeps these two layers only when the project shows evidence of them)
  const app = has('ui') || has('server');
  /** @type {FlowNode[]} */
  const nodes = [
    app
      ? { id: 'you', label: 'You', kind: 'person', does: 'Use the app', term: 'user' }
      : { id: 'you', label: 'You', kind: 'person', does: 'Build on it', term: 'developer' },
  ];
  const layers = [
    ['ui', 'What you see', 'Shows screens and buttons', 'front end'],
    ['server', 'The front door', 'Takes requests in', 'server'],
    ['logic', 'The brains', 'Does the real work', 'business logic'],
    ['data', 'Memory', 'Remembers things', 'data layer'],
  ].filter(([id]) => has(id));
  // never a picture with no boxes: with no layer and no parts (a one-file project, or nothing but pages and
  // settings), its files themselves
  const split =
    (!app || layers.length === 1 ? splitOne(files) : null) ||
    (layers.length
      ? null
      : fileNodes(files.length ? files : (facts?.files || []).filter((f) => !f.vendored)));
  if (split) nodes.push(...split);
  else
    for (const [id, label, does, term] of layers)
      nodes.push({
        id,
        label,
        kind: id === 'data' ? 'store' : 'part',
        does,
        term,
        layer: id,
        files: mainFiles(files.filter((f) => f.layer === id)),
      });
  const edges = split
    ? split.map((n) => ({ from: 'you', to: n.id }))
    : nodes.slice(1).map((n, i) => ({ from: nodes[i].id, to: n.id }));
  const last = nodes[nodes.length - 1].id;
  tools
    .filter((t) =>
      ['db', 'auth', 'pay', 'ai', 'mail', 'bot', 'files', 'host', 'api'].includes(t.cat),
    )
    .slice(0, 3)
    .forEach((term) => {
      nodes.push({
        id: `t-${term.id}`,
        label: term.name,
        kind: 'outside',
        stack: term.id,
        does: term.what.split(/[.,:]/)[0].slice(0, 44),
        term: term.cat,
      });
      edges.push({
        from: nodes.find((n) => n.id === 'server') ? 'server' : last,
        to: `t-${term.id}`,
      });
    });
  return { nodes, edges, fallback: true };
}

/**
 * the project as its parts: folders if it has several, else its main files
 * @param {FileFact[]} files @returns {FlowNode[] | null}
 */
function splitOne(files) {
  const areas = projectParts({ files }, 5).filter((a) => a.files > 1);
  if (areas.length >= 2)
    return areas.slice(0, 4).map((a) => ({
      id: `a-${a.area}`,
      label: plainName(a.area.split('/').pop()),
      kind: 'part',
      does: `${a.files} files, ${fmtN(a.lines)} lines`,
      term: `${a.area}/`,
      layer: a.top?.layer || 'logic',
      files: mainFiles(files.filter((f) => areaOf(f.p) === a.area)),
    }));
  return mainFiles(files, 4).length < 2 ? null : fileNodes(files);
}

/**
 * up to four of its main files as boxes, or the project as one box when it has none
 * @param {FileFact[]} files @returns {FlowNode[]}
 */
function fileNodes(files) {
  const top = mainFiles(files, 4);
  if (!top.length)
    return [{ id: 'project', label: 'The project', kind: 'part', does: 'Its files', term: '' }];
  const names = top.map(boxName);
  return top.map((p, i) => {
    const f = files.find((x) => x.p === p);
    // two files with the same name (app.py and sansio/app.py): the later one says which folder it's in
    const twin = names.indexOf(names[i]) !== i;
    const dir = p.split('/').slice(-2, -1)[0];
    return {
      id: `f-${p}`,
      label: twin && dir ? `${plainName(dir)} ${names[i].toLowerCase()}` : names[i],
      kind: 'part',
      does: guessRole(f) || `${fmtN(f.lines || 0)} lines`,
      term: p.split('/').pop(),
      layer: f.layer || 'logic',
      files: [p],
    };
  });
}
