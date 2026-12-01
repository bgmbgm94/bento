// The small app the web version opens on (ui/Showcase.jsx): a noodle delivery service, written for this. Its files are
// real code, read by the same analyzer as anyone's project; the words about it are written by hand. Everything is in the
// page, so it opens at once, with no GitHub and no AI.
import { DEMO_NAME, DEMO_ROOT } from '../web.js';
import { FIND_WAY, TOWN } from './showLesson.js';

/** @type {Record<string, string>} */
export const DEMO_FILES = {
  'package.json': `{
  "name": "noodle-run",
  "type": "module",
  "scripts": { "start": "node server/index.js" },
  "dependencies": { "express": "^4.21.0" }
}
`,
  'web/index.html': `<!doctype html>
<title>Noodle Run</title>
<h1>Noodle Run</h1>
<ul id="menu"></ul>
<p id="status"></p>
<script type="module" src="menu.js"></script>
`,
  'web/menu.js': `const menu = document.querySelector('#menu');
const status = document.querySelector('#status');

const dishes = await (await fetch('/menu')).json();

for (const dish of dishes) {
  const button = document.createElement('button');
  button.textContent = dish.name + ', $' + dish.price;
  button.onclick = () => order(dish);
  menu.append(button);
}

async function order(dish) {
  const answer = await fetch('/order/' + dish.id, { method: 'POST' });
  const { minutes } = await answer.json();
  status.textContent = 'Your ' + dish.name + ' gets there in ' + minutes + ' minutes';
}
`,
  'server/index.js': `import express from 'express';
import { dishes } from './dishes.js';
import { takeOrder } from './orders.js';

const app = express();
app.use(express.static('web'));

app.get('/menu', (ask, answer) => answer.json(dishes));
app.post('/order/:id', (ask, answer) => {
  const order = takeOrder(ask.params.id);
  if (!order) return answer.status(404).end();
  answer.json({ minutes: order.minutes });
});

app.listen(3000);
`,
  'server/dishes.js': `export const dishes = [
  { id: 'miso', name: 'Miso ramen', price: 12 },
  { id: 'udon', name: 'Curry udon', price: 11 },
  { id: 'soba', name: 'Cold soba', price: 10 },
];
`,
  'server/orders.js': `import { dishes } from './dishes.js';
import { findWay } from './findWay.js';
import { minutesFor } from './rider.js';
import { saveOrder } from './saved.js';
import { town } from './town.js';

export function takeOrder(id) {
  const dish = dishes.find((d) => d.id === id);
  if (!dish) return null;
  const way = findWay(town.map((row) => [...row]));
  const order = { dish: dish.name, minutes: minutesFor(way), at: Date.now() };
  saveOrder(order);
  return order;
}
`,
  'server/saved.js': `import fs from 'node:fs';

const FILE = 'orders.json';
const saved = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : [];

export function saveOrder(order) {
  saved.push(order);
  fs.writeFileSync(FILE, JSON.stringify(saved));
}
`,
  'server/rider.js': `// ten minutes to cook, then two squares a minute
export function minutesFor(way) {
  return 10 + Math.ceil(way.length / 2);
}
`,
  'server/findWay.js': `${FIND_WAY.replace('function', 'export function')
    .replace(/\n {4}if \(trip.length > far\)[^\n]*\n {4}far = [^\n]*/, '')
    .replace('\n  let far = -1;', '')}
`,
  'server/town.js': `// 0 is a street, 3 is a building
export ${TOWN}
`,
};

