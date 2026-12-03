// System design, from the basics: designs you break on purpose. Interviews ask "design X" and wait to hear you reason;
// memorised boxes don't help. Every design here starts as the simplest thing that works, drawn as a live diagram. Then
// something breaks (more people, a lost reply, a dead server), you see what goes wrong, and you pick the move that fixes
// it. Each move is one of a few ideas that come back everywhere (the FORCES below), linked to the clever idea in Bento
// that shows it working for real. scripts/check-designs.mjs checks every design is complete and consistent.

/** The six things every design is answering. A move answers a force. */
export const FORCES = [
  {
    id: 'load',
    icon: '👥',
    name: 'More people',
    line: 'One computer can only do so much.',
    moves: [
      ['Many copies behind a load balancer', null],
      ['A cache for what’s asked again and again', 'lru'],
      ['A waiting line, and a fair limit each', 'bucket'],
    ],
  },
  {
    id: 'slow',
    icon: '🐢',
    name: 'Slow parts',
    line: 'Don’t make people wait on the slowest thing.',
    moves: [
      ['Do it later, from a queue', 'kafka'],
      ['Send results as they’re made', null],
      ['Ask twice, take the faster', 'hedge'],
    ],
  },
  {
    id: 'fail',
    icon: '💥',
    name: 'Things break',
    line: 'Servers die and networks drop. Plan for it.',
    moves: [
      ['Copies that take over', 'raft'],
      ['Try again, a little later each time', 'jitter'],
      ['Break things on purpose to practise', 'chaos'],
    ],
  },
  {
    id: 'repeat',
    icon: '🔁',
    name: 'Messages repeat',
    line: 'A message can arrive twice, late, or never.',
    moves: [
      ['A key that makes repeats harmless', 'idem'],
      ['Write events down, never change them', 'kafka'],
      ['Order by when it happened, not when it arrived', 'truetime'],
    ],
  },
  {
    id: 'big',
    icon: '🗄️',
    name: 'Too much data',
    line: 'More than one machine can hold.',
    moves: [
      ['Split it across machines by key', 'ring'],
      ['Tidy later, write fast now', 'lsm'],
      ['Count roughly when exact is too big', 'hll'],
    ],
  },
  {
    id: 'agree',
    icon: '🤝',
    name: 'Must agree',
    line: 'Money and safety can’t be “probably right”.',
    moves: [
      ['One leader, elected by the others', 'raft'],
      ['A ledger: add entries, never edit', 'kafka'],
      ['Know how wrong your clock might be', 'truetime'],
    ],
  },
];

// A design's diagram: nodes on a 100 × 56 board ({ x, y } is the centre), joined by edges that carry moving dots.
// Each break can mark nodes and edges as hurt, then the right move adds nodes and edges (drawn in as you fix it).

