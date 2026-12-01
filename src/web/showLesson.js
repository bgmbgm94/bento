// The lesson the web version's demo opens (ui/Showcase.jsx): how the demo app's route finder works (demoApp.js). Written by
// hand, block by block, in the shape an AI streams it, so you watch the real lesson screen fill in. Its code is the app's
// own (with a line that draws each step), and it really runs in the page.
export const SHOW_ID = 'show-town';
export const SHOW_Q = 'How does the route finder work?';

const ROWS = [
  '000030000000',
  '033000333300',
  '000030000300',
  '033033300003',
  '003000003300',
  '030033300000',
  '000300000300',
];
export const TOWN = `const town = [
${ROWS.map((row) => `  "${row}",`).join('\n')}
].map((row) => [...row].map(Number));`;

export const FIND_WAY = `function findWay(town) {
  let next = [[0, 0, []]];
  let far = -1;
  while (next.length) {
    const [y, x, trip] = next.shift();
    if (town[y]?.[x] !== 0) continue;
    town[y][x] = 1;
    if (y === 6 && x === 11) return [...trip, [y, x]];
    if (trip.length > far) show(town, "looking for a way");
    far = trip.length;
    for (const [down, right] of [[0, 1], [1, 0], [0, -1], [-1, 0]])
      next.push([y + down, x + right, [...trip, [y, x]]]);
  }
  return [];
}`;

export const CODE = `${TOWN}

${FIND_WAY}

show(town, "the town");
const way = findWay(town);
town[0][0] = 2;
for (const [y, x] of way) town[y][x] = 2;
show(town, way.length ? "the way there" : "no way through");`;

/** the code with one square of the town closed (or opened again) @param {string} code */
export function toggleSquare(code, y, x) {
  const lines = code.split('\n');
  const rows = lines.flatMap((line, i) => (/^\s*"[03]{12}",?\s*$/.test(line) ? [i] : []));
  if (rows.length !== 7 || !rows[y] || x < 0 || x > 11) return null;
  const line = lines[rows[y]];
  const at = line.indexOf('"') + 1 + x;
  lines[rows[y]] = line.slice(0, at) + (line[at] === '0' ? '3' : '0') + line.slice(at + 1);
  return lines.join('\n');
}

const PLAIN = [
  'the town, seen from above: 0 is a street, 3 is a building',
  ...ROWS.map((_, i) => `row ${i + 1}`),
  'turn it into a grid of numbers',
  '',
  'to find the shortest way through a town:',
  'start in the top left corner',
  'nothing has been looked at yet',
  'while there are places left to try:',
  'take the nearest one',
  'skip buildings and places already seen',
  'mark it as seen',
  'reached the door? that’s the way',
  'one step further out? draw the town',
  'remember how far out we are',
  'look right, down, left and up',
  'try each of those later',
  '',
  'there’s no way through',
  '',
  '',
  'draw the town',
  'find the way',
  'paint the kitchen',
  'paint the way',
  'draw the town',
];

export const SHOW_BLOCKS = [
  {
    t: 'title',
    title: 'How the rider finds the shortest way',
    kicker: 'from Noodle Run',
    lang: 'javascript',
    concepts: [],
  },
  {
    t: 'p',
    md: 'Drop a stone in a pond and the ripple reaches the nearest edge first. The route finder works the same way: it tries every street one step away, then two steps, then three.',
  },
  { t: 'code', file: 'findWay.js', code: CODE },
  { t: 'pseudo', lines: PLAIN },
  {
    t: 'p',
    md: 'Because [[15|the nearest place comes first]], the first time it reaches your door it has found the shortest way. Programmers call this **breadth-first search**.',
  },
  {
    t: 'quiz',
    q: 'Why is the first route it finds also the shortest?',
    choices: ['It tries nearer places first', 'It checks every route', 'It gets lucky'],
    answer: 0,
    why: 'Everything closer was already tried before it got there.',
  },
];
