// The lesson the web version's showcase plays (ui/Showcase.jsx): written by hand, block by block, in the shape an AI
// streams it, so you watch the real lesson screen fill in. Its code is real and runs in the page.
export const SHOW_ID = 'show-town';
export const SHOW_Q = 'How does a map find the shortest way?';

const CODE = `function findWay(town) {
  let next = [[0, 0, []]];
  let far = -1;
  while (next.length) {
    const [y, x, trip] = next.shift();
    if (town[y]?.[x] !== 0) continue;
    town[y][x] = 1;
    if (y === 6 && x === 11) {
      for (const [a, b] of [...trip, [y, x]]) town[a][b] = 2;
      return;
    }
    if (trip.length > far) show(town, "looking around");
    far = trip.length;
    for (const [down, right] of [[0, 1], [1, 0], [0, -1], [-1, 0]])
      next.push([y + down, x + right, [...trip, [y, x]]]);
  }
}

// 0 is a street, 3 is a building
const town = [
  "000030000000",
  "033000333300",
  "000030000300",
  "033033300003",
  "003000003300",
  "030033300000",
  "000300000300",
].map((row) => [...row].map(Number));

findWay(town);
show(town, "the shortest way, in orange");`;

// the showcase closes one street (second row, fifth square) to show that the code is live
export const CLOSED = CODE.replace('"033000333300"', '"033030333300"');

export const SHOW_BLOCKS = [
  {
    t: 'title',
    title: 'How a map finds the shortest way',
    kicker: 'algorithms',
    lang: 'javascript',
    concepts: [],
  },
  {
    t: 'p',
    md: 'Drop a stone in a pond and the ripple reaches the nearest edge first. A map can search the same way: try every street one step away, then two steps, then three.',
  },
  { t: 'code', file: 'town.js', code: CODE },
  {
    t: 'pseudo',
    lines: [
      'to find the shortest way through a town:',
      'start in the top left corner',
      'nothing has been looked at yet',
      'while there are places left to try:',
      'take the nearest one',
      'skip buildings and places already seen',
      'mark it as seen',
      'is this the bottom right corner?',
      'paint the trip that got here',
      'and stop',
      '',
      'one step further out? draw the town',
      'remember how far out we are',
      'look right, down, left and up',
      'try each of those later',
      '',
      '',
      '',
      'what the numbers mean',
      'the town, seen from above:',
      'row 1',
      'row 2',
      'row 3',
      'row 4',
      'row 5',
      'row 6',
      'row 7',
      'turn it into a grid of numbers',
      '',
      'find the way',
      'draw the finished route',
    ],
  },
  {
    t: 'notes',
    items: [
      {
        from: 5,
        to: 5,
        label: 'nearest first',
        text: 'Places wait in line in the order they were found, so the nearest is always tried first.',
      },
    ],
  },
  {
    t: 'term',
    term: 'breadth-first search',
    plain: 'Looking at everything one step away, then everything two steps away, and so on.',
    like: 'A ripple spreading in a pond.',
  },
  {
    t: 'p',
    md: 'Because [[5|the nearest place comes first]], the first time it reaches the goal it has found the shortest way. No other trip can be shorter. Programmers call this **breadth-first search**.',
  },
  {
    t: 'quiz',
    q: 'Why is the first route it finds also the shortest?',
    choices: ['It tries nearer places first', 'It checks every route', 'It gets lucky'],
    answer: 0,
    why: 'Everything closer was already tried before it got there.',
  },
];