const NARR = {
  gist: {
    t: 'gist',
    kind: 'food delivery app',
    one: 'An app that brings noodles to your door.',
    analogy: 'A small shop: a menu, someone taking orders, and a rider who knows the streets.',
    users: 'Anyone hungry.',
    does: ['Shows the menu', 'Takes an order', 'Finds the way', 'Sends a rider'],
  },
  flow: {
    t: 'flow',
    nodes: [
      {
        id: 'you',
        label: 'You',
        kind: 'person',
        does: 'Pick your noodles',
        term: 'user',
        more: 'Everything starts when you press a dish.',
        files: [],
      },
      {
        id: 'menu',
        label: 'The menu',
        kind: 'part',
        does: 'Shows what you can order',
        term: 'web page',
        more: 'The page you see. It asks the server for today’s dishes and makes a button for each one.',
        files: ['web/menu.js', 'web/index.html'],
      },
      {
        id: 'orders',
        label: 'The order desk',
        kind: 'part',
        stack: 'express',
        does: 'Takes your order',
        term: 'server',
        more: 'It checks the dish is on the menu, asks for the way and writes the order down.',
        files: ['server/index.js', 'server/orders.js', 'server/dishes.js'],
      },
      {
        id: 'saved',
        label: 'Saved orders',
        kind: 'store',
        does: 'Remembers every order',
        term: 'file storage',
        more: 'Each order is written to a file, so it’s still there after a restart.',
        files: ['server/saved.js'],
      },
      {
        id: 'rider',
        label: 'The rider',
        kind: 'part',
        does: 'Works out when it arrives',
        term: 'function',
        more: 'It follows the way it’s given, and counts how long the ride takes.',
        files: ['server/rider.js'],
      },
      {
        id: 'way',
        label: 'The route finder',
        kind: 'part',
        does: 'Finds the shortest way',
        term: 'breadth-first search',
        more: 'It looks at every street one step away, then two, then three, until it reaches your door.',
        files: ['server/findWay.js', 'server/town.js'],
      },
    ],
    edges: [
      { from: 'you', to: 'menu', label: 'pick' },
      { from: 'menu', to: 'orders', label: 'order' },
      { from: 'orders', to: 'saved', label: 'save' },
      { from: 'orders', to: 'way', label: 'which way?' },
      { from: 'way', to: 'rider', label: 'the way' },
    ],
  },
  terms: [
    {
      t: 'term',
      term: 'breadth-first search',
      plain: 'Looking at everything one step away, then everything two steps away, and so on.',
      like: 'A ripple spreading in a pond.',
    },
    {
      t: 'term',
      term: 'server',
      plain: 'The program that answers when the page asks for something.',
      like: 'The person behind the counter.',
    },
  ],
  layers: {},
  journeys: [
    {
      t: 'journey',
      title: 'When you order ramen',
      steps: [
        { p: 'web/menu.js', md: 'You press a dish, and the page sends your order.' },
        { p: 'server/index.js', md: 'The server receives it.' },
        { p: 'server/orders.js', md: 'The dish is checked and a rider is sent.' },
        { p: 'server/findWay.js', md: 'The shortest way to your door is found.' },
        { p: 'server/saved.js', md: 'The order is written down.' },
      ],
    },
  ],
  stack: {},
  lang: {
    t: 'lang',
    name: 'JavaScript',
    why: 'The page and the server can be written in the same language.',
    alts: [],
  },
  roles: {
    'web/index.html': 'The page you see.',
    'web/menu.js': 'Draws the menu and sends your order.',
    'server/index.js': 'Answers the page.',
    'server/dishes.js': 'What’s on the menu.',
    'server/orders.js': 'Takes an order.',
    'server/saved.js': 'Writes every order down.',
    'server/rider.js': 'Works out how long the ride takes.',
    'server/findWay.js': 'Finds the shortest way to your door.',
    'server/town.js': 'The streets, as a grid of numbers.',
    'package.json': 'The app’s name and the tools it uses.',
  },
  hot: [],
  learn: ['How does the route finder work?', 'What happens when you press a dish?'],
  build: {
    t: 'build',
    skills: ['JavaScript', 'A small web server'],
    time: 'a weekend',
    mini: 'A list of dishes, and a function that answers how long each takes to arrive.',
  },
  tour: [
    { p: 'web/menu.js', why: 'Where an order starts.' },
    { p: 'server/orders.js', why: 'Where it goes next.' },
    { p: 'server/findWay.js', why: 'The clever part.' },
  ],
};

/** the app as a project Bento has already read, in the shape the cache keeps one */
export async function demoProject() {
  const core = await import('../../electron/atlas-core.cjs');
  const all = Object.keys(DEMO_FILES);
  const facts = core.analyzeFiles({
    all,
    read: (p) => DEMO_FILES[p] ?? null,
    size: (p) => DEMO_FILES[p]?.length || 0,
    root: DEMO_ROOT,
    name: DEMO_NAME,
    max: 100,
  });
  return {
    facts,
    meta: null,
    narr: NARR,
    src: { kind: 'local', root: DEMO_ROOT, name: DEMO_NAME },
    name: DEMO_NAME,
    done: true,
  };
}
