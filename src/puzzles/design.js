// Puzzles at the “design” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'minstack',
    st: 'design',
    tier: 'classic',
    title: 'Min stack',
    lc: [155, 'min-stack'],
    hook: 'A stack that tells you its smallest item instantly.',
    md: 'Build a stack with `push`, `pop`, `top` and `get_min`, where **every** operation is fast, including `get_min`. The tests send a list of instructions to `play`.',
    fn: 'play',
    startWorks: true,
    start: py`
class MinStack:                             #> a stack that also knows its smallest item
    def __init__(self):                     #> when it's created…
        self.items = []                     #> …it starts empty
    def push(self, x):                      #> add x on top
        self.items.append(x)                #> put it on the pile
    def pop(self):                          #> remove the top item
        self.items.pop()                    #> take it off the pile
    def top(self):                          #> look at the top item
        return self.items[-1]               #> the last one added
    def get_min(self):                      #> the smallest item
        return min(self.items)              #> look through the whole pile (slow!)`,
    fast: py`
class MinStack:                             #> a stack that also knows its smallest item
    def __init__(self):                     #> when it's created…
        self.items = []                     #> …it starts empty
        self.mins = []                      #> mins[i] = smallest of items[0..i]
    def push(self, x):                      #> add x on top
        self.items.append(x)                #> put it on the pile
        self.mins.append(min(x, self.mins[-1]) if self.mins else x)  #> remember the smallest so far
    def pop(self):                          #> remove the top item
        self.items.pop()                    #> take it off the pile
        self.mins.pop()                     #> and forget its smallest-so-far
    def top(self):                          #> look at the top item
        return self.items[-1]               #> the last one added
    def get_min(self):                      #> the smallest item
        return self.mins[-1]                #> already written down: one step`,
    helpers: py`
def play(ops):                              #> how the tests use your class
    s, out = MinStack(), []                 #> a fresh stack, and a list of answers
    for op, *args in ops:                   #> each instruction, like ["push", 5]
        r = getattr(s, op)(*args)           #> call that method
        if r is not None:                   #> did it answer something?
            out.append(r)                   #> record the answer
    return out                              #> all the answers`,
    demo: py`
print(play([["push", 5], ["push", 2], ["get_min"], ["pop"], ["get_min"]]))  #> [2, 5]`,
    tests: [
      [
        [[['push', -2], ['push', 0], ['push', -3], ['get_min'], ['pop'], ['top'], ['get_min']]],
        [-3, 0, -2],
      ],
      [[[['push', 5], ['get_min'], ['push', 1], ['get_min'], ['pop'], ['get_min']]], [5, 1, 5]],
      [[[['push', 2], ['push', 2], ['pop'], ['get_min']]], [2]],
    ],
    gremlins: [
      [
        'the same value three times',
        [[['push', 1], ['push', 1], ['push', 1], ['pop'], ['get_min']]],
        [1],
      ],
      ['negative then positive', [[['push', 3], ['push', -1], ['top'], ['pop'], ['top']]], [-1, 3]],
      ['a zero', [[['push', 0], ['get_min']]], [0]],
    ],
    setup: py`
def make_input(n):
    return [["push", n - i] for i in range(n)] + [["get_min"]] * n`,
    call: 'play(make_input(n))',
    target: 'O(n)',
    big: 30000,
    hints: [
      '`min(self.items)` looks through the whole pile every time someone asks.',
      'When you push, you already know the smallest item so far. Write it down next to the new item.',
      'Keep a second list `mins`. On push, append `min(x, mins[-1])`; on pop, pop both; `get_min` returns `mins[-1]`.',
    ],
    scale: {
      text: 'Paying a little extra memory to answer instantly is the most common trade in real systems. Trading engines keep “best price so far” right next to each order for the same reason.',
    },
  },
  {
    id: 'lru',
    st: 'design',
    tier: 'boss',
    title: 'LRU cache',
    lc: [146, 'lru-cache'],
    hook: 'A cache that forgets whatever was used longest ago.',
    md: 'Build a cache with room for `capacity` items. `get(key)` returns the value (or `-1`), `put(key, value)` stores it, and when the cache is full it forgets the **least recently used** item. Both must be fast.',
    fn: 'play',
    startWorks: true,
    start: py`
class LRUCache:                             #> a cache that forgets the least recently used item
    def __init__(self, capacity):           #> created with a size limit
        self.capacity = capacity            #> how many items fit
        self.data = {}                      #> key → value
        self.order = []                     #> keys, least recently used first
    def get(self, key):                     #> read a key
        if key not in self.data:            #> not in the cache?
            return -1                       #> LeetCode's "missing" answer
        self.order.remove(key)              #> find the key in the line (a hidden scan!)
        self.order.append(key)              #> move it to the back: just used
        return self.data[key]               #> its value
    def put(self, key, value):              #> store a key
        if key in self.data:                #> already there?
            self.order.remove(key)          #> take it out of the line (another scan)
        elif len(self.data) == self.capacity:  #> full?
            oldest = self.order.pop(0)      #> the least recently used key (shuffles everything)
            del self.data[oldest]           #> forget it
        self.data[key] = value              #> store the value
        self.order.append(key)              #> it's the most recent now`,
    fast: py`
from collections import OrderedDict         #> a dict that remembers order and can reorder in one step

class LRUCache:                             #> a cache that forgets the least recently used item
    def __init__(self, capacity):           #> created with a size limit
        self.capacity = capacity            #> how many items fit
        self.data = OrderedDict()           #> key → value, least recently used first
    def get(self, key):                     #> read a key
        if key not in self.data:            #> not in the cache?
            return -1                       #> LeetCode's "missing" answer
        self.data.move_to_end(key)          #> just used: move it to the back, in one step
        return self.data[key]               #> its value
    def put(self, key, value):              #> store a key
        if key in self.data:                #> already there?
            self.data.move_to_end(key)      #> it's the most recent now
        self.data[key] = value              #> store the value
        if len(self.data) > self.capacity:  #> too many?
            self.data.popitem(last=False)   #> forget the least recently used, in one step`,
    helpers: py`
def play(capacity, ops):                    #> how the tests use your class
    cache, out = LRUCache(capacity), []     #> a fresh cache, and a list of answers
    for op, *args in ops:                   #> each instruction, like ["put", 1, 1]
        r = getattr(cache, op)(*args)       #> call that method
        if r is not None:                   #> did it answer something?
            out.append(r)                   #> record the answer
    return out                              #> all the answers`,
    demo: py`
print(play(2, [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2]]))  #> [1, -1]: 2 was forgotten`,
    tests: [
      [
        [
          2,
          [
            ['put', 1, 1],
            ['put', 2, 2],
            ['get', 1],
            ['put', 3, 3],
            ['get', 2],
            ['put', 4, 4],
            ['get', 1],
            ['get', 3],
            ['get', 4],
          ],
        ],
        [1, -1, -1, 3, 4],
      ],
      [
        [
          1,
          [
            ['put', 1, 1],
            ['put', 2, 2],
            ['get', 1],
            ['get', 2],
          ],
        ],
        [-1, 2],
      ],
      [[2, [['get', 5]]], [-1]],
    ],
    gremlins: [
      [
        'updating a key',
        [
          2,
          [
            ['put', 1, 1],
            ['put', 1, 10],
            ['get', 1],
          ],
        ],
        [10],
      ],
      [
        'an update counts as a use',
        [
          2,
          [
            ['put', 1, 1],
            ['put', 2, 2],
            ['put', 1, 5],
            ['put', 3, 3],
            ['get', 2],
            ['get', 1],
          ],
        ],
        [-1, 5],
      ],
      [
        'a read counts as a use',
        [
          3,
          [
            ['put', 1, 1],
            ['put', 2, 2],
            ['put', 3, 3],
            ['get', 1],
            ['put', 4, 4],
            ['get', 2],
            ['get', 3],
          ],
        ],
        [1, -1, 3],
      ],
    ],
    setup: py`
def make_input(n):
    return n, [["put", i, i] for i in range(n)] + [["get", i] for i in range(n - 1, -1, -1)]`,
    call: 'play(*make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      '`list.remove` and `list.pop(0)` both look harmless but walk the whole line of keys.',
      'You need a dictionary that also remembers order and can move a key to the end in one step.',
      'Python’s `OrderedDict` has `move_to_end(key)` and `popitem(last=False)`. (Underneath it’s a dict plus a doubly linked list.)',
    ],
    scale: {
      text: 'Every big website has an LRU-style cache in front of its database. Redis, used by millions of apps, doesn’t track exact order (too much memory); it samples a few keys and evicts the oldest of them.',
      idea: 'lru',
      real: {
        label: 'Python’s own lru_cache',
        url: 'https://github.com/python/cpython/blob/main/Lib/functools.py',
      },
    },
  },
];
