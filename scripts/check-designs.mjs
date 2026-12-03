// Checks every system design (src/designs.js) is complete and consistent: each break has exactly one right move and a
// reason for every option, names a real force, hurts and adds only parts that exist at that point, links real clever
// ideas, and ends with what to say in the interview. Also that the forces link real ideas.
// node scripts/check-designs.mjs
import { DESIGNS, FORCES, diagramAt, nodeWidth } from '../src/designs.js';
import { ideaById } from '../src/ideas.js';
import { SKILLS } from '../src/skills.js';

const SK = new Set(SKILLS.map((x) => x[0]));
const forceIds = new Set(FORCES.map((f) => f.id));
let bad = 0;
const fail = (m) => {
  bad++;
  console.log('✗ ' + m);
};
for (const f of FORCES)
  for (const [, idea] of f.moves)
    if (idea && !ideaById[idea]) fail(`force ${f.id}: no clever idea “${idea}”`);
const ids = new Set();
for (const d of DESIGNS) {
  if (ids.has(d.id)) fail(`two designs are called ${d.id}`);
  ids.add(d.id);
  for (const k of ['title', 'hook', 'prompt', 'meter']) if (!d[k]) fail(`${d.id}: no ${k}`);
  if (!d.skills?.length || d.skills.some((s) => !SK.has(s)))
    fail(`${d.id}: its skills aren't all real skills`);
  if (!d.breaks?.length) fail(`${d.id}: no breaks`);
  if (!(d.say?.length >= 3)) fail(`${d.id}: needs at least 3 lines of “say it in the interview”`);
  d.breaks.forEach((b, k) => {
    const at = `${d.id} break ${k + 1}`;
    const { nodes, edges } = diagramAt(d, k);
    const has = (e) => edges.some((x) => x[0] === e[0] && x[1] === e[1]);
    if (!forceIds.has(b.force)) fail(`${at}: no force “${b.force}”`);
    for (const key of ['t', 'story', 'bad', 'ask', 'good']) if (!b[key]) fail(`${at}: no ${key}`);
    for (const n of b.hurt?.nodes || [])
      if (!nodes[n]) fail(`${at}: hurts a part that isn't there yet: ${n}`);
    for (const e of b.hurt?.edges || [])
      if (!has(e)) fail(`${at}: hurts a link that isn't there: ${e.join(' → ')}`);
    const right = b.options.filter((o) => o.ok);
    if (right.length !== 1) fail(`${at}: needs exactly one right move (has ${right.length})`);
    if (b.options.length < 2 || b.options.length > 4) fail(`${at}: 2 to 4 options`);
    for (const o of b.options) {
      if (!o.label || !o.why) fail(`${at}: every option needs a label and a why`);
      if (o.idea && !ideaById[o.idea]) fail(`${at}: no clever idea “${o.idea}”`);
    }
    const after = diagramAt(d, k + 1);
    for (const e of after.edges)
      if (!after.nodes[e[0]] || !after.nodes[e[1]])
        fail(`${at}: a link to a part that doesn't exist: ${e.join(' → ')}`);
    for (const e of b.add?.drop || [])
      if (!has(e)) fail(`${at}: drops a link that isn't there: ${e.join(' → ')}`);
    for (const id of Object.keys({ ...(b.relabel || {}), ...(b.relabel2 || {}) }))
      if (!after.nodes[id]) fail(`${at}: renames a part that doesn't exist: ${id}`);
    // parts stay on the board and don't sit on top of each other
    const pts = Object.entries(after.nodes);
    for (const [id, n] of pts) {
      const w = nodeWidth(n.label) / 2;
      if (n.x - w < 0 || n.x + w > 100 || n.y < 5 || n.y > 51)
        fail(`${at}: ${id} is off the board`);
    }
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        if (
          Math.abs(pts[i][1].x - pts[j][1].x) <
            (nodeWidth(pts[i][1].label) + nodeWidth(pts[j][1].label)) / 2 + 1 &&
          Math.abs(pts[i][1].y - pts[j][1].y) < 13
        )
          fail(`${at}: ${pts[i][0]} and ${pts[j][0]} overlap`);
  });
  if (!bad) console.log(`✓ design ${d.id}: ${d.breaks.length} breaks`);
}
if (bad) process.exit(1);
console.log(`all ${DESIGNS.length} designs check out`);