export const DESIGNS = [
  {
    id: 'payments',
    title: 'Payments',
    like: 'like Stripe',
    loop: 'openai',
    mins: 15,
    hook: 'Take people’s money. Exactly once, even when everything goes wrong.',
    prompt:
      'Design a payment system: a shop charges a card, the bank approves it, the money moves.',
    skills: ['dist', 'database', 'http'],
    nodes: {
      shop: { x: 8, y: 28, icon: '📱', label: 'Shop app' },
      api: { x: 41, y: 28, icon: '⚙️', label: 'Payments' },
      ledger: { x: 64, y: 46, icon: '📒', label: 'Balances' },
      bank: { x: 88, y: 28, icon: '🏦', label: 'Card network' },
    },
    edges: [
      ['shop', 'api'],
      ['api', 'bank'],
      ['api', 'ledger'],
    ],
    meter: 'Payments charged exactly once',
    breaks: [
      {
        t: 'The reply gets lost',
        force: 'repeat',
        story:
          'The bank charged the card, but the reply never reached the shop. The shop tries again.',
        hurt: { nodes: ['bank'], edges: [['shop', 'api']] },
        bad: '2 charges for 1 coffee',
        ask: 'How do you make trying again safe?',
        options: [
          {
            label: 'Each payment carries a key; a repeat key returns the first result',
            ok: true,
            why: 'The second try finds the key it has already seen and answers with the first result. Nobody pays twice.',
            idea: 'idem',
          },
          {
            label: 'Never try again',
            why: 'Then a lost reply is a lost sale, and the customer doesn’t know if they paid.',
          },
          {
            label: 'A faster server',
            why: 'Speed doesn’t stop a reply getting lost on the way.',
          },
        ],
        add: {
          nodes: { keys: { x: 41, y: 8, icon: '🔑', label: 'Seen keys' } },
          edges: [['api', 'keys']],
        },
        good: '1 charge, however many tries',
      },
      {
        t: 'The bank is down for a minute',
        force: 'fail',
        story: 'The card network stops answering. Every payment in that minute fails.',
        hurt: { nodes: ['bank'], edges: [['api', 'bank']] },
        bad: '1,200 payments failed',
        ask: 'What should happen to payments while the bank is down?',
        options: [
          {
            label: 'Keep them in a queue, and retry after a short, random wait',
            ok: true,
            why: 'Payments wait safely, and the random wait stops everyone retrying at the same instant and knocking the bank over again.',
            idea: 'jitter',
          },
          {
            label: 'Retry instantly, in a loop',
            why: 'Thousands of instant retries hit the bank together the moment it comes back, and knock it over again.',
          },
          {
            label: 'Tell the customer it failed',
            why: 'Most would have worked a minute later. You’d lose the sale for nothing.',
          },
        ],
        add: {
          nodes: { queue: { x: 64, y: 10, icon: '📬', label: 'Retry queue' } },
          edges: [
            ['api', 'queue'],
            ['queue', 'bank'],
          ],
        },
        good: 'All 1,200 went through a minute later',
      },
      {
        t: 'Two servers change a balance at once',
        force: 'agree',
        story:
          'Two payments for the same shop land at the same moment. Each reads the balance, adds its amount, and writes it back.',
        hurt: { nodes: ['ledger'], edges: [['api', 'ledger']] },
        bad: 'The shop is missing $40',
        ask: 'How do you keep balances exactly right?',
        options: [
          {
            label: 'Never edit a balance: add an entry for each payment, and add them up',
            ok: true,
            why: 'Adding an entry can’t overwrite someone else’s. The balance is the sum of the entries, and every cent has a record. That’s a ledger.',
            idea: 'kafka',
          },
          {
            label: 'Whoever writes last wins',
            why: 'That’s exactly the bug: the second write silently erases the first payment.',
          },
          {
            label: 'Lock the whole database for each payment',
            why: 'It’s correct, but one payment at a time won’t survive a busy day.',
          },
        ],
        relabel: { ledger: 'Ledger' },
        good: 'Every cent accounted for',
      },
      {
        t: 'Black Friday: 100× the payments',
        force: 'load',
        story:
          'Shops everywhere have a sale. One Payments server can’t keep up and requests start timing out.',
        hurt: { nodes: ['api'], edges: [['shop', 'api']] },
        bad: '38% of payments time out',
        ask: 'How does Payments handle 100× the traffic?',
        options: [
          {
            label: 'Many identical copies, behind a load balancer that shares the work',
            ok: true,
            why: 'Payments keeps nothing in its own memory (keys and the ledger live elsewhere), so any copy can take any payment. Add copies as traffic grows.',
          },
          {
            label: 'One much bigger server',
            why: 'There’s always a biggest server, and when it dies, everything stops.',
          },
          {
            label: 'Cache the payments',
            why: 'Every payment is new. There’s nothing to reuse, and money can’t be a stale copy.',
            idea: 'lru',
          },
        ],
        add: {
          nodes: {
            lb: { x: 25, y: 28, icon: '⚖️', label: 'Balancer' },
            api2: { x: 41, y: 46, icon: '⚙️', label: 'Payments' },
          },
          edges: [
            ['shop', 'lb'],
            ['lb', 'api'],
            ['lb', 'api2'],
            ['api2', 'ledger'],
          ],
          drop: [['shop', 'api']],
        },
        good: 'Every payment through in under a second',
      },
    ],
    say: [
      'Start simple: app → Payments → bank, with balances in a database.',
      'Retries are safe because every payment has an idempotency key.',
      'If the bank is down, payments wait in a queue and retry with jitter.',
      'Balances are a ledger: entries are added, never edited.',
      'Payments keeps no state, so it scales by adding copies.',
    ],
  },
  {
    id: 'powergrid',
    title: 'Power grid control',
    like: 'like a utility’s control room',
    loop: 'openai',
    mins: 15,
    hook: 'Watch a million sensors and keep the lights on, even when the control room can’t see.',
    prompt:
      'Design the system that watches a power grid’s sensors and sends commands to keep it safe.',
    skills: ['streams', 'dist', 'async'],
    nodes: {
      sensors: { x: 12, y: 28, icon: '📡', label: 'Sensors' },
      ingest: { x: 36, y: 28, icon: '⚙️', label: 'Collector' },
      control: { x: 62, y: 28, icon: '🧠', label: 'Control' },
      grid: { x: 88, y: 28, icon: '⚡', label: 'Breakers' },
    },
    edges: [
      ['sensors', 'ingest'],
      ['ingest', 'control'],
      ['control', 'grid'],
    ],
    meter: 'Faults caught in time',
    breaks: [
      {
        t: 'A million readings a second',
        force: 'big',
        story:
          'Every sensor reports ten times a second. The collector writes each reading to a database, and falls behind.',
        hurt: { nodes: ['ingest'], edges: [['sensors', 'ingest']] },
        bad: 'Readings arrive 4 minutes late',
        ask: 'How do you take in a million readings a second?',
        options: [
          {
            label: 'Append them to a log that many readers can follow at their own pace',
            ok: true,
            why: 'Appending to the end of a log is the fastest write there is. Control, dashboards and history each read it at their own pace.',
            idea: 'kafka',
          },
          {
            label: 'Keep only 1 reading in 100',
            why: 'A fault can start and finish between the readings you kept.',
          },
          {
            label: 'Write each one to the database, but faster',
            why: 'A database that updates and indexes every row can’t keep up with a firehose. The shape of the work is wrong, not the speed.',
          },
        ],
        add: {
          nodes: { log: { x: 36, y: 8, icon: '📜', label: 'Log' } },
          edges: [
            ['ingest', 'log'],
            ['log', 'control'],
          ],
          drop: [['ingest', 'control']],
        },
        good: 'Readings reach Control in 50 ms',
      },
      {
        t: 'The control server dies',
        force: 'fail',
        story: 'The one Control server crashes at 3 a.m. Nobody is sending commands to the grid.',
        hurt: { nodes: ['control'], edges: [['control', 'grid']] },
        bad: '9 minutes with nobody in charge',
        ask: 'How does control survive a crash?',
        options: [
          {
            label: 'Three copies that elect a leader; if it dies, the others pick a new one',
            ok: true,
            why: 'The copies vote. A majority agrees on one leader in about a second, and only the leader gives orders.',
            idea: 'raft',
          },
          {
            label: 'Two copies, both giving orders',
            why: 'When they disagree, one opens a breaker while the other closes it. That’s called split brain.',
          },
          {
            label: 'A spare that someone switches on',
            why: 'At 3 a.m. that’s minutes of nobody in charge, at the worst moment.',
          },
        ],
        add: {
          nodes: {
            control2: { x: 62, y: 10, icon: '🧠', label: 'Copy' },
            control3: { x: 62, y: 46, icon: '🧠', label: 'Copy' },
          },
          edges: [
            ['control', 'control2'],
            ['control', 'control3'],
          ],
        },
        relabel: { control: 'Leader' },
        good: 'A new leader in 1 second',
      },
      {
        t: 'The network splits',
        force: 'fail',
        story:
          'A storm cuts the link to one region. Control can’t see it, and the region can’t hear Control.',
        hurt: { nodes: ['grid'], edges: [['control', 'grid']] },
        bad: 'A region with no orders',
        ask: 'What should that region do on its own?',
        options: [
          {
            label: 'Simple safety rules that run locally, without Control',
            ok: true,
            why: 'Each substation knows the basics (trip on overload) and acts in milliseconds. Control coordinates; it isn’t needed to stay safe.',
          },
          {
            label: 'Wait for Control to come back',
            why: 'A fault during the storm would go unhandled until the link returns.',
          },
          {
            label: 'Shut the region down to be safe',
            why: 'You’d black out a whole region because a cable broke.',
          },
        ],
        add: {
          nodes: { local: { x: 88, y: 46, icon: '🛡️', label: 'Local rules' } },
          edges: [['local', 'grid']],
        },
        good: 'The region stays safe on its own',
      },
      {
        t: 'Clocks disagree',
        force: 'repeat',
        story:
          'One substation’s clock runs 2 seconds fast. Its readings look like they came from the future, and Control acts on them in the wrong order.',
        hurt: { nodes: ['sensors'], edges: [['sensors', 'ingest']] },
        bad: 'A breaker tripped for an old fault',
        ask: 'How do you order events from many clocks?',
        options: [
          {
            label:
              'Stamp each reading with its time and how unsure that time is, and order carefully',
            ok: true,
            why: 'No clock is exact. Knowing how wrong it might be lets you wait out the doubt, or flag readings too close to call.',
            idea: 'truetime',
          },
          {
            label: 'Trust every clock',
            why: 'That’s the bug: one fast clock reorders the whole story.',
          },
          {
            label: 'Use the time each reading arrived',
            why: 'Networks delay some messages more than others, so arrival order isn’t what happened.',
          },
        ],
        relabel: { sensors: 'Sensors ±time' },
        good: 'Events in the order they happened',
      },
    ],
    say: [
      'Sensors stream into an append-only log, which control and dashboards read at their own pace.',
      'Control is three copies with an elected leader, so a crash costs a second.',
      'Substations keep local safety rules, so a network split is safe.',
      'Every reading carries its time and how unsure that time is.',
      'Under it all: assume failure, and design so it’s survivable.',
    ],
  },
  {
    id: 'chatgpt',
    title: 'ChatGPT',
    like: 'a chat assistant',
    loop: 'openai',
    mins: 15,
    hook: 'Answer millions of people at once, on very expensive computers.',
    prompt:
      'Design ChatGPT: people send messages, a model writes the answers, and chats are saved.',
    skills: ['nn', 'cache', 'sharding'],
    nodes: {
      people: { x: 10, y: 28, icon: '💬', label: 'People' },
      front: { x: 36, y: 28, icon: '⚙️', label: 'Front door' },
      gpu: { x: 62, y: 28, icon: '🧠', label: 'Model' },
      chats: { x: 62, y: 48, icon: '🗄️', label: 'Saved chats' },
    },
    edges: [
      ['people', 'front'],
      ['front', 'gpu'],
      ['front', 'chats'],
    ],
    meter: 'People happy with the wait',
    breaks: [
      {
        t: 'An answer takes 20 seconds',
        force: 'slow',
        story:
          'The model writes word by word. People stare at a blank screen until the whole answer is done.',
        hurt: { nodes: ['people'], edges: [['front', 'gpu']] },
        bad: 'Most people leave before the answer',
        ask: 'How do you make 20 seconds feel fast?',
        options: [
          {
            label: 'Send each word as the model writes it',
            ok: true,
            why: 'The first words arrive in under a second and people start reading. The total time is the same; the wait isn’t.',
          },
          {
            label: 'A nicer loading spinner',
            why: 'A spinner for 20 seconds is still 20 seconds of nothing.',
          },
          {
            label: 'Always use a tiny model',
            why: 'Faster, but worse answers for everyone, even people asking for something hard.',
          },
        ],
        relabel: { front: 'Streams words' },
        good: 'First words in 0.4 s',
      },
      {
        t: 'Launch day: the GPUs are full',
        force: 'load',
        story:
          'Ten times more people show up. Every GPU is busy, and new requests pile on until they all time out.',
        hurt: { nodes: ['gpu'], edges: [['front', 'gpu']] },
        bad: 'Everyone times out',
        ask: 'What do you do when demand is bigger than your GPUs?',
        options: [
          {
            label: 'A waiting line, with a fair limit for each person',
            ok: true,
            why: 'Each person gets a bucket of requests that refills over time. GPUs stay busy but never drown, and one heavy user can’t crowd out everyone.',
            idea: 'bucket',
          },
          {
            label: 'Let everyone in',
            why: 'Overloaded GPUs get slower for everyone, so every request times out instead of some.',
          },
          {
            label: 'Buy more GPUs right now',
            why: 'GPUs take weeks or months to arrive. You need an answer today.',
          },
        ],
        add: {
          nodes: { line: { x: 50, y: 10, icon: '🎟️', label: 'Fair line' } },
          edges: [
            ['front', 'line'],
            ['line', 'gpu'],
          ],
          drop: [['front', 'gpu']],
        },
        good: 'Busy, but nobody times out',
      },
      {
        t: 'The same start, a million times',
        force: 'load',
        story:
          'Every chat starts with the same long instructions before the person’s message. The GPUs re-read them every time.',
        hurt: { nodes: ['gpu'] },
        bad: '40% of GPU time spent re-reading',
        ask: 'How do you stop doing the same work over and over?',
        options: [
          {
            label: 'Keep the model’s work on the shared start, and reuse it',
            ok: true,
            why: 'The model’s reading of the shared instructions is kept in memory, and every chat that starts the same way skips straight to the new part. A cache, of work rather than answers.',
            idea: 'lru',
          },
          {
            label: 'Save whole answers and hand them out again',
            why: 'Two people rarely ask exactly the same thing, and answers should fit each person. Reusing whole answers is mostly wrong.',
          },
          {
            label: 'Shorter instructions',
            why: 'Helps a little, but the instructions are there for a reason.',
          },
        ],
        add: {
          nodes: { kv: { x: 86, y: 28, icon: '♻️', label: 'Reused work' } },
          edges: [['gpu', 'kv']],
        },
        good: 'GPUs freed for new work',
      },
      {
        t: 'A billion saved chats',
        force: 'big',
        story:
          'Every chat is saved so people can come back to it. One database can’t hold them all.',
        hurt: { nodes: ['chats'], edges: [['front', 'chats']] },
        bad: 'The database is full and slowing down',
        ask: 'Where do a billion chats live?',
        options: [
          {
            label: 'Split them across many databases by who they belong to',
            ok: true,
            why: 'Each person’s chats live on one database, picked from their id. Adding a database only moves a slice of people, not everyone.',
            idea: 'ring',
          },
          {
            label: 'A bigger database',
            why: 'Buys a few months, then you’re here again with a bigger bill.',
          },
          {
            label: 'Delete chats after a month',
            why: 'People expect to find their chats. Fixing storage by losing data isn’t a design.',
          },
        ],
        add: {
          nodes: { chats2: { x: 86, y: 48, icon: '🗄️', label: 'Saved chats' } },
          edges: [['front', 'chats2']],
        },
        relabel: { chats: 'Chats A–M' },
        relabel2: { chats2: 'Chats N–Z' },
        good: 'Room for every chat, and fast',
      },
    ],
    say: [
      'Answers stream word by word, so people read while the model writes.',
      'A fair line with a limit per person keeps the GPUs busy but never drowning.',
      'Work on shared prompt starts is cached and reused.',
      'Chats are split across databases by user, with consistent hashing.',
      'The scarce thing is GPU time: every choice protects it.',
    ],
  },
];

/** how wide a part is drawn, from its label (board units); the check uses it to keep parts apart */
export const nodeWidth = (label) => Math.max(15, String(label).length * 1.25 + 4);

export const designById = (id) => DESIGNS.find((d) => d.id === id) || null;
export const forceById = (id) => FORCES.find((f) => f.id === id) || null;

/** The diagram after the first k breaks have been fixed: nodes (with labels as relabelled) and edges. */
export function diagramAt(design, k) {
  const nodes = Object.fromEntries(Object.entries(design.nodes).map(([id, n]) => [id, { ...n }]));
  let edges = design.edges.map((e) => [...e]);
  for (const b of design.breaks.slice(0, k)) {
    for (const [id, n] of Object.entries(b.add?.nodes || {})) nodes[id] = { ...n, added: true };
    const drop = (b.add?.drop || []).map((e) => e.join('>'));
    edges = edges.filter((e) => !drop.includes(e.join('>')));
    edges.push(...(b.add?.edges || []).map((e) => [...e]));
    for (const [id, label] of Object.entries({ ...(b.relabel || {}), ...(b.relabel2 || {}) }))
      if (nodes[id]) nodes[id].label = label;
  }
  return { nodes, edges };
}
