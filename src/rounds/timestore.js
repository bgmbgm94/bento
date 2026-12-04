// The “Time-Travel Store” round (see src/rounds.js for the format; scripts/check-rounds.mjs runs it in real Python).
const py = String.raw;

export default {
  id: 'timestore',
  title: 'Time-Travel Store',
  loop: 'openai',
  where:
    'Reported in OpenAI coding rounds (Dec 2026) as "in-memory state over time": a key-value store where every write has a time and you can ask what anything was at any moment. This version is written fresh in the same style.',
  mins: 60,
  hook: 'A key-value store that remembers every change, so you can ask what anything was at any time.',
  basics: [
    {
      t: 'Keep every version',
      md: 'Don’t overwrite. Each key keeps a list of `(time, value)`: its whole history.',
    },
    {
      t: 'A delete is a write too',
      md: 'Write a marker that says “gone from here”. The past stays readable. Databases call it a *tombstone*.',
      idea: 'lsm',
    },
    {
      t: 'Find a time by halving',
      md: 'In a sorted list of times, binary search finds “the last one at or before t” in about 20 steps for a million.',
      puzzle: 'search',
    },
    {
      t: 'Messages arrive late',
      md: 'Time is when it **happened**, not when it reached you. Put a late write where its time says.',
      idea: 'vclock',
    },
  ],
  start: py`class Store:                                 #> a key-value store that remembers the past
    def __init__(self):
        pass  # your code here               #> your code goes here

    def set(self, key, value, at):           #> key became value at time at
        pass  # your code here               #> your code goes here

    def get(self, key, at):                  #> what was key at time at?
        pass  # your code here               #> None if it had no value yet`,
  parts: [
    {
      t: 'Remember every version',
      skills: ['dict', 'loop'],
      goal: 'Keep every value a key ever had, and answer “what was it at time t?”.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'One dict: key → its history, a list of `(time, value)`, oldest first.',
        },
        {
          who: 'you',
          m: 'set',
          skill: 'dict',
          note: 'Add `(at, value)` to the end of the key’s history. A new key starts with an empty list.',
          nudge:
            '`self.history.setdefault(key, [])` gives the key’s list, making it if needed. Then `.append((at, value))`.',
        },
        {
          who: 'you',
          m: 'get',
          skill: 'loop',
          note: 'Walk the key’s history from newest to oldest; the first entry at or before `at` is the answer. Nothing? `None`.',
          nudge:
            '`for t, v in reversed(self.history.get(key, [])):` and `if t <= at: return v`. After the loop, `return None`.',
        },
      ],
      md: 'Write `Store()` with `set(key, value, at)`: `key` becomes `value` at time `at` (a number). `get(key, at)` returns the value `key` had at time `at`: the latest one set at or before `at`, or `None` if it had none yet. In this part, writes arrive in time order.',
      api: ['Store()', 'set(key, value, at)', 'get(key, at)'],
      think: [
        {
          q: 'A normal dict forgets the old value when you set a new one. What do you keep instead?',
          a: ['Just the newest value and its time', 'Every (time, value), per key'],
          ok: 1,
          why: 'To answer questions about the past you need the past. Keeping the whole history per key is how version control, bank ledgers and many databases work.',
        },
        {
          q: '`x` was set at times 1 and 5. What is `get("x", 3)`?',
          a: ['The value from time 1', 'The value from time 5', 'None'],
          ok: 0,
          why: 'At time 3, the write at time 5 hadn’t happened yet. The answer is the **latest write at or before** 3.',
        },
      ],
      hints: [
        '`__init__`: `self.history = {}`.',
        '`set`: `self.history.setdefault(key, []).append((at, value))`.',
        '`get`: walk `reversed(...)` and return the first value with `t <= at`.',
      ],
      solution: py`class Store:
    def __init__(self):
        self.history = {}

    def set(self, key, value, at):
        self.history.setdefault(key, []).append((at, value))

    def get(self, key, at):
        for t, v in reversed(self.history.get(key, [])):
            if t <= at:
                return v
        return None`,
      checks: [
        [
          'get what was set',
          py`s = Store()
s.set("x", 1, at=1)
assert s.get("x", 1) == 1, f"x was set to 1 at time 1, got {s.get('x', 1)}"`,
        ],
        [
          'the past stays the past',
          py`s = Store()
s.set("x", "old", at=1)
s.set("x", "new", at=5)
assert s.get("x", 3) == "old", f"at time 3, x was still 'old', got {s.get('x', 3)!r}"
assert s.get("x", 5) == "new"
assert s.get("x", 100) == "new"`,
        ],
        [
          'before the first write',
          py`s = Store()
s.set("x", 1, at=10)
assert s.get("x", 9) is None, "at time 9, x had no value yet"`,
        ],
        [
          'keys don’t mix',
          py`s = Store()
s.set("x", 1, at=1)
s.set("y", 2, at=2)
assert s.get("x", 5) == 1 and s.get("y", 5) == 2
assert s.get("z", 5) is None, "z was never set"`,
        ],
      ],
    },
    {
      t: 'Deleting',
      skills: ['dict', 'list'],
      goal: 'Delete a key from a time on, and list what existed at any time.',
      turns: [
        {
          who: 'you',
          m: 'delete',
          skill: 'dict',
          note: 'From `at` on, `get` should give `None`, but asking about earlier times must still work. Don’t remove anything: write a marker.',
          nudge:
            'A delete is a write of `None`: `self.set(key, None, at)`. `get` already returns whatever was written last, so it gives `None` from then on.',
        },
        {
          who: 'bento',
          m: 'keys',
          note: 'Every key that had a value at time `at`, in alphabetical order: asks `get` about each one.',
        },
      ],
      md: 'Add `delete(key, at)`: from time `at` on, `key` has no value (`get` returns `None`) until it is set again. Times before `at` still see the old value. Add `keys(at)`: the keys that had a value at time `at`, sorted.',
      api: ['delete(key, at)', 'keys(at) → sorted list'],
      think: [
        {
          q: 'Why not just remove the key’s history when it’s deleted?',
          a: [
            'It would save memory, so you should',
            'Then you couldn’t ask what it was before the delete',
          ],
          ok: 1,
          why: 'The past didn’t change because of something later. A *tombstone* (a write that means “gone”) keeps history true. Databases like Cassandra and RocksDB delete exactly this way.',
        },
      ],
      hints: [
        '`delete`: `self.set(key, None, at)`.',
        '`get` needs no change: it returns the latest write, and that’s now `None`.',
        '`keys`: `sorted(k for k in self.history if self.get(k, at) is not None)`.',
      ],
      solution: py`class Store:
    def __init__(self):
        self.history = {}

    def set(self, key, value, at):
        self.history.setdefault(key, []).append((at, value))

    def get(self, key, at):
        for t, v in reversed(self.history.get(key, [])):
            if t <= at:
                return v
        return None

    def delete(self, key, at):
        self.set(key, None, at)

    def keys(self, at):
        return sorted(k for k in self.history if self.get(k, at) is not None)`,
      checks: [
        [
          'deleted means gone',
          py`s = Store()
s.set("x", 1, at=1)
s.delete("x", at=5)
assert s.get("x", 6) is None, f"x was deleted at 5, got {s.get('x', 6)}"`,
        ],
        [
          'a delete doesn’t change the past',
          py`s = Store()
s.set("x", 1, at=1)
s.delete("x", at=5)
assert s.get("x", 4) == 1, "at time 4, x was still 1"`,
        ],
        [
          'set again after a delete',
          py`s = Store()
s.set("x", 1, at=1)
s.delete("x", at=5)
s.set("x", 2, at=8)
assert s.get("x", 9) == 2`,
        ],
        [
          'the keys at a time',
          py`s = Store()
s.set("b", 1, at=1)
s.set("a", 1, at=2)
s.delete("b", at=3)
assert s.keys(2) == ["a", "b"], f"at time 2: {s.keys(2)}"
assert s.keys(3) == ["a"], f"b was deleted at 3: {s.keys(3)}"
assert s.keys(0) == []`,
        ],
      ],
    },
    {
      t: 'Things expire',
      skills: ['condition'],
      goal: 'A value can come with a lifetime, and is gone when it runs out.',
      turns: [
        {
          who: 'bento',
          m: 'set',
          note: 'Takes an optional `ttl` (*time to live*). Each history entry now has three parts: `(time, value, until)`, where `until` is when it runs out, or `None` for never.',
        },
        {
          who: 'you',
          m: 'get',
          skill: 'condition',
          note: 'Find the latest entry at or before `at`, as before. Then: if it has an `until` and `at` has reached it, the value has expired: `None`.',
          nudge:
            'Unpack three: `for t, v, until in reversed(...)`. Once `t <= at`: `if until is not None and at >= until: return None`, else `return v`.',
        },
      ],
      md: '`set(key, value, at, ttl=None)` can take a lifetime: the value lasts from `at` up to, but not including, `at + ttl`. After that `get` returns `None` (and `keys` leaves the key out) until it is set again. Without `ttl` it lasts until changed.',
      api: ['set(key, value, at, ttl=None)'],
      think: [
        {
          q: 'A value is set at time 10 with `ttl=5`. Is it still there at time 15?',
          a: ['Yes', 'No: it lasts up to, not including, 15'],
          ok: 1,
          why: 'Pick one rule for the edge and test exactly that moment. Off-by-one at a boundary is the most common bug in timing code.',
        },
        {
          q: 'Do you need a timer to delete expired values?',
          a: ['Yes, something must remove them on time', 'No: work it out when someone asks'],
          ok: 1,
          why: 'Store when it runs out and check at read time. Redis does exactly this (*lazy expiry*), with an occasional sweep to free memory.',
        },
      ],
      hints: [
        'Entries are now `(t, v, until)`.',
        'Find the newest entry with `t <= at`, as before.',
        'Then `if until is not None and at >= until: return None`.',
      ],
      solution: py`class Store:
    def __init__(self):
        self.history = {}

    def set(self, key, value, at, ttl=None):
        until = at + ttl if ttl is not None else None
        self.history.setdefault(key, []).append((at, value, until))

    def get(self, key, at):
        for t, v, until in reversed(self.history.get(key, [])):
            if t <= at:
                if until is not None and at >= until:
                    return None
                return v
        return None

    def delete(self, key, at):
        self.set(key, None, at)

    def keys(self, at):
        return sorted(k for k in self.history if self.get(k, at) is not None)`,
      checks: [
        [
          'a value with a lifetime runs out',
          py`s = Store()
s.set("x", 1, at=10, ttl=5)
assert s.get("x", 14) == 1, "at 14 it is still alive"
assert s.get("x", 15) is None, "at 15 (10 + 5) it has run out"`,
        ],
        [
          'a new write starts a new life',
          py`s = Store()
s.set("x", 1, at=10, ttl=5)
s.set("x", 2, at=12)
assert s.get("x", 20) == 2, "the write at 12 had no lifetime, so it lasts"`,
        ],
        [
          'expired keys aren’t listed',
          py`s = Store()
s.set("a", 1, at=1, ttl=2)
s.set("b", 1, at=1)
assert s.keys(2) == ["a", "b"]
assert s.keys(3) == ["b"], f"a ran out at 3: {s.keys(3)}"`,
        ],
      ],
    },
    {
      t: 'Late arrivals',
      skills: ['search', 'sort'],
      goal: 'Writes can arrive out of order. Put each where its time says, and find it fast.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'Two dicts now: each key’s times, kept sorted, and its entries `(value, until)` in the same order, so a time and its entry share a position.',
        },
        {
          who: 'bento',
          m: '_slot',
          note: 'Binary search: how many of the sorted `times` are at or before `at`. Halves the range each step, so a million times takes about 20 steps.',
        },
        {
          who: 'you',
          m: 'set',
          skill: 'sort',
          note: 'Insert the write where its time belongs, not at the end. `_slot` tells you the position; put the time and the entry there, in both lists.',
          nudge:
            '`times = self.times.setdefault(key, [])`, `i = self._slot(times, at)`, then `times.insert(i, at)` and the same `i` in `self.entries.setdefault(key, [])`.',
        },
        {
          who: 'you',
          m: 'get',
          skill: 'search',
          note: 'The entry you want is just before the slot: `_slot(...) - 1`. Below 0 means no value yet. Then check `until` as before.',
          nudge:
            '`i = self._slot(self.times.get(key, []), at) - 1`. `if i < 0: return None`. `value, until = self.entries[key][i]`.',
        },
        {
          who: 'bento',
          m: 'keys',
          note: 'The same idea, reading the new `self.times`.',
        },
      ],
      md: 'Writes (and deletes) can now arrive late: a write for time 3 may come after one for time 7. `get` must answer by the **time** of each write, not the order they arrived. Two writes for the same time: the one that arrived later wins. Keep each key’s history sorted by time and find times with binary search.',
      api: ['late writes', 'binary search'],
      think: [
        {
          q: 'A write for time 3 arrives after one for time 7. Where does it belong?',
          a: ['At the end, it arrived last', 'Before the write for time 7'],
          ok: 1,
          why: 'History is ordered by when things **happened**. Networks deliver late and out of order all the time, which is why distributed systems put a time (or a version) on every message.',
        },
        {
          q: 'A key has a million versions. How do you find the one for time t quickly?',
          a: ['Walk back from the newest', 'Binary search on the sorted times'],
          ok: 1,
          why: 'Walking back can take a million steps; binary search takes about 20. It only works because the list is sorted, and that is what inserting in the right place keeps true.',
        },
      ],
      hints: [
        '`_slot(times, at)` counts the times at or before `at`; that’s also where a new write for `at` goes (after any equal times, so the later arrival wins).',
        '`set`: insert at that position in both lists.',
        '`get`: the answer is at `_slot(...) - 1`.',
      ],
      solution: py`class Store:
    def __init__(self):
        self.times = {}
        self.entries = {}

    def _slot(self, times, at):
        lo, hi = 0, len(times)
        while lo < hi:
            mid = (lo + hi) // 2
            if times[mid] <= at:
                lo = mid + 1
            else:
                hi = mid
        return lo

    def set(self, key, value, at, ttl=None):
        until = at + ttl if ttl is not None else None
        times = self.times.setdefault(key, [])
        i = self._slot(times, at)
        times.insert(i, at)
        self.entries.setdefault(key, []).insert(i, (value, until))

    def get(self, key, at):
        i = self._slot(self.times.get(key, []), at) - 1
        if i < 0:
            return None
        value, until = self.entries[key][i]
        if until is not None and at >= until:
            return None
        return value

    def delete(self, key, at):
        self.set(key, None, at)

    def keys(self, at):
        return sorted(k for k in self.times if self.get(k, at) is not None)`,
      checks: [
        [
          'a late write lands in its place',
          py`s = Store()
s.set("x", "new", at=7)
s.set("x", "old", at=3)
assert s.get("x", 5) == "old", f"at 5, x was 'old', got {s.get('x', 5)!r}"
assert s.get("x", 8) == "new", f"at 8, x was 'new', got {s.get('x', 8)!r}"`,
        ],
        [
          'a late delete',
          py`s = Store()
s.set("x", 1, at=1)
s.set("x", 2, at=10)
s.delete("x", at=5)
assert s.get("x", 6) is None, "x was deleted at 5"
assert s.get("x", 11) == 2, f"and set again at 10, got {s.get('x', 11)}"`,
        ],
        [
          'same time: the later arrival wins',
          py`s = Store()
s.set("x", "first", at=5)
s.set("x", "second", at=5)
assert s.get("x", 5) == "second"`,
        ],
        [
          'lots of shuffled writes',
          py`import random
rng = random.Random(7)
order = list(range(500))
rng.shuffle(order)
s = Store()
for t in order:
    s.set("x", t, at=t * 2)
for q in (0, 1, 2, 401, 998, 5000):
    want = min(q // 2, 499)
    got = s.get("x", q)
    assert got == want, f"at {q}, x should be {want}, got {got}"`,
        ],
      ],
    },
  ],
};
