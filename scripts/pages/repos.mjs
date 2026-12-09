// "How X works": popular open-source projects, taken apart in plain words. One entry is one page at
// takeitapart.app/how/<slug>/ (built by scripts/build-pages.mjs).
//
// These are written by hand, from reading the code. Every `path` is checked against the real repo by
// `node scripts/build-pages.mjs --verify`, which also pins each page's links to the commit it was checked at
// (scripts/pages/repos.lock.json), so a link keeps pointing at the code the page describes.
//
// Adding a project: copy an entry, read the code, write what is true, then run --verify.
//   parts    the picture: four to six parts, in the order things flow (`path` is a file or a folder)
//   journey  one thing someone does, followed through the code
//   clever   one idea worth stealing
//   see      related /algorithms/ pages, by their Bento id (optional)

export const REPOS = [
  {
    repo: 'facebook/react',
    slug: 'react',
    name: 'React',
    kind: 'JavaScript library for building screens',
    one: 'You describe what the screen should look like. React works out the smallest set of changes to make it so.',
    like: 'An editor with two drafts of a page: the one on screen and the one being rewritten. Only the differences get printed.',
    parts: [
      {
        icon: '🧩',
        name: 'Your components',
        does: 'Functions that return what the screen should show.',
        path: 'packages/react',
      },
      {
        icon: '🌳',
        name: 'The reconciler',
        does: 'Keeps a tree of every component, re-runs the ones that changed, and compares old with new.',
        path: 'packages/react-reconciler',
      },
      {
        icon: '⏱️',
        name: 'The scheduler',
        does: 'Decides what to work on next, and stops every few milliseconds so the page stays responsive.',
        path: 'packages/scheduler',
      },
      {
        icon: '🖥️',
        name: 'The DOM renderer',
        does: 'Turns the changes into real edits to the page, and listens for clicks and keys.',
        path: 'packages/react-dom-bindings',
      },
    ],
    journey: {
      title: 'You call setCount(1)',
      steps: [
        {
          t: 'The hook writes down an update and its priority. Nothing on screen changes yet.',
          path: 'packages/react-reconciler/src/ReactFiberHooks.js',
        },
        {
          t: 'The root is marked as having work, and the scheduler queues it.',
          path: 'packages/scheduler/src/forks/Scheduler.js',
        },
        {
          t: 'The work loop walks the tree. For each component that changed, it calls your function again.',
          path: 'packages/react-reconciler/src/ReactFiberWorkLoop.js',
        },
        {
          t: 'What your function returned is compared with last time, child by child, and each difference is flagged.',
          path: 'packages/react-reconciler/src/ReactChildFiber.js',
        },
        {
          t: 'When the whole tree is done, every flagged change is applied to the page in one go.',
          path: 'packages/react-reconciler/src/ReactFiberCommitWork.js',
        },
        {
          t: 'The DOM renderer makes the real edit: here, one piece of text.',
          path: 'packages/react-dom-bindings/src/client/ReactFiberConfigDOM.js',
        },
      ],
    },
    clever: {
      title: 'Rendering can be paused',
      md: 'The work loop does one component at a time and asks `shouldYield()` between each. If about 5 milliseconds have passed, it stops and lets the browser handle a keypress or paint a frame, then carries on where it left off. That only works because React builds the next screen in a second tree and never touches the page until that tree is finished.',
      path: 'packages/react-reconciler/src/ReactFiberWorkLoop.js',
    },
    terms: [
      {
        term: 'fiber',
        plain: 'React’s own record of one component: its state, its children, and what changed.',
      },
      { term: 'render phase', plain: 'Working out what changed. It can be paused or thrown away.' },
      { term: 'commit phase', plain: 'Applying the changes to the page. It happens in one go.' },
      {
        term: 'hook',
        plain:
          'A way for a function component to keep something between renders. Hooks are stored in a list, in call order, which is why their order can’t change.',
      },
    ],
    ask: [
      'Why can’t I call a hook inside an if?',
      'What is a key for in a list?',
      'How does useEffect know when to run?',
    ],
  },
  {
    repo: 'expressjs/express',
    slug: 'express',
    name: 'Express',
    kind: 'web framework for Node.js',
    one: 'A request comes in and passes through a list of functions, in order, until one of them answers.',
    like: 'A mail room: each desk looks at the letter, then either answers it or passes it to the next desk.',
    parts: [
      {
        icon: '🚪',
        name: 'The app',
        does: 'One function that Node calls for every request. It holds your settings and your routes.',
        path: 'lib/application.js',
      },
      {
        icon: '🧭',
        name: 'The router',
        does: 'The list of functions, and the matching of each request’s path against them.',
        ext: 'pillarjs/router',
        note: 'its own package since Express 5',
      },
      {
        icon: '📥',
        name: 'The request',
        does: 'Node’s request, with helpers added: the query, the IP, which content types are accepted.',
        path: 'lib/request.js',
      },
      {
        icon: '📤',
        name: 'The response',
        does: 'Node’s response, with helpers added: send, json, status, redirect, render.',
        path: 'lib/response.js',
      },
      {
        icon: '🖼️',
        name: 'Views',
        does: 'Finds a template file and the engine that can draw it.',
        path: 'lib/view.js',
      },
    ],
    journey: {
      title: 'A browser asks for GET /hello',
      steps: [
        {
          t: 'Node’s HTTP server calls the app, because the app is itself a function of (req, res).',
          path: 'lib/express.js',
        },
        {
          t: 'The app gives the request and response their extra helpers, then hands both to the router.',
          path: 'lib/application.js',
        },
        {
          t: 'The router goes down its list. Each entry checks whether the path and the method match.',
          ext: 'pillarjs/router',
        },
        {
          t: 'A middleware that matches does its job (say, reading the JSON body) and calls next().',
        },
        { t: 'Your handler for /hello matches and calls res.send("hi").', path: 'lib/response.js' },
        {
          t: 'send works out the content type and length, adds an ETag, and ends the response.',
          path: 'lib/response.js',
        },
      ],
    },
    clever: {
      title: 'The app is just a function',
      md: '`express()` returns a plain function, `app(req, res, next)`, with the methods you know copied onto it. Because it is a function with the same shape as any handler, a whole Express app can be mounted inside another one with `app.use("/admin", adminApp)`. Apps, routers and middleware are all the same kind of thing.',
      path: 'lib/express.js',
    },
    terms: [
      {
        term: 'middleware',
        plain:
          'A function that sees every request on its way through, and can change it, answer it, or pass it on.',
      },
      {
        term: 'next()',
        plain:
          'How a function says “not mine, try the next one”. Calling it with an error skips ahead to the error handlers.',
      },
      {
        term: 'route',
        plain: 'A path and a method (GET /hello) joined to the function that answers it.',
      },
    ],
    ask: [
      'How does Express know a function is an error handler?',
      'What does app.use do differently from app.get?',
      'Where does req.body come from?',
    ],
  },
  {
    repo: 'pallets/flask',
    slug: 'flask',
    name: 'Flask',
    kind: 'web framework for Python',
    one: 'You write a function for each address. Flask finds the right one for a request, calls it, and turns what it returns into a response.',
    like: 'A receptionist with a list of who handles what: reads the request, calls the right person, and sends back their answer.',
    parts: [
      {
        icon: '🧱',
        name: 'The app',
        does: 'One object that knows your routes and settings, and is what the web server calls.',
        path: 'src/flask/app.py',
      },
      {
        icon: '🧭',
        name: 'Routing',
        does: 'The @app.route decorator records each address and its function. Matching is done by Werkzeug.',
        path: 'src/flask/sansio/scaffold.py',
      },
      {
        icon: '🎒',
        name: 'The context',
        does: 'What belongs to the request being handled now: the request, the session, and a scratch space called g.',
        path: 'src/flask/ctx.py',
      },
      {
        icon: '🌐',
        name: 'The globals',
        does: 'request, session, g and current_app: names you import once that always mean “the current one”.',
        path: 'src/flask/globals.py',
      },
      {
        icon: '🖼️',
        name: 'Templates',
        does: 'render_template fills an HTML file with your values, using Jinja.',
        path: 'src/flask/templating.py',
      },
      {
        icon: '🍪',
        name: 'Sessions',
        does: 'Remembers a visitor between requests in a cookie that is signed, so it can’t be changed.',
        path: 'src/flask/sessions.py',
      },
    ],
    journey: {
      title: 'A browser asks for /hello',
      steps: [
        {
          t: 'The web server calls the app with the raw request. That call lands in wsgi_app.',
          path: 'src/flask/app.py',
        },
        {
          t: 'Flask makes a context for this request and pushes it, so `request` now means this one.',
          path: 'src/flask/ctx.py',
        },
        {
          t: 'Any functions you marked @before_request run first. One of them can answer early.',
          path: 'src/flask/app.py',
        },
        {
          t: 'The address is matched to an endpoint, and your view function is called.',
          path: 'src/flask/app.py',
        },
        {
          t: 'Whatever you returned (text, a dict, a tuple with a status) is turned into a real response by make_response.',
          path: 'src/flask/app.py',
        },
        {
          t: 'The @after_request functions run, the response goes out, and the context is popped.',
        },
      ],
    },
    clever: {
      title: 'A global that is different for everyone',
      md: '`from flask import request` looks like one shared variable, yet two requests handled at the same moment each see their own. `request` is a proxy: every time you touch it, it looks up the context of whoever is running right now, kept in a Python context variable. You get the ease of a global without passing `request` into every function.',
      path: 'src/flask/globals.py',
    },
    terms: [
      {
        term: 'WSGI',
        plain:
          'The agreed way a Python web server hands a request to an app: one function call per request.',
      },
      { term: 'view function', plain: 'Your function that answers one address.' },
      { term: 'blueprint', plain: 'A group of routes you can write once and plug into an app.' },
      {
        term: 'Werkzeug',
        plain:
          'The library under Flask that does the HTTP work: matching addresses, parsing requests, building responses.',
      },
    ],
    ask: [
      'What can a view function return?',
      'How does url_for find an address?',
      'Why do I get “working outside of request context”?',
    ],
  },
  {
    repo: 'redis/redis',
    slug: 'redis',
    name: 'Redis',
    kind: 'in-memory data store',
    one: 'One big dictionary held in memory, answered by a single loop that takes one command at a time.',
    like: 'One very fast clerk at one desk. Nobody else touches the filing cabinet, so nothing ever needs a lock.',
    parts: [
      {
        icon: '🔁',
        name: 'The event loop',
        does: 'Waits on thousands of connections at once, and wakes when any of them has something to say.',
        path: 'src/ae.c',
      },
      {
        icon: '🔌',
        name: 'Networking',
        does: 'Reads bytes from a client, cuts them into a command and its arguments, and queues the reply.',
        path: 'src/networking.c',
      },
      {
        icon: '🎛️',
        name: 'The server',
        does: 'Looks the command up in a table, checks it is allowed, and runs it.',
        path: 'src/server.c',
      },
      {
        icon: '🗂️',
        name: 'The keyspace',
        does: 'The dictionary itself: every key, and the value it points to.',
        path: 'src/db.c',
      },
      {
        icon: '🧮',
        name: 'The data types',
        does: 'Strings, lists, hashes, sorted sets: one file of commands for each.',
        path: 'src/t_string.c',
      },
      {
        icon: '💾',
        name: 'Persistence',
        does: 'Saves memory to disk, as a snapshot or as a log of every write.',
        path: 'src/rdb.c',
      },
    ],
    journey: {
      title: 'A client sends SET name lin',
      steps: [
        {
          t: 'The connection has bytes waiting, so the event loop calls the function that reads them.',
          path: 'src/ae.c',
        },
        { t: 'The bytes are parsed into three pieces: SET, name, lin.', path: 'src/networking.c' },
        { t: 'The server finds SET in its command table and calls it.', path: 'src/server.c' },
        { t: 'The SET command stores the value under the key.', path: 'src/t_string.c' },
        { t: 'The key goes into the dictionary for the current database.', path: 'src/db.c' },
        {
          t: 'The reply “OK” is queued for the client. The write is also passed to the log on disk, if that is switched on, and to any replicas.',
          path: 'src/aof.c',
        },
      ],
    },
    clever: {
      title: 'Growing the table without stopping',
      md: 'When the dictionary gets full it needs a bigger table, and moving millions of keys at once would freeze every client. So Redis keeps **two** tables and moves a few buckets on each operation. Lookups check both until the move is finished. Nobody waits, and the cost of growing is spread over thousands of commands.',
      path: 'src/dict.c',
    },
    terms: [
      {
        term: 'single-threaded',
        plain: 'Commands run one after another on one thread, so two can never clash.',
      },
      { term: 'RDB', plain: 'A snapshot of everything in memory, written to one file.' },
      { term: 'AOF', plain: 'A log of every write. Replaying it rebuilds the data.' },
      {
        term: 'eviction',
        plain:
          'What Redis throws away when memory is full. It samples a few keys and removes the best candidate.',
      },
    ],
    see: ['lru', 'bloom', 'hll'],
    ask: [
      'How can one thread serve thousands of clients?',
      'What happens to my data if Redis crashes?',
      'How does a key expire?',
    ],
  },
  {
    repo: 'karpathy/nanoGPT',
    slug: 'nanogpt',
    name: 'nanoGPT',
    kind: 'small GPT you can train yourself',
    one: 'Text becomes numbers, a model learns to guess the next number, and guessing again and again writes new text.',
    like: 'Autocomplete, trained from nothing: show it a lot of writing and it learns what tends to come next.',
    parts: [
      {
        icon: '🔢',
        name: 'Prepare',
        does: 'Turns a text file into a long list of numbers (tokens) and saves it.',
        path: 'data/shakespeare_char/prepare.py',
      },
      {
        icon: '🧠',
        name: 'The model',
        does: 'The whole GPT in about 300 lines: attention, the layers, and the function that writes text.',
        path: 'model.py',
      },
      {
        icon: '🏋️',
        name: 'Training',
        does: 'Shows the model random pieces of the text, measures how wrong its guesses are, and nudges it.',
        path: 'train.py',
      },
      {
        icon: '✍️',
        name: 'Sampling',
        does: 'Loads a trained model and lets it write.',
        path: 'sample.py',
      },
      {
        icon: '⚙️',
        name: 'Configs',
        does: 'Small files that set the size of the model and how long to train.',
        path: 'config',
      },
    ],
    journey: {
      title: 'Training on Shakespeare, then asking it to write',
      steps: [
        {
          t: 'prepare.py gives every character a number and writes the text out as numbers.',
          path: 'data/shakespeare_char/prepare.py',
        },
        {
          t: 'train.py picks random stretches of those numbers. The target for each is the same stretch moved along by one.',
          path: 'train.py',
        },
        {
          t: 'The model guesses the next number at every position, and the loss says how wrong it was.',
          path: 'model.py',
        },
        {
          t: 'The error flows backwards, and every weight moves a little in the direction that would have been less wrong.',
          path: 'train.py',
        },
        { t: 'After many rounds, a checkpoint is saved.' },
        {
          t: 'sample.py feeds in a start, takes the model’s guess for the next character, adds it on, and repeats.',
          path: 'sample.py',
        },
      ],
    },
    clever: {
      title: 'It is never allowed to look ahead',
      md: 'In training the model sees a whole stretch of text at once and learns a guess for every position in a single pass. That would be cheating, since the answer to “what comes next” is sitting right there. The causal mask stops it: each position can only attend to the ones before it. One mask turns one stretch of text into hundreds of honest practice questions.',
      path: 'model.py',
    },
    terms: [
      {
        term: 'token',
        plain:
          'A piece of text as a number. Here, one character; in bigger models, a chunk of a word.',
      },
      {
        term: 'attention',
        plain:
          'How each position looks back at earlier ones and decides which matter for its guess.',
      },
      {
        term: 'loss',
        plain: 'One number for how wrong the guesses were. Training is making it go down.',
      },
      {
        term: 'temperature',
        plain:
          'How adventurous the writing is. Low picks the likeliest next token; high takes more chances.',
      },
    ],
    ask: [
      'What does attention actually compute?',
      'Why does the loss go down?',
      'What changes between this and a big GPT?',
    ],
  },
  {
    repo: 'karpathy/micrograd',
    slug: 'micrograd',
    name: 'micrograd',
    kind: 'tiny engine for training neural networks',
    one: 'Every number remembers how it was made, so the answer can be traced back to say how much each input mattered.',
    like: 'A receipt for a calculation. Read it backwards and you can see what each item added to the total.',
    parts: [
      {
        icon: '🔢',
        name: 'Value',
        does: 'A number that also keeps its parents, the operation that made it, and its gradient.',
        path: 'micrograd/engine.py',
      },
      {
        icon: '➕',
        name: 'The operations',
        does: 'Add, multiply, power, relu. Each makes a new Value and knows how to pass blame back to its inputs.',
        path: 'micrograd/engine.py',
      },
      {
        icon: '⏪',
        name: 'backward()',
        does: 'Orders every Value so parents come first, then walks back from the answer.',
        path: 'micrograd/engine.py',
      },
      {
        icon: '🧠',
        name: 'The network',
        does: 'Neurons, layers and a small network, built from nothing but Values.',
        path: 'micrograd/nn.py',
      },
    ],
    journey: {
      title: 'You compute c = a * b + a, then call c.backward()',
      steps: [
        {
          t: 'a * b makes a new Value that remembers a and b, and a small function for passing blame back.',
          path: 'micrograd/engine.py',
        },
        { t: 'Adding a makes another Value on top. The calculation is now a graph.' },
        {
          t: 'backward() lists every Value in order, so each comes after the ones it was made from.',
          path: 'micrograd/engine.py',
        },
        { t: 'The answer’s gradient is set to 1: it matters fully to itself.' },
        {
          t: 'Walking the list in reverse, each Value hands its gradient to its parents, scaled by how much they affected it.',
        },
        { t: 'a was used twice, so it receives blame twice, and the two are added.' },
      ],
    },
    clever: {
      title: 'Each operation carries its own way back',
      md: 'There is no big table of derivatives. When `a * b` runs, it stores a tiny function on the result that knows one thing: for multiplication, a’s share of the blame is b’s value, and the other way round. Backpropagation is then just calling those tiny functions in the right order. That is the whole engine, in under 100 lines.',
      path: 'micrograd/engine.py',
    },
    terms: [
      { term: 'gradient', plain: 'How much the answer changes if you nudge this number a little.' },
      {
        term: 'backpropagation',
        plain:
          'Working out every gradient in one pass, starting at the answer and going backwards.',
      },
      {
        term: 'chain rule',
        plain: 'If a affects b and b affects c, multiply the two effects to get a’s effect on c.',
      },
    ],
    ask: [
      'Why do gradients add up with +=?',
      'What does the topological order protect against?',
      'How does a neuron use Value?',
    ],
  },
  {
    repo: 'sqlite/sqlite',
    slug: 'sqlite',
    name: 'SQLite',
    kind: 'database in a single file',
    one: 'Your SQL is compiled into a small program, and a tiny virtual machine runs it against one file on disk.',
    like: 'A librarian who turns your question into a step-by-step plan first, then walks the shelves following it.',
    note: 'SQLite is developed in its own version control system (Fossil). The GitHub repo is the official mirror.',
    parts: [
      {
        icon: '✂️',
        name: 'Tokenizer',
        does: 'Cuts the SQL text into words and symbols.',
        path: 'src/tokenize.c',
      },
      {
        icon: '🌿',
        name: 'Parser',
        does: 'Checks the grammar and builds a tree of what you asked for.',
        path: 'src/parse.y',
      },
      {
        icon: '🧭',
        name: 'Planner',
        does: 'Chooses how to find the rows: which index, which table first.',
        path: 'src/where.c',
      },
      {
        icon: '⚙️',
        name: 'Virtual machine',
        does: 'Runs the compiled program, one small instruction at a time.',
        path: 'src/vdbe.c',
      },
      {
        icon: '🌳',
        name: 'B-tree',
        does: 'Keeps each table and index sorted, so any row is a few steps away.',
        path: 'src/btree.c',
      },
      {
        icon: '📄',
        name: 'Pager',
        does: 'Reads and writes the file in fixed-size pages, and makes a change all-or-nothing.',
        path: 'src/pager.c',
      },
    ],
    journey: {
      title: 'SELECT name FROM users WHERE id = 7',
      steps: [
        {
          t: 'The text is cut into tokens: SELECT, name, FROM, users, and so on.',
          path: 'src/tokenize.c',
        },
        {
          t: 'The parser turns the tokens into a tree: which columns, which table, which condition.',
          path: 'src/parse.y',
        },
        {
          t: 'The planner sees that id is the table’s key (when it is), so one direct lookup will do.',
          path: 'src/where.c',
        },
        {
          t: 'A short program is generated: open the table, seek to row 7, read a column, return a row.',
          path: 'src/select.c',
        },
        {
          t: 'The virtual machine runs it. “Seek” walks down the B-tree to the row.',
          path: 'src/vdbe.c',
        },
        {
          t: 'The B-tree asks the pager for the pages it needs, and the pager reads them from the file or its cache.',
          path: 'src/pager.c',
        },
      ],
    },
    clever: {
      title: 'Every query becomes a program',
      md: 'SQLite doesn’t walk your query directly. It compiles it into bytecode for its own small virtual machine, with instructions like *open this table*, *seek to this row*, *read column 2*. Put `EXPLAIN` in front of any query and SQLite prints the program. Compiling once and running many times is also why a prepared statement is fast the second time.',
      path: 'src/vdbe.c',
    },
    terms: [
      {
        term: 'B-tree',
        plain:
          'A sorted tree with many keys per node, shaped so that reading one row touches only a few pages.',
      },
      {
        term: 'page',
        plain: 'A fixed-size block of the file. Everything is read and written a page at a time.',
      },
      {
        term: 'journal',
        plain: 'A note of what a change is about to overwrite, so a crash halfway can be undone.',
      },
      {
        term: 'prepared statement',
        plain: 'A query already compiled to bytecode, ready to run again with new values.',
      },
    ],
    see: ['lsm', 'bloom'],
    ask: [
      'How does an index make a query faster?',
      'What happens if the power goes out mid-write?',
      'What is WAL mode?',
    ],
  },
  {
    repo: 'fastapi/fastapi',
    slug: 'fastapi',
    name: 'FastAPI',
    kind: 'web framework for Python APIs',
    one: 'You write a function with type hints. FastAPI reads the hints to check the request, convert the values and write the docs.',
    like: 'A form that builds itself from a job description: the same description checks what people fill in.',
    parts: [
      {
        icon: '🧱',
        name: 'The app',
        does: 'The object you create. It is a Starlette app with FastAPI’s routing on top.',
        path: 'fastapi/applications.py',
      },
      {
        icon: '🧭',
        name: 'Routing',
        does: 'Each @app.get wraps your function in a route that knows how to feed it.',
        path: 'fastapi/routing.py',
      },
      {
        icon: '🔎',
        name: 'Dependencies',
        does: 'Reads your function’s parameters and works out where each value comes from.',
        path: 'fastapi/dependencies/utils.py',
      },
      {
        icon: '🏷️',
        name: 'Parameters',
        does: 'Query, Path, Body, Header, Depends: ways to say where a value lives.',
        path: 'fastapi/params.py',
      },
      {
        icon: '📚',
        name: 'The docs',
        does: 'Builds the OpenAPI description of your API, and the page at /docs.',
        path: 'fastapi/openapi/utils.py',
      },
    ],
    journey: {
      title: 'GET /items/7?q=tea reaches read_item(item_id: int, q: str)',
      steps: [
        {
          t: 'When the app starts, your function’s signature is read once: item_id is in the path, q is in the query.',
          path: 'fastapi/dependencies/utils.py',
        },
        {
          t: 'A request arrives through the server, and the router finds the route whose path matches.',
          path: 'fastapi/routing.py',
        },
        {
          t: 'Each value is pulled from where it lives, and "7" is checked and turned into the number 7.',
          path: 'fastapi/dependencies/utils.py',
        },
        {
          t: 'If a value is missing or the wrong type, a clear error goes back and your function is never called.',
        },
        {
          t: 'Your function runs. A plain def runs in a worker thread, so it can’t block everyone else.',
          path: 'fastapi/routing.py',
        },
        { t: 'What you return is turned into JSON and sent.', path: 'fastapi/encoders.py' },
      ],
    },
    clever: {
      title: 'One source of truth',
      md: 'In most frameworks you write the handler, then the validation, then the documentation, and they drift apart. FastAPI reads all three from your function’s signature: `item_id: int` means a path value, checked to be a whole number, shown as an integer in the docs. Change the type hint and the checking and the docs change with it.',
      path: 'fastapi/dependencies/utils.py',
    },
    terms: [
      {
        term: 'type hint',
        plain: 'A note on a parameter saying what kind of value it should be, like `item_id: int`.',
      },
      {
        term: 'dependency',
        plain:
          'Something your function needs (a database, the current user) that FastAPI fetches for it.',
      },
      { term: 'Pydantic', plain: 'The library that checks and converts the values.' },
      { term: 'ASGI', plain: 'The agreed way an async Python server hands requests to an app.' },
    ],
    ask: [
      'When should I write async def?',
      'How does Depends work?',
      'Where does the /docs page come from?',
    ],
  },
  {
    repo: 'vuejs/core',
    slug: 'vue',
    name: 'Vue',
    kind: 'JavaScript framework for building screens',
    one: 'Vue notices which data each part of the screen reads, so when that data changes it knows exactly what to redraw.',
    like: 'A spreadsheet: change one cell, and only the cells that use it recalculate.',
    parts: [
      {
        icon: '📡',
        name: 'Reactivity',
        does: 'Wraps your data so that reading it and changing it can both be noticed.',
        path: 'packages/reactivity',
      },
      {
        icon: '📝',
        name: 'The compiler',
        does: 'Turns a template into a JavaScript function that draws it.',
        path: 'packages/compiler-core',
      },
      {
        icon: '🌳',
        name: 'The renderer',
        does: 'Runs those functions, compares the result with last time, and works out the changes.',
        path: 'packages/runtime-core',
      },
      {
        icon: '🖥️',
        name: 'The DOM layer',
        does: 'Makes the real edits to the page: create an element, set a property.',
        path: 'packages/runtime-dom',
      },
      {
        icon: '📦',
        name: 'Single-file components',
        does: 'Splits a .vue file into its template, script and styles.',
        path: 'packages/compiler-sfc',
      },
    ],
    journey: {
      title: 'A button runs count.value++',
      steps: [
        {
          t: 'Setting the value is noticed, because count is a ref with a setter.',
          path: 'packages/reactivity/src/ref.ts',
        },
        {
          t: 'Everything that read count while it was drawing gets told. Here, one component.',
          path: 'packages/reactivity/src/dep.ts',
        },
        {
          t: 'The component’s update is put in a queue, once, however many times count changes.',
          path: 'packages/runtime-core/src/scheduler.ts',
        },
        {
          t: 'A moment later the queue is flushed and the component’s draw function runs again.',
          path: 'packages/runtime-core/src/renderer.ts',
        },
        {
          t: 'The new result is compared with the old one.',
          path: 'packages/runtime-core/src/renderer.ts',
        },
        {
          t: 'One piece of text is different, so one piece of text is changed on the page.',
          path: 'packages/runtime-dom/src/nodeOps.ts',
        },
      ],
    },
    clever: {
      title: 'It tracks what you read',
      md: 'You never tell Vue what a component depends on. While a component is drawing, every read of reactive data is recorded: *this component used that value*. Later, a write looks up who read it and reruns just those. The list is rebuilt on every draw, so it is never out of date.',
      path: 'packages/reactivity/src/dep.ts',
    },
    terms: [
      {
        term: 'ref',
        plain: 'A box around one value. Reading and writing its .value is what Vue watches.',
      },
      {
        term: 'reactive',
        plain: 'An object wrapped so that reads and writes to any property are noticed.',
      },
      {
        term: 'virtual DOM',
        plain:
          'A light description of what the screen should be, compared with the last one to find changes.',
      },
      { term: 'nextTick', plain: 'Waiting until Vue has finished applying the queued updates.' },
    ],
    ask: [
      'What is the difference between ref and reactive?',
      'Why did my change not show until nextTick?',
      'How does computed know when to rerun?',
    ],
  },
  {
    repo: 'psf/requests',
    slug: 'requests',
    name: 'Requests',
    kind: 'Python library for calling the web',
    one: 'One friendly line, requests.get(url), on top of the fiddly work of opening connections and speaking HTTP.',
    like: 'A travel agent: you say where you want to go, and they handle the tickets, the transfers and the return trip.',
    parts: [
      {
        icon: '👋',
        name: 'The API',
        does: 'get, post, put, delete: the one-liners you call.',
        path: 'src/requests/api.py',
      },
      {
        icon: '🧳',
        name: 'The session',
        does: 'Remembers cookies and settings between calls, and follows redirects.',
        path: 'src/requests/sessions.py',
      },
      {
        icon: '✉️',
        name: 'Request and response',
        does: 'Builds the exact bytes to send, and wraps what comes back as .text, .json() and .status_code.',
        path: 'src/requests/models.py',
      },
      {
        icon: '🔌',
        name: 'Adapters',
        does: 'Hands the prepared request to urllib3, which owns the real connections.',
        path: 'src/requests/adapters.py',
      },
      {
        icon: '🔑',
        name: 'Auth and cookies',
        does: 'Adds a login to a request, and keeps the cookies a site sets.',
        path: 'src/requests/auth.py',
      },
    ],
    journey: {
      title: 'requests.get("https://example.com")',
      steps: [
        {
          t: 'get() opens a temporary session and asks it to make the request.',
          path: 'src/requests/api.py',
        },
        {
          t: 'The session merges in its own cookies, headers and settings.',
          path: 'src/requests/sessions.py',
        },
        {
          t: 'The request is prepared: the address is encoded and the headers and body are made final.',
          path: 'src/requests/models.py',
        },
        {
          t: 'The session picks the adapter registered for “https://”.',
          path: 'src/requests/sessions.py',
        },
        {
          t: 'The adapter passes it to urllib3, which opens a connection (or reuses one) and sends it.',
          path: 'src/requests/adapters.py',
        },
        {
          t: 'The reply is wrapped as a Response. If it says “go elsewhere”, the session follows.',
          path: 'src/requests/sessions.py',
        },
      ],
    },
    clever: {
      title: 'Adapters, chosen by how the address starts',
      md: 'A session keeps a small table: addresses starting with `https://` use this adapter, `http://` that one. You can mount your own on any prefix, so calls to one site get extra retries, or a test can answer without touching the network. The longest matching prefix wins.',
      path: 'src/requests/sessions.py',
    },
    terms: [
      {
        term: 'session',
        plain: 'A set of calls that share cookies, settings and open connections.',
      },
      { term: 'prepared request', plain: 'The request exactly as it will be sent, byte for byte.' },
      {
        term: 'connection pool',
        plain: 'Open connections kept ready, so the next call to the same site skips the setup.',
      },
      { term: 'redirect', plain: 'A reply that says “what you want is at this other address”.' },
    ],
    see: ['jitter', 'idem'],
    ask: [
      'Why is a Session faster for many calls?',
      'What does raise_for_status do?',
      'How do timeouts work?',
    ],
  },
  {
    repo: 'reduxjs/redux',
    slug: 'redux',
    name: 'Redux',
    kind: 'state container for JavaScript apps',
    one: 'All of an app’s state lives in one place, and the only way to change it is to describe what happened.',
    like: 'A bank ledger: nobody edits the balance. They add an entry, and the balance is worked out from the entries.',
    note: 'This is the core library. Most apps today use it through Redux Toolkit, which lives in its own repo.',
    parts: [
      {
        icon: '🏦',
        name: 'The store',
        does: 'Holds the state, takes actions, and tells listeners when something changed.',
        path: 'src/createStore.ts',
      },
      {
        icon: '🧮',
        name: 'Reducers',
        does: 'Your functions: given the old state and an action, return the new state.',
        path: 'src/combineReducers.ts',
      },
      {
        icon: '🚇',
        name: 'Middleware',
        does: 'Functions an action passes through on its way to the store: logging, waiting for a server.',
        path: 'src/applyMiddleware.ts',
      },
      {
        icon: '🪢',
        name: 'Compose',
        does: 'Joins several functions into one, each feeding the next.',
        path: 'src/compose.ts',
      },
    ],
    journey: {
      title: 'dispatch({ type: "todo/added", text: "tea" })',
      steps: [
        {
          t: 'The action goes through each middleware in turn. Any of them can log it, delay it or stop it.',
          path: 'src/applyMiddleware.ts',
        },
        { t: 'The store checks it is a plain object with a type.', path: 'src/createStore.ts' },
        {
          t: 'The store calls your reducer with the current state and the action.',
          path: 'src/createStore.ts',
        },
        {
          t: 'A combined reducer hands each slice of state to the reducer that owns it.',
          path: 'src/combineReducers.ts',
        },
        { t: 'The reducer returns a new state. The old one is never changed.' },
        {
          t: 'Every listener is called, and the screen reads the new state.',
          path: 'src/createStore.ts',
        },
      ],
    },
    clever: {
      title: 'The whole trick fits in one line',
      md: 'The heart of the store is one line: `currentState = currentReducer(currentState, action)`. Because the new state is always computed from the old state and an action, you can record the actions and replay them, step backwards through them, or send them to another machine. Time-travel debugging falls out of that for free.',
      path: 'src/createStore.ts',
    },
    terms: [
      {
        term: 'action',
        plain: 'A plain object that says what happened, like { type: "todo/added" }.',
      },
      {
        term: 'reducer',
        plain:
          'A function that takes the old state and an action and returns the new state, without changing the old one.',
      },
      { term: 'store', plain: 'The one object that holds the state.' },
      { term: 'middleware', plain: 'Code that sits between dispatch and the reducer.' },
    ],
    ask: [
      'Why must a reducer not change the old state?',
      'How does middleware wrap dispatch?',
      'What does combineReducers do?',
    ],
  },
  {
    repo: 'git/git',
    slug: 'git',
    name: 'Git',
    kind: 'version control system',
    one: 'Every version of every file is stored under a name made from its own contents, and a commit is a small note pointing at a whole snapshot.',
    like: 'A warehouse where every box is labelled with a fingerprint of what is inside. Two identical boxes get the same label, so only one is kept.',
    parts: [
      {
        icon: '⌨️',
        name: 'The command',
        does: 'Looks up the word after “git” in a table and runs that command’s code.',
        path: 'git.c',
      },
      {
        icon: '📦',
        name: 'The object store',
        does: 'Saves file contents, folders and commits, each named by a hash of its contents.',
        path: 'object-file.c',
      },
      {
        icon: '📋',
        name: 'The index',
        does: 'The staging area: the list of what the next commit will contain.',
        path: 'read-cache.c',
      },
      {
        icon: '🔖',
        name: 'Refs',
        does: 'Branches and tags. Each is just a name that points at one commit.',
        path: 'refs.c',
      },
      {
        icon: '🗜️',
        name: 'Packfiles',
        does: 'Squeezes many objects into one file, storing similar ones as differences.',
        path: 'packfile.c',
      },
      {
        icon: '🔀',
        name: 'Diff and merge',
        does: 'Works out what changed between two snapshots, and combines two lines of work.',
        path: 'merge-ort.c',
      },
    ],
    journey: {
      title: 'git add notes.txt, then git commit',
      steps: [
        { t: 'git finds “add” in its table of commands and runs it.', path: 'git.c' },
        {
          t: 'The file’s contents are hashed, compressed and saved as an object named by that hash.',
          path: 'object-file.c',
        },
        { t: 'The index now says: notes.txt is that object.', path: 'read-cache.c' },
        {
          t: 'On commit, the index is written out as tree objects, one per folder.',
          path: 'builtin/commit.c',
        },
        {
          t: 'A commit object is made: this tree, this parent commit, this author, this message.',
          path: 'commit.c',
        },
        { t: 'The current branch is moved to point at the new commit.', path: 'refs.c' },
      ],
    },
    clever: {
      title: 'The name is the contents',
      md: 'Git never asks “which version is this file?”. It hashes the contents and uses the hash as the name. The same contents always give the same name, so an unchanged file costs nothing to commit again. A commit’s name covers its tree and its parent, so changing anything in history changes every name after it. That is why history can’t be quietly edited.',
      path: 'object-file.c',
    },
    terms: [
      { term: 'blob', plain: 'The contents of one file, with no name attached.' },
      {
        term: 'tree',
        plain: 'One folder: a list of names, each pointing at a blob or another tree.',
      },
      { term: 'commit', plain: 'A snapshot: one tree, its parent commits, who made it and why.' },
      { term: 'ref', plain: 'A name, like main, that points at a commit.' },
    ],
    see: ['merkle', 'diff'],
    ask: ['What is HEAD?', 'What does a merge actually do?', 'Why is a branch cheap to make?'],
  },
  {
    repo: 'preactjs/preact',
    slug: 'preact',
    name: 'Preact',
    kind: 'small JavaScript library for building screens',
    one: 'The same idea as React, in a few kilobytes: you describe the screen, and Preact changes only what is different.',
    like: 'A decorator with a list of how the room should look. They walk the room once, comparing each thing to the list, and fix what doesn’t match as they go.',
    parts: [
      {
        icon: '📝',
        name: 'Descriptions',
        does: 'Every tag you write becomes a small object that says what should be there.',
        path: 'src/create-element.js',
      },
      {
        icon: '🚪',
        name: 'Render',
        does: 'The way in: put this description into that place on the page.',
        path: 'src/render.js',
      },
      {
        icon: '🔍',
        name: 'The diff',
        does: 'Compares the new description with the last one and changes the page where they differ.',
        path: 'src/diff',
      },
      {
        icon: '🧩',
        name: 'Components',
        does: 'Remembers which components asked to be drawn again, and redraws them together.',
        path: 'src/component.js',
      },
      {
        icon: '🪝',
        name: 'Hooks',
        does: 'useState, useEffect and the rest, kept in a separate small package.',
        path: 'hooks/src/index.js',
      },
    ],
    journey: {
      title: 'you press a button that calls setCount(1)',
      steps: [
        {
          t: 'The hook finds its own slot in the component’s list of hooks, by the order it was called in.',
          path: 'hooks/src/index.js',
        },
        {
          t: 'The component is marked as needing a redraw and added to a queue. Several changes in a row make one redraw.',
          path: 'src/component.js',
        },
        {
          t: 'A moment later the queue is worked through, parents before children.',
          path: 'src/component.js',
        },
        {
          t: 'Your component function runs again and returns a new description.',
          path: 'src/diff/index.js',
        },
        {
          t: 'Its children are matched with the old ones, by key and type, so the same thing keeps the same element.',
          path: 'src/diff/children.js',
        },
        {
          t: 'Only the attributes and text that changed are written to the page.',
          path: 'src/diff/props.js',
        },
      ],
    },
    clever: {
      title: 'One listener per event, however often you re-render',
      md: 'Your `onClick` is usually a new function on every render. Adding and removing a browser listener each time would be slow. So Preact attaches **one** small function per event name to the element, and keeps your handler in a table on the element itself (`dom._listeners`). A re-render just swaps the entry in the table. The browser’s listener never changes.',
      path: 'src/diff/props.js',
    },
    terms: [
      { term: 'virtual node', plain: 'A small object that describes one tag or component.' },
      {
        term: 'diff',
        plain: 'Comparing the new description with the old one to find what changed.',
      },
      {
        term: 'key',
        plain: 'A name you give a list item so it can be recognised when the list changes.',
      },
      { term: 'hook', plain: 'A function like useState that gives a component memory.' },
    ],
    ask: [
      'How does Preact know which hook is which?',
      'What happens when a list is reordered?',
      'Why is it so much smaller than React?',
    ],
    see: ['diff'],
  },
  {
    repo: 'pmndrs/zustand',
    slug: 'zustand',
    name: 'Zustand',
    kind: 'state management for React',
    one: 'A store is a value, a way to change it, and a list of who wants to know. The whole core is about a hundred lines.',
    like: 'A noticeboard: one sheet of paper, anyone can replace it, and everyone who signed up gets a tap on the shoulder when it changes.',
    parts: [
      {
        icon: '📌',
        name: 'The store',
        does: 'Holds the state, changes it, and calls everyone who subscribed.',
        path: 'src/vanilla.ts',
      },
      {
        icon: '⚛️',
        name: 'The React hook',
        does: 'Lets a component read one piece of the store and redraw when that piece changes.',
        path: 'src/react.ts',
      },
      {
        icon: '🧱',
        name: 'Middleware',
        does: 'Optional wrappers around a store: save it, log it, edit it with Immer.',
        path: 'src/middleware',
      },
      {
        icon: '💾',
        name: 'Persist',
        does: 'The biggest wrapper: saves the state to storage and loads it back.',
        path: 'src/middleware/persist.ts',
      },
    ],
    journey: {
      title: 'set({ count: 1 })',
      steps: [
        {
          t: 'If you passed a function, it is called with the current state to get the change.',
          path: 'src/vanilla.ts',
        },
        {
          t: 'If the result is the very same value as before, nothing happens.',
          path: 'src/vanilla.ts',
        },
        {
          t: 'Otherwise the change is merged into a copy of the state. The old object is left alone.',
          path: 'src/vanilla.ts',
        },
        {
          t: 'Every listener is called with the new state and the old one.',
          path: 'src/vanilla.ts',
        },
        {
          t: 'In React, each component runs its selector on the new state, and redraws only if its piece changed.',
          path: 'src/react.ts',
        },
      ],
    },
    clever: {
      title: 'React already had the hard part',
      md: 'The React side is one call: `useSyncExternalStore(api.subscribe, () => selector(api.getState()))`. React asks “has the thing you selected changed?” after every update, and redraws the component only when it has. So a component that reads `state.count` ignores every other change in the store, and Zustand needs no provider, no context and no list of dependencies.',
      path: 'src/react.ts',
    },
    terms: [
      { term: 'store', plain: 'The one object that holds the state and the ways to change it.' },
      {
        term: 'selector',
        plain: 'A function that picks the piece of state a component cares about.',
      },
      { term: 'subscribe', plain: 'Ask to be called whenever the state changes.' },
      { term: 'middleware', plain: 'A function that wraps a store to add a feature.' },
    ],
    ask: [
      'Why does set() make a copy instead of changing the state?',
      'How does a component avoid redrawing for changes it doesn’t use?',
      'How does persist load saved state?',
    ],
  },
  {
    repo: 'axios/axios',
    slug: 'axios',
    name: 'Axios',
    kind: 'HTTP client for JavaScript',
    one: 'One way to make web requests that works the same in a browser and in Node, with hooks before and after every request.',
    like: 'A mailroom: your letter passes a row of clerks on the way out, a courier carries it, and the reply passes another row of clerks on the way back.',
    parts: [
      {
        icon: '📦',
        name: 'The instance',
        does: 'What you import: a function with your defaults attached.',
        path: 'lib/axios.js',
      },
      {
        icon: '🚇',
        name: 'Interceptors',
        does: 'Your functions that see every request before it leaves and every response before you do.',
        path: 'lib/core/InterceptorManager.js',
      },
      {
        icon: '🎛️',
        name: 'The request',
        does: 'Merges your settings with the defaults and lines everything up into one chain.',
        path: 'lib/core/Axios.js',
      },
      {
        icon: '📤',
        name: 'Dispatch',
        does: 'Turns your data into what goes on the wire, and the reply back into data.',
        path: 'lib/core/dispatchRequest.js',
      },
      {
        icon: '🚚',
        name: 'Adapters',
        does: 'The part that really sends it: one for browsers, one for Node, one for fetch.',
        path: 'lib/adapters',
      },
    ],
    journey: {
      title: 'axios.post("/orders", { tea: 1 })',
      steps: [
        { t: 'Your settings are merged over the defaults.', path: 'lib/core/Axios.js' },
        {
          t: 'A chain is built: request interceptors, then the real send, then response interceptors.',
          path: 'lib/core/Axios.js',
        },
        {
          t: 'The object is turned into JSON text, and the content type is set for you.',
          path: 'lib/defaults/index.js',
        },
        {
          t: 'An adapter is chosen: the first one that works where the code is running.',
          path: 'lib/adapters/adapters.js',
        },
        {
          t: 'The reply’s status is checked. By default anything outside 200 to 299 becomes an error.',
          path: 'lib/core/settle.js',
        },
        {
          t: 'The reply’s text is parsed back into an object.',
          path: 'lib/core/dispatchRequest.js',
        },
      ],
    },
    clever: {
      title: 'The whole request is one chain of promises',
      md: 'Axios puts everything in one list: your request interceptors, then the function that sends, then your response interceptors. Then it walks the list with `promise = promise.then(chain[i++], chain[i++])`. Each step gets what the last one returned, and an error anywhere skips ahead to the next error handler. That one loop is why an interceptor can change a request, retry it, or refresh a login without the rest of your code knowing.',
      path: 'lib/core/Axios.js',
    },
    terms: [
      { term: 'interceptor', plain: 'A function that runs on every request or every response.' },
      { term: 'adapter', plain: 'The code that actually talks to the network in one environment.' },
      { term: 'config', plain: 'The settings for one request: address, method, headers, data.' },
      { term: 'transform', plain: 'A function that changes the data on its way out or in.' },
    ],
    ask: [
      'In what order do request interceptors run?',
      'How does Axios decide a response is an error?',
      'How does cancelling a request work?',
    ],
  },
  {
    repo: 'bigskysoftware/htmx',
    slug: 'htmx',
    name: 'htmx',
    kind: 'JavaScript library that extends HTML',
    one: 'Any element can ask the server for a piece of HTML and put it into the page. You write attributes, not JavaScript.',
    like: 'A page that orders its own parts: a button says “fetch this, and put it there”, and a courier does it.',
    note: 'All of htmx is one file. The parts below are groups of functions inside it.',
    parts: [
      {
        icon: '👀',
        name: 'Finding attributes',
        does: 'When the page loads, and whenever new HTML arrives, it looks for elements with hx- attributes.',
        path: 'src/htmx.js',
        note: 'processNode',
      },
      {
        icon: '👆',
        name: 'Triggers',
        does: 'Decides what sets an element off: a click, a change, a submit, or whatever hx-trigger says.',
        path: 'src/htmx.js',
        note: 'getTriggerSpecs',
      },
      {
        icon: '📡',
        name: 'The request',
        does: 'Gathers the form values, sends the request, and marks it as coming from htmx.',
        path: 'src/htmx.js',
        note: 'issueAjaxRequest',
      },
      {
        icon: '🔁',
        name: 'The swap',
        does: 'Puts the HTML that came back into the target, in the way hx-swap asks.',
        path: 'src/htmx.js',
        note: 'swap',
      },
      {
        icon: '📣',
        name: 'Events',
        does: 'Announces every step, so your own code can listen in or stop it.',
        path: 'src/htmx.js',
        note: 'triggerEvent',
      },
    ],
    journey: {
      title: 'a click on <button hx-get="/more" hx-target="#list">',
      steps: [
        { t: 'When the page loaded, htmx found the button and gave it a click listener.' },
        { t: 'A button has no hx-trigger, so the default is used: click.' },
        { t: 'On the click, it works out the target: the element with id "list".' },
        {
          t: 'It sends GET /more with the header HX-Request: true, so the server knows to send a piece and not a whole page.',
        },
        { t: 'The reply is HTML. It is turned into elements and swapped into the target.' },
        {
          t: 'The new elements are searched for hx- attributes too, so what arrived works the same way.',
        },
      ],
    },
    clever: {
      title: 'A short pause that makes CSS transitions work',
      md: 'New content is swapped in, and then htmx waits 20 milliseconds before it “settles”: it adds the class `htmx-settling`, then copies the final attributes onto elements that kept their id. Because the old values are on screen for one moment and the new ones arrive after, the browser sees a change and plays your CSS transition. Without the pause, content would only ever pop in.',
      path: 'src/htmx.js',
    },
    terms: [
      { term: 'hx-get', plain: 'An attribute that says: when triggered, fetch this address.' },
      { term: 'target', plain: 'The element the new HTML goes into.' },
      {
        term: 'swap',
        plain: 'How it goes in: replacing the inside, the whole element, or added before or after.',
      },
      {
        term: 'hypermedia',
        plain: 'The server sends HTML that says what you can do next, not raw data.',
      },
    ],
    ask: [
      'How does htmx find elements that arrive later?',
      'What can the server say in its response headers?',
      'How does hx-boost turn normal links into requests?',
    ],
  },
  {
    repo: 'google/leveldb',
    slug: 'leveldb',
    name: 'LevelDB',
    kind: 'key-value storage library',
    one: 'A store for keys and values that makes writing fast by never changing a file: it only adds, and tidies up later.',
    like: 'A desk with an inbox. New papers go on the pile at once. When the pile is tall it is sorted into a folder, and now and then folders are merged into bigger ones.',
    parts: [
      {
        icon: '📓',
        name: 'The log',
        does: 'Every write is added to the end of a file first, so nothing is lost in a crash.',
        path: 'db/log_writer.cc',
      },
      {
        icon: '🧠',
        name: 'The memtable',
        does: 'The newest writes, kept sorted in memory.',
        path: 'db/memtable.cc',
      },
      {
        icon: '🗂️',
        name: 'Table files',
        does: 'Sorted files on disk that are written once and never changed.',
        path: 'table/table_builder.cc',
      },
      {
        icon: '🪜',
        name: 'Levels',
        does: 'Keeps track of which files exist, level by level, each level about ten times bigger.',
        path: 'db/version_set.cc',
      },
      {
        icon: '🧹',
        name: 'Compaction',
        does: 'In the background, merges files down a level and drops what was overwritten or deleted.',
        path: 'db/db_impl.cc',
      },
    ],
    journey: {
      title: 'db->Put("name", "Ada"), then db->Get("name")',
      steps: [
        {
          t: 'Writes waiting at the same moment are grouped into one batch.',
          path: 'db/db_impl.cc',
        },
        { t: 'The batch is added to the end of the log file.', path: 'db/log_writer.cc' },
        { t: 'Then it is put into the memtable. The write is done.', path: 'db/memtable.cc' },
        {
          t: 'When the memtable is full it is frozen, a fresh one takes over, and the frozen one is written out as a table file.',
          path: 'db/db_impl.cc',
        },
        {
          t: 'A read looks in the memtable, then the frozen one, then the files, newest first. The first answer wins.',
          path: 'db/db_impl.cc',
        },
        {
          t: 'Inside a file, an index says which block could hold the key, so only that block is read.',
          path: 'table/table.cc',
        },
      ],
    },
    clever: {
      title: 'A sorted list that needs no rebalancing',
      md: 'The memtable is a **skip list**: a sorted linked list where some nodes also have links that jump further ahead. How tall a node is gets decided by chance, one in four for each extra level, up to twelve. That is enough to make a search skip most of the list, like a tree would, with none of a tree’s rebalancing. It also means readers never have to wait for a writer.',
      path: 'db/skiplist.h',
    },
    terms: [
      { term: 'memtable', plain: 'The newest data, sorted, in memory.' },
      {
        term: 'SSTable',
        plain: 'A sorted file of keys and values that is never changed after it is written.',
      },
      { term: 'compaction', plain: 'Merging files and throwing away old versions of keys.' },
      {
        term: 'write-ahead log',
        plain: 'A file every write goes to first, to replay after a crash.',
      },
    ],
    ask: [
      'How is a delete stored if files never change?',
      'Why are there levels at all?',
      'How does a Bloom filter save a disk read?',
    ],
    see: ['lsm', 'bloom', 'kafka'],
  },
  {
    repo: 'etcd-io/raft',
    slug: 'raft',
    name: 'etcd’s Raft',
    kind: 'Go library for agreement between servers',
    one: 'Several servers keep the same list of changes in the same order, even when some of them crash. This is the library Kubernetes’ database is built on.',
    like: 'A committee with one chair. Only the chair proposes, a change counts once most members have written it down, and if the chair goes quiet the members elect another.',
    note: 'The library is only the rules. Your program sends the messages and writes the disk, and tells the library what happened.',
    parts: [
      {
        icon: '🧠',
        name: 'The state machine',
        does: 'The rules: what a follower, a candidate and a leader each do with every message.',
        path: 'raft.go',
      },
      {
        icon: '📜',
        name: 'The log',
        does: 'The ordered list of changes, and how far along it everyone has agreed.',
        path: 'log.go',
      },
      {
        icon: '🔌',
        name: 'The node',
        does: 'What your program talks to: propose a change, tick the clock, collect what to do next.',
        path: 'node.go',
      },
      {
        icon: '📊',
        name: 'Progress',
        does: 'The leader’s note of how far each follower has got.',
        path: 'tracker/progress.go',
      },
      {
        icon: '💾',
        name: 'Storage',
        does: 'The few things the library asks of your disk.',
        path: 'storage.go',
      },
    ],
    journey: {
      title: 'the leader stops answering',
      steps: [
        {
          t: 'Each follower counts clock ticks since it last heard from the leader.',
          path: 'raft.go',
        },
        {
          t: 'Each waits a slightly different, random time, so they rarely all stand at once.',
          path: 'raft.go',
        },
        {
          t: 'The first to run out becomes a candidate, moves to a new term, votes for itself and asks the others.',
          path: 'raft.go',
        },
        {
          t: 'A server votes yes only if the candidate’s log is at least as up to date as its own.',
          path: 'log.go',
        },
        { t: 'With votes from more than half, it becomes leader.', path: 'raft.go' },
        {
          t: 'It starts sending heartbeats, and the others go back to following.',
          path: 'raft.go',
        },
      ],
    },
    clever: {
      title: 'No network, no disk, no clock',
      md: 'The core never sends a message, writes a file or reads the time. Your program calls `Tick()` when time passes and `Step()` when a message arrives, and gets back a `Ready`: entries to save, messages to send, changes that are now safe to apply. Because the rules are a plain function of what went in, a test can replay any order of crashes and lost messages exactly, which is how a system this subtle gets trusted.',
      path: 'node.go',
    },
    terms: [
      {
        term: 'term',
        plain: 'A numbered period with at most one leader. A higher term always wins.',
      },
      { term: 'log', plain: 'The ordered list of changes every server keeps.' },
      {
        term: 'quorum',
        plain: 'More than half the servers. Any two quorums share at least one server.',
      },
      { term: 'committed', plain: 'Stored on a quorum, so it can never be lost.' },
    ],
    ask: [
      'Why must a candidate’s log be up to date to win?',
      'What happens when two servers both think they are leader?',
      'How does a follower that fell behind catch up?',
    ],
    see: ['raft', 'kafka'],
  },
  {
    repo: 'ollama/ollama',
    slug: 'ollama',
    name: 'Ollama',
    kind: 'tool for running AI models on your own computer',
    one: 'One program that downloads a model, starts it when you ask something, and frees the memory when you stop.',
    like: 'A librarian for very heavy books: fetches the one you ask for, keeps it open on the desk while you read, and shelves it when you walk away.',
    parts: [
      {
        icon: '⌨️',
        name: 'The command line',
        does: '`ollama run` and its friends. It is only a client: every command talks to the server on your own computer.',
        path: 'cmd',
      },
      {
        icon: '🌐',
        name: 'The server',
        does: 'Listens on your computer for chat and generate requests, in Ollama’s own format and in OpenAI’s.',
        path: 'server/routes.go',
      },
      {
        icon: '📦',
        name: 'The model store',
        does: 'A model is a short list of layers (the weights, the prompt template, the settings), each one a file named by its hash.',
        path: 'manifest',
      },
      {
        icon: '🗓️',
        name: 'The scheduler',
        does: 'Decides which models are loaded right now, and unloads an idle one when another needs the room.',
        path: 'server/sched.go',
      },
      {
        icon: '🔎',
        name: 'Hardware discovery',
        does: 'Finds your graphics cards and how much memory is free, so a model is only loaded where it fits.',
        path: 'discover',
      },
      {
        icon: '🧠',
        name: 'The runner',
        does: 'Starts llama-server (from llama.cpp) as a separate program and talks to it over a local connection.',
        path: 'llm',
      },
    ],
    journey: {
      title: 'You type: ollama run gemma3 "why is the sky blue?"',
      steps: [
        {
          t: 'The command line doesn’t run any model. It sends your question to the server running on your computer.',
          path: 'cmd/cmd.go',
        },
        {
          t: 'A model that isn’t on your disk yet is downloaded first. Each big file comes down in up to 16 pieces at once.',
          path: 'server/download.go',
        },
        {
          t: 'The chat handler asks the scheduler for a running copy of this model.',
          path: 'server/routes.go',
        },
        {
          t: 'The scheduler reuses the copy that’s already loaded, or loads one, unloading another model first if there isn’t room.',
          path: 'server/sched.go',
        },
        {
          t: 'Your messages are turned into the one long text this model was trained to read. If they don’t fit, the oldest are dropped, but never the system message or your latest one.',
          path: 'server/prompt.go',
        },
        {
          t: 'The runner hands that text to llama-server, and the words stream back through the server to your terminal.',
          path: 'llm/llama_server.go',
        },
      ],
    },
    clever: {
      title: 'A model is stored like a Docker image',
      md: 'A model isn’t one file. It’s a **manifest**: a short list of layers, each with a type (the weights, the template, the licence, the parameters) and a `sha256` digest. Each layer is saved in a file named by that digest. So two models built on the same weights keep those gigabytes on disk once, a download can be checked piece by piece, and a model you customise is only a few small new layers on top.',
      path: 'manifest/layer.go',
    },
    terms: [
      {
        term: 'GGUF',
        plain:
          'The file format the weights come in: one file holding the numbers and the settings needed to run them.',
      },
      { term: 'manifest', plain: 'The list of layers that make up one model.' },
      {
        term: 'runner',
        plain:
          'The separate program that actually holds a model in memory and computes its answers.',
      },
      {
        term: 'context window',
        plain: 'How much text the model can look at in one go: your conversation plus its reply.',
      },
    ],
    ask: [
      'Why does the first question to a model take longer than the second?',
      'What decides whether a model runs on the graphics card or the processor?',
      'What is inside a Modelfile?',
    ],
  },
  {
    repo: 'ggml-org/llama.cpp',
    slug: 'llama-cpp',
    name: 'llama.cpp',
    kind: 'C++ engine that runs AI language models',
    one: 'It loads a model file, turns your text into numbers, and predicts the next piece of text, again and again.',
    like: 'The autocomplete on a phone keyboard with a far bigger brain: it only ever suggests the next piece of a word, and a whole answer is that done hundreds of times.',
    parts: [
      {
        icon: '📄',
        name: 'The model file',
        does: 'One GGUF file: billions of numbers (the weights) plus the settings needed to use them.',
        path: 'ggml/src/gguf.cpp',
      },
      {
        icon: '🔤',
        name: 'The tokenizer',
        does: 'Cuts text into pieces called tokens and gives each its number, and turns numbers back into text.',
        path: 'src/llama-vocab.cpp',
      },
      {
        icon: '🧮',
        name: 'ggml',
        does: 'The maths library underneath: it runs the model’s arithmetic on your processor or graphics card.',
        path: 'ggml/src',
      },
      {
        icon: '🧠',
        name: 'The context',
        does: 'Holds one conversation: the tokens so far and the work already done on them.',
        path: 'src/llama-context.cpp',
      },
      {
        icon: '🎲',
        name: 'The sampler',
        does: 'Takes the model’s score for every possible next token and picks one.',
        path: 'src/llama-sampler.cpp',
      },
      {
        icon: '🌐',
        name: 'The server',
        does: 'Wraps all of it in a web server that other programs can ask, in the same format OpenAI uses.',
        path: 'tools/server',
      },
    ],
    journey: {
      title: 'The model writes one more word',
      steps: [
        {
          t: 'Your text is cut into tokens, and each token becomes a number.',
          path: 'src/llama-vocab.cpp',
        },
        {
          t: '`llama_decode` feeds the new tokens to the model.',
          path: 'src/llama-context.cpp',
        },
        {
          t: 'The model’s layers are laid out as a graph of maths operations: multiply these numbers, add those.',
          path: 'src/llama-graph.cpp',
        },
        {
          t: 'ggml runs that graph. What comes out is one score for every token the model knows.',
          path: 'ggml/src/ggml-cpu/ops.cpp',
        },
        {
          t: 'The sampler narrows the choice (the top few, then a little randomness from the temperature) and picks one token.',
          path: 'src/llama-sampler.cpp',
        },
        {
          t: 'That token joins the conversation and the loop runs again. The work on earlier tokens is kept, so only the new one is computed.',
          path: 'src/llama-kv-cache.cpp',
        },
      ],
    },
    clever: {
      title: 'The model is never really “loaded”',
      md: 'A model file can be tens of gigabytes. llama.cpp doesn’t read it into memory. It asks the operating system to **map** the file with `mmap`: the file appears as if it were memory, and each part is only fetched from disk the first time it’s touched. Starting up is nearly instant, a second program using the same model shares the same memory, and when memory runs short the system can drop those parts and read them again later, because the file is still on disk.',
      path: 'src/llama-mmap.cpp',
    },
    terms: [
      {
        term: 'token',
        plain: 'A piece of text the model works in: a short word, or part of a longer one.',
      },
      {
        term: 'logits',
        plain: 'The model’s raw scores, one for every token it knows, for what comes next.',
      },
      {
        term: 'quantization',
        plain:
          'Storing each weight with fewer bits, so a big model fits in ordinary memory at a small cost in quality.',
      },
      {
        term: 'KV cache',
        plain:
          'The saved work for tokens already read, so they aren’t computed again for every new word.',
      },
    ],
    ask: [
      'Why does a higher temperature make answers more surprising?',
      'What do you lose when a model is quantized to 4 bits?',
      'Why is the first token slow and the rest fast?',
    ],
  },
  {
    repo: 'vitejs/vite',
    slug: 'vite',
    name: 'Vite',
    kind: 'dev server and build tool for web apps',
    one: 'While you develop, it doesn’t bundle your app. The browser asks for each file, and Vite prepares only that file, when asked.',
    like: 'A restaurant that cooks each dish when it’s ordered, instead of preparing the whole menu before opening.',
    parts: [
      {
        icon: '🖥️',
        name: 'The dev server',
        does: 'A web server on your computer that answers the browser’s request for each file of your app.',
        path: 'packages/vite/src/node/server',
      },
      {
        icon: '🔌',
        name: 'The plugin container',
        does: 'Every file goes through the same three steps, each open to plugins: find it, read it, transform it.',
        path: 'packages/vite/src/node/server/pluginContainer.ts',
      },
      {
        icon: '🕸️',
        name: 'The module graph',
        does: 'Remembers which file imports which, and the prepared version of each.',
        path: 'packages/vite/src/node/server/moduleGraph.ts',
      },
      {
        icon: '📦',
        name: 'The dependency optimizer',
        does: 'Packages each library from node_modules into one file, once, and keeps it until your dependencies change.',
        path: 'packages/vite/src/node/optimizer',
      },
      {
        icon: '🔥',
        name: 'The client',
        does: 'A small script in your page that listens for changes and swaps in the new code.',
        path: 'packages/vite/src/client',
      },
      {
        icon: '🏗️',
        name: 'The build',
        does: 'For production it does bundle: everything into a few small files.',
        path: 'packages/vite/src/node/build.ts',
      },
    ],
    journey: {
      title: 'The page loads, then you save Button.jsx',
      steps: [
        {
          t: 'The browser asks for `/src/main.jsx`. A middleware sees it’s source code and takes the request.',
          path: 'packages/vite/src/node/server/middlewares/transform.ts',
        },
        {
          t: 'The file is found, read and transformed by the plugins (JSX becomes plain JavaScript), and the result is kept on its entry in the module graph.',
          path: 'packages/vite/src/node/server/transformRequest.ts',
        },
        {
          t: 'Its imports are rewritten into addresses a browser can fetch: `react` becomes the path of the packaged copy. The browser then asks for each of those files in turn.',
          path: 'packages/vite/src/node/plugins/importAnalysis.ts',
        },
        {
          t: 'You save Button.jsx. Vite looks it up in the module graph and throws away its prepared version.',
          path: 'packages/vite/src/node/server/hmr.ts',
        },
        {
          t: 'It walks up through the files that import it until it finds one that says it can accept an update. If none can, the page reloads.',
          path: 'packages/vite/src/node/server/hmr.ts',
        },
        {
          t: 'The server tells the client over a WebSocket. The client imports the file again with a timestamp on its address, so the browser can’t use its old copy.',
          path: 'packages/vite/src/client/client.ts',
        },
      ],
    },
    clever: {
      title: 'A file that didn’t change costs almost nothing',
      md: 'Each prepared file is sent with an **ETag**, a fingerprint of its contents. When you reload, the browser asks for every file again and sends the fingerprint it has. A middleware at the front of the server compares it with the one on the module graph, and if they match it answers `304 Not Modified` straight away, without reading or transforming anything. So reloading a big app only redoes the files you actually changed.',
      path: 'packages/vite/src/node/server/middlewares/transform.ts',
    },
    terms: [
      {
        term: 'ES module',
        plain:
          'A JavaScript file that says what it imports and exports. Browsers can load these directly, one file at a time.',
      },
      {
        term: 'HMR',
        plain:
          'Hot module replacement: swapping changed code into a running page without reloading it.',
      },
      {
        term: 'pre-bundling',
        plain:
          'Packaging a library’s many files into one, so the browser makes one request for it and not hundreds.',
      },
      {
        term: 'plugin',
        plain: 'A function that gets a say in how files are found, read or changed.',
      },
    ],
    ask: [
      'Why is a bundler still needed for production?',
      'What makes a module able to accept a hot update?',
      'Why are libraries packaged ahead of time but my own files aren’t?',
    ],
  },
  {
    repo: 'django/django',
    slug: 'django',
    name: 'Django',
    kind: 'Python web framework',
    one: 'A request comes in, its address picks one of your Python functions, and that function usually reads the database and fills in a page.',
    like: 'A hotel front desk: the address on your request decides which department handles it, and each department has its own forms and its own filing room.',
    parts: [
      {
        icon: '🚪',
        name: 'The handler',
        does: 'Turns the raw web request into a request object, and sends your response back.',
        path: 'django/core/handlers',
      },
      {
        icon: '🧅',
        name: 'Middleware',
        does: 'Layers every request passes through on the way in and out: sessions, security, sign-in.',
        path: 'django/middleware',
      },
      {
        icon: '🧭',
        name: 'The URL resolver',
        does: 'Matches the address against your list of patterns to find which function should answer.',
        path: 'django/urls',
      },
      {
        icon: '👁️',
        name: 'Views',
        does: 'Your functions: take a request, return a response. Django ships ready-made ones for common pages.',
        path: 'django/views',
      },
      {
        icon: '🗃️',
        name: 'The ORM',
        does: 'Lets you describe tables as Python classes and query them in Python. It writes the SQL.',
        path: 'django/db/models',
      },
      {
        icon: '📝',
        name: 'Templates',
        does: 'HTML with blanks and simple loops, filled in with your data.',
        path: 'django/template',
      },
    ],
    journey: {
      title: 'Someone opens /articles/42/',
      steps: [
        {
          t: 'The web server calls Django’s handler, which wraps the raw request in a request object.',
          path: 'django/core/handlers/wsgi.py',
        },
        {
          t: 'The request goes through the middleware. At start-up they were wrapped around each other, the last in your list innermost, so each sees the request on the way in and the response on the way out.',
          path: 'django/core/handlers/base.py',
        },
        {
          t: 'The resolver tries your URL patterns in order. `articles/<int:id>/` was turned into a regular expression; it matches and captures 42.',
          path: 'django/urls/resolvers.py',
        },
        {
          t: 'Your view is called with the request and `id=42`.',
          path: 'django/core/handlers/base.py',
        },
        {
          t: 'The view asks for the article. The ORM’s compiler writes the SQL, sends it to the database and builds an Article object from the row.',
          path: 'django/db/models/sql/compiler.py',
        },
        {
          t: 'The template is cut into tokens and parsed into a list of nodes. Each node renders itself with your data, and the pieces are joined into the page.',
          path: 'django/template/base.py',
        },
      ],
    },
    clever: {
      title: 'A query that hasn’t run yet',
      md: '`Article.objects.filter(year=2026)` doesn’t touch the database. It returns a **QuerySet**: a description of a query. Adding `.exclude(...)` or `.order_by(...)` returns another description. The SQL is only written and sent when you actually need rows, by looping over it or asking for its length, and the rows are then kept in `_result_cache` so a second loop is free. That’s why you can build a query up across several functions and still send the database one statement.',
      path: 'django/db/models/query.py',
    },
    terms: [
      {
        term: 'ORM',
        plain:
          'Object-relational mapper: code that turns rows in database tables into objects, and back.',
      },
      {
        term: 'QuerySet',
        plain: 'A database query described in Python that only runs when its results are needed.',
      },
      {
        term: 'middleware',
        plain: 'A layer around every request and response, for things every page needs.',
      },
      {
        term: 'WSGI',
        plain:
          'The standard way a Python web app is called by a web server. ASGI is its newer, asynchronous sibling.',
      },
    ],
    ask: [
      'Why does looping over related objects cause hundreds of queries?',
      'In what order do middleware run on the way out?',
      'How does a migration know what changed in my models?',
    ],
  },
  {
    repo: 'BurntSushi/ripgrep',
    slug: 'ripgrep',
    name: 'ripgrep',
    kind: 'command-line search tool',
    one: 'It searches every file in a folder for a pattern, skips what Git ignores, and uses all your processor’s cores to do it.',
    like: 'A team of readers who split a library between them, skip the shelves marked “storage”, and only read a page closely if a keyword is on it.',
    parts: [
      {
        icon: '🎛️',
        name: 'The program',
        does: 'Reads your flags and wires the other parts together.',
        path: 'crates/core',
      },
      {
        icon: '🚶',
        name: 'The walker',
        does: 'Goes through the folders on several threads at once, obeying every .gitignore it meets.',
        path: 'crates/ignore',
      },
      {
        icon: '🧠',
        name: 'The matcher',
        does: 'Studies your pattern and builds the fastest way to look for it.',
        path: 'crates/regex',
      },
      {
        icon: '📖',
        name: 'The searcher',
        does: 'Reads a file and finds the lines that match.',
        path: 'crates/searcher',
      },
      {
        icon: '🖨️',
        name: 'The printer',
        does: 'Shows the matches: file names, line numbers, colours, or JSON for other programs.',
        path: 'crates/printer',
      },
    ],
    journey: {
      title: 'You run: rg "TODO|FIXME"',
      steps: [
        {
          t: 'The flags are read and the parallel search is chosen.',
          path: 'crates/core/main.rs',
        },
        {
          t: 'Several threads walk the folders together. Each folder’s ignore rules point back to its parent’s, so the threads can share them safely.',
          path: 'crates/ignore/src/walk.rs',
        },
        {
          t: 'A thread picks up a file and hands it to its own searcher.',
          path: 'crates/core/search.rs',
        },
        {
          t: 'The searcher looks for the plain text any match must contain, here “TODO” or “FIXME”, and only runs the full pattern on lines where it finds some.',
          path: 'crates/searcher/src/searcher/core.rs',
        },
        {
          t: 'The matching lines are written into that thread’s own buffer, with colours and line numbers.',
          path: 'crates/printer/src/standard.rs',
        },
        {
          t: 'Each file’s buffer is printed in one piece, so results from different threads never mix.',
          path: 'crates/core/main.rs',
        },
      ],
    },
    clever: {
      title: 'Look for plain text first',
      md: 'A regular-expression engine is slow next to a plain text search, which can check dozens of bytes in one processor instruction. So ripgrep pulls **literals** out of your pattern: pieces of plain text that every match has to contain. It races through the file looking only for those, and when one turns up it finds the edges of that line and runs the real pattern on just that line. This works because ripgrep matches one line at a time, so most of a file is never seen by the slow engine at all.',
      path: 'crates/regex/src/literal.rs',
    },
    terms: [
      {
        term: 'regular expression',
        plain: 'A pattern that describes text, like “TODO or FIXME, then a colon”.',
      },
      {
        term: '.gitignore',
        plain:
          'A file listing what Git should leave out, such as build output. ripgrep skips the same files.',
      },
      {
        term: 'literal',
        plain: 'Plain text with no pattern in it, which can be searched for much faster.',
      },
      {
        term: 'glob',
        plain: 'A simple file pattern such as `*.js` or `docs/**`.',
      },
    ],
    ask: [
      'Why is searching for plain text so much faster than a pattern?',
      'What happens with a pattern that has no plain text in it?',
      'How do several threads share one list of ignore rules?',
    ],
  },
  {
    repo: 'evanw/esbuild',
    slug: 'esbuild',
    name: 'esbuild',
    kind: 'JavaScript bundler',
    one: 'It reads your starting file, follows every import, and writes everything out again as a few small files, very fast.',
    like: 'A moving company: it finds everything in the house by going from room to room, leaves behind what nobody uses, and packs the rest into as few boxes as it can.',
    parts: [
      {
        icon: '🚀',
        name: 'The command',
        does: 'A program written in Go. The npm package is a thin wrapper that starts it and talks to it.',
        path: 'cmd/esbuild',
      },
      {
        icon: '🧭',
        name: 'The resolver',
        does: 'Turns `react` or `./util` into the real file on disk, by the same rules Node uses.',
        path: 'internal/resolver',
      },
      {
        icon: '📚',
        name: 'The parser',
        does: 'Reads JavaScript, TypeScript and JSX into a tree, and rewrites newer syntax for older browsers.',
        path: 'internal/js_parser',
      },
      {
        icon: '🕸️',
        name: 'The bundler',
        does: 'Starts from your entry files and finds every file they need.',
        path: 'internal/bundler',
      },
      {
        icon: '🔗',
        name: 'The linker',
        does: 'Connects each import to its export, drops code nothing uses, and decides which file goes in which output.',
        path: 'internal/linker',
      },
      {
        icon: '🖨️',
        name: 'The printer',
        does: 'Turns the trees back into text, as small as it can if you asked for minifying.',
        path: 'internal/js_printer',
      },
    ],
    journey: {
      title: 'You run: esbuild app.js --bundle',
      steps: [
        {
          t: 'The command reads your flags and starts a build.',
          path: 'cmd/esbuild/main.go',
        },
        {
          t: 'The scan begins with app.js. Every file is parsed on its own lightweight thread, and each import it contains adds another file to the list, until the list is empty.',
          path: 'internal/bundler/bundler.go',
        },
        {
          t: 'Parsing a file takes two passes: one builds the tree and notes every name that is declared, the next connects each use of a name to its declaration and rewrites TypeScript and JSX.',
          path: 'internal/js_parser/js_parser.go',
        },
        {
          t: 'The linker matches every import with the export it refers to, across all the files.',
          path: 'internal/linker/linker.go',
        },
        {
          t: 'Starting from your entry file, it marks everything that is actually used. Whatever is left unmarked is left out.',
          path: 'internal/linker/linker.go',
        },
        {
          t: 'The output files are printed in parallel and written to disk.',
          path: 'internal/js_printer/js_printer.go',
        },
      ],
    },
    clever: {
      title: 'Walk the whole tree only three times',
      md: 'Most compilers are built as many small passes, each walking the whole program to do one job. That’s tidy, but every walk drags the entire tree through the processor’s memory again. esbuild merges the jobs so there are only **three** full walks: two while parsing (which also handle TypeScript, JSX, older-browser syntax and shortening the code) and one to print, which also writes the source map. Together with parsing every file in parallel, that is most of why it’s so fast.',
      path: 'docs/architecture.md',
    },
    terms: [
      {
        term: 'bundle',
        plain: 'Many source files joined into one, so a page loads with few requests.',
      },
      {
        term: 'tree shaking',
        plain: 'Leaving out code that nothing imports or calls.',
      },
      {
        term: 'AST',
        plain:
          'Abstract syntax tree: code as a tree of its parts (this call, with these arguments), which is far easier to change than text.',
      },
      {
        term: 'minify',
        plain: 'Rewriting code to be as short as possible without changing what it does.',
      },
    ],
    ask: [
      'How does it know a function is never used?',
      'Why can files be parsed in parallel but not linked in parallel?',
      'What does lowering syntax for older browsers mean?',
    ],
  },
];
