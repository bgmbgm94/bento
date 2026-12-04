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
];
