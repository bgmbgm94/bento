// The “Memory Allocator” round (see src/rounds.js for the format; scripts/check-rounds.mjs runs it in real Python).
const py = String.raw;

export default {
  id: 'allocator',
  title: 'Memory Allocator',
  loop: 'openai',
  where:
    'Reported in OpenAI coding rounds (Dec 2026): hand out and take back blocks of memory, then handle mistakes, then make it work for a huge memory. This version is written fresh in the same style.',
  mins: 60,
  hook: 'Hand out blocks of memory, take them back, and never let two blocks overlap.',
  basics: [
    {
      t: 'Memory is a long row of slots',
      md: 'An address is a slot’s number. A block is a run of slots side by side, named by where it starts.',
    },
    {
      t: 'First fit',
      md: 'Hand out the first gap, from the left, that is big enough. Simple, and what most allocators start from.',
    },
    {
      t: 'Remember the gaps, not every slot',
      md: 'A billion slots is too many to look at. A short list of free ranges `[start, length]` says the same thing.',
      puzzle: 'merge',
    },
    {
      t: 'Join gaps that touch',
      md: 'When a block comes back, glue it to the gaps on either side, or memory crumbles into pieces too small to use.',
      puzzle: 'meetings',
    },
  ],
  start: py`class Allocator:                             #> a memory of size slots, numbered 0 to size - 1
    def __init__(self, size):                #> size: how many slots there are
        pass  # your code here               #> your code goes here

    def alloc(self, n):                      #> hand out a block of n slots side by side
        pass  # your code here               #> give back where it starts, or None if it won't fit

    def free(self, addr):                    #> take back the block that starts at addr
        pass  # your code here               #> your code goes here`,
  parts: [
    {
      t: 'First fit',
      skills: ['list', 'loop'],
      goal: 'Hand out the first gap that fits, and take blocks back.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'One `True` / `False` per slot (is it in use?), and a dict from each block’s start to its size, so `free` knows how much to give back.',
        },
        {
          who: 'you',
          m: 'alloc',
          skill: 'loop',
          note: 'Walk the slots from 0, counting free ones in a row. When the count reaches `n`, mark those slots used, remember the block’s size, and give back where it starts. No gap big enough? `None`.',
          nudge:
            'Keep `run`: add 1 on a free slot, reset to 0 on a used one. When `run == n`, the block starts at `i - n + 1`.',
        },
        {
          who: 'bento',
          m: 'free',
          note: 'Looks up the block’s size, then marks its slots free again.',
        },
      ],
      md: 'Write `Allocator(size)`: memory with `size` slots, numbered from 0. `alloc(n)` hands out `n` slots side by side and returns the address of the first one: the **lowest** address where `n` free slots fit (first fit), or `None` if nothing fits. `free(addr)` takes back the block that starts at `addr`, so its slots can be handed out again.',
      api: ['Allocator(size)', 'alloc(n) → address or None', 'free(addr)'],
      think: [
        {
          q: '`free(addr)` only gets the address. How does it know how many slots to give back?',
          a: ['Scan forward until a free slot', 'Remember each block’s size when you hand it out'],
          ok: 1,
          why: 'Two blocks can sit side by side with no gap, so scanning would free your neighbour too. Real allocators keep the size in a little header just before the block; a dict `start → size` does the same job.',
        },
        {
          q: 'Memory has a free gap of 2 at the start and a gap of 5 later. You ask for 3. Where does it go?',
          a: ['At the start, it’s first', 'In the gap of 5: the first gap that is big enough'],
          ok: 1,
          why: 'First fit means the first gap that **fits**, not the first gap. The gap of 2 stays free for a later small request.',
        },
      ],
      hints: [
        '`__init__`: `self.taken = [False] * size` and `self.sizes = {}`.',
        '`alloc`: count free slots in a row; when you have `n`, the block is `i - n + 1` to `i`.',
        'Mark them `True`, store `self.sizes[start] = n`, return `start`. After the loop: `return None`.',
      ],
      solution: py`class Allocator:
    def __init__(self, size):
        self.taken = [False] * size
        self.sizes = {}

    def alloc(self, n):
        run = 0
        for i in range(len(self.taken)):
            run = 0 if self.taken[i] else run + 1
            if run == n:
                start = i - n + 1
                for j in range(start, i + 1):
                    self.taken[j] = True
                self.sizes[start] = n
                return start
        return None

    def free(self, addr):
        n = self.sizes.pop(addr)
        for j in range(addr, addr + n):
            self.taken[j] = False`,
      checks: [
        [
          'blocks go one after another',
          py`m = Allocator(10)
assert m.alloc(3) == 0, "the first block starts at 0"
assert m.alloc(4) == 3, "the next one starts right after it, at 3"`,
        ],
        [
          'no room, no block',
          py`m = Allocator(5)
m.alloc(3)
got = m.alloc(3)
assert got is None, f"only 2 slots are left, so alloc(3) is None, not {got}"`,
        ],
        [
          'freed slots are handed out again',
          py`m = Allocator(8)
a = m.alloc(4)
m.alloc(4)
m.free(a)
got = m.alloc(2)
assert got == 0, f"slots 0 to 3 came back, so the next block starts at 0, not {got}"`,
        ],
        [
          'first fit skips a gap that is too small',
          py`m = Allocator(10)
a = m.alloc(2)
m.alloc(3)
m.free(a)
got = m.alloc(3)
assert got == 5, f"the gap at 0 holds only 2, so 3 slots go at 5, not {got}"`,
        ],
      ],
    },
    {
      t: 'Mistakes',
      skills: ['debug', 'dict'],
      goal: 'Refuse bad requests clearly, and count what’s in use.',
      turns: [
        {
          who: 'bento',
          m: 'alloc',
          note: 'The same, with one guard at the top: asking for 0 or fewer slots is a mistake, so it raises `ValueError`.',
        },
        {
          who: 'you',
          m: 'free',
          skill: 'debug',
          note: 'If no block starts at `addr` (never handed out, already freed, or the middle of a block), raise `ValueError` **before** changing anything.',
          nudge:
            'The dict knows every block that is out: `if addr not in self.sizes: raise ValueError(...)`. Check first, then free.',
        },
        {
          who: 'you',
          m: 'used',
          skill: 'dict',
          note: 'How many slots are handed out right now?',
          nudge: 'Every block out is in `self.sizes`: add up its values.',
        },
      ],
      md: '`alloc(n)` with `n` of 0 or less raises `ValueError`. `free(addr)` raises `ValueError` if no block starts at `addr`: an address never handed out, one already freed (a *double free*), or the middle of a block. A refused call changes nothing. Add `used()`: how many slots are handed out.',
      api: ['ValueError', 'used()'],
      think: [
        {
          q: 'Someone frees the same block twice. What should happen?',
          a: ['Ignore it quietly', 'Raise an error'],
          ok: 1,
          why: 'In C, a double free can corrupt memory and is a classic security hole. Failing loudly at the mistake is far kinder than a strange bug later.',
        },
        {
          q: '`free` finds the address is bad halfway through. What then?',
          a: ['Undo what it did so far', 'Check everything first, then change things'],
          ok: 1,
          why: 'Check, then act. If every check comes before the first change, a refused call can’t leave things half done.',
        },
      ],
      hints: [
        '`if addr not in self.sizes: raise ValueError(f"no block starts at {addr}")`.',
        'That one line catches never-handed-out, double free and the middle of a block.',
        '`used`: `return sum(self.sizes.values())`.',
      ],
      solution: py`class Allocator:
    def __init__(self, size):
        self.taken = [False] * size
        self.sizes = {}

    def alloc(self, n):
        if n <= 0:
            raise ValueError("ask for at least one slot")
        run = 0
        for i in range(len(self.taken)):
            run = 0 if self.taken[i] else run + 1
            if run == n:
                start = i - n + 1
                for j in range(start, i + 1):
                    self.taken[j] = True
                self.sizes[start] = n
                return start
        return None

    def free(self, addr):
        if addr not in self.sizes:
            raise ValueError(f"no block starts at {addr}")
        n = self.sizes.pop(addr)
        for j in range(addr, addr + n):
            self.taken[j] = False

    def used(self):
        return sum(self.sizes.values())`,
      checks: [
        [
          'freeing twice is an error',
          py`m = Allocator(10)
a = m.alloc(2)
m.free(a)
try:
    m.free(a)
except ValueError:
    pass
else:
    raise AssertionError("freeing the same block twice should raise ValueError")`,
        ],
        [
          'freeing the middle of a block is an error',
          py`m = Allocator(10)
a = m.alloc(4)
try:
    m.free(a + 1)
except ValueError:
    pass
else:
    raise AssertionError("no block starts at 1, so free(1) should raise ValueError")`,
        ],
        [
          'asking for nothing is an error',
          py`m = Allocator(10)
try:
    m.alloc(0)
except ValueError:
    pass
else:
    raise AssertionError("alloc(0) should raise ValueError")`,
        ],
        [
          'used() counts what is handed out',
          py`m = Allocator(10)
a = m.alloc(3)
m.alloc(4)
m.free(a)
assert m.used() == 4, f"one block of 4 is out, so 4, not {m.used()}"`,
        ],
        [
          'a refused free changes nothing',
          py`m = Allocator(10)
m.alloc(2)
try:
    m.free(7)
except ValueError:
    pass
assert m.used() == 2, f"the bad free shouldn't change anything: used() is {m.used()}"`,
        ],
      ],
    },
    {
      t: 'A huge memory',
      skills: ['list', 'bigo'],
      goal: 'Make it work for a billion billion slots: keep a list of free gaps, not every slot.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'No more list of slots. `self.holes` is the free gaps as `[start, length]`, kept in address order: at first one gap, the whole memory.',
        },
        {
          who: 'you',
          m: 'alloc',
          skill: 'list',
          note: 'First fit over the gaps: take the first hole that is long enough, cut `n` slots off its front, and drop the hole if it’s used up.',
          nudge:
            '`for h in self.holes: if h[1] >= n:` then `start = h[0]`, `h[0] += n`, `h[1] -= n`. If `h[1] == 0`, remove it. Remember the size, return `start`.',
        },
        {
          who: 'bento',
          m: 'free',
          note: 'Checks the address as before, then hands the slots to `_give_back`.',
        },
        {
          who: 'bento',
          m: '_give_back',
          note: 'Puts the gap back in address order, then glues it to the next gap and the one before if they touch. Without that, memory breaks into crumbs.',
        },
        {
          who: 'you',
          m: 'largest_free',
          skill: 'list',
          note: 'The longest free gap. 0 when memory is full.',
          nudge: '`max(h[1] for h in self.holes)`, with `default=0` for when there are no holes.',
        },
      ],
      md: 'Now `Allocator(10**18)` must work: a billion billion slots, so you can’t keep one value per slot. Keep the free gaps instead. Freed gaps that touch must join up, so a big block fits again once its neighbours come back. Add `largest_free()`: the longest run of free slots.',
      api: ['Allocator(10**18)', 'largest_free()'],
      think: [
        {
          q: 'A billion billion `True`/`False` values. Roughly how much memory is that in Python?',
          a: ['A few megabytes', 'About 8 billion gigabytes'],
          ok: 1,
          why: 'Each list slot is 8 bytes, so 10¹⁸ of them is 8 billion GB. No computer has that. What you store has to grow with the number of **blocks**, not the size of memory. A handful of `[start, length]` gaps says exactly the same thing.',
        },
        {
          q: 'Blocks A, B, C sit side by side. You free A, then C, then B. How many free gaps should there be?',
          a: ['Three', 'One'],
          ok: 1,
          why: 'They all touch, so they’re one gap. If you never join them, a request that needs all three slots fails even though they’re free. That’s called *fragmentation*, and joining neighbours is how allocators fight it.',
        },
      ],
      hints: [
        '`self.holes = [[0, size]]`. Each hole is `[start, length]`, in address order.',
        '`alloc`: first hole with `h[1] >= n`; take from its front.',
        '`largest_free`: `return max((h[1] for h in self.holes), default=0)`.',
      ],
      solution: py`class Allocator:
    def __init__(self, size):
        self.holes = [[0, size]]
        self.sizes = {}

    def alloc(self, n):
        if n <= 0:
            raise ValueError("ask for at least one slot")
        for h in self.holes:
            if h[1] >= n:
                start = h[0]
                h[0] += n
                h[1] -= n
                if h[1] == 0:
                    self.holes.remove(h)
                self.sizes[start] = n
                return start
        return None

    def free(self, addr):
        if addr not in self.sizes:
            raise ValueError(f"no block starts at {addr}")
        self._give_back(addr, self.sizes.pop(addr))

    def _give_back(self, start, n):
        i = 0
        while i < len(self.holes) and self.holes[i][0] < start:
            i += 1
        self.holes.insert(i, [start, n])
        if i + 1 < len(self.holes) and start + n == self.holes[i + 1][0]:
            self.holes[i][1] += self.holes.pop(i + 1)[1]
        if i > 0 and self.holes[i - 1][0] + self.holes[i - 1][1] == start:
            self.holes[i - 1][1] += self.holes.pop(i)[1]

    def used(self):
        return sum(self.sizes.values())

    def largest_free(self):
        return max((h[1] for h in self.holes), default=0)`,
      checks: [
        [
          'a billion billion slots',
          py`try:
    m = Allocator(10**18)
except (MemoryError, OverflowError):
    raise AssertionError("Allocator(10**18) can't keep one value per slot: that would be 8 billion GB. Keep a list of the free gaps instead.")
a = m.alloc(10**9)
b = m.alloc(5)
assert (a, b) == (0, 10**9), f"blocks at 0 and 10**9, got {a} and {b}"
m.free(a)
assert m.alloc(10) == 0, "the freed space at 0 is used first"`,
        ],
        [
          'freed neighbours join up',
          py`m = Allocator(10)
a, b = m.alloc(3), m.alloc(3)
m.alloc(4)
m.free(a)
m.free(b)
got = m.alloc(6)
assert got == 0, f"slots 0 to 5 are free together, so 6 fit at 0, not {got}"`,
        ],
        [
          'joining on both sides',
          py`m = Allocator(9)
a, b, c = m.alloc(3), m.alloc(3), m.alloc(3)
m.free(a)
m.free(c)
m.free(b)
assert m.largest_free() == 9, f"everything is free again, so 9, not {m.largest_free()}"`,
        ],
        [
          'largest_free sees the pieces',
          py`m = Allocator(10)
a, b, c = m.alloc(2), m.alloc(2), m.alloc(2)
m.free(a)
m.free(c)
assert m.largest_free() == 6, f"free: 0-1 and 4-9, so the largest is 6, not {m.largest_free()}"`,
        ],
        [
          'full memory has no free gap',
          py`m = Allocator(4)
m.alloc(4)
assert m.largest_free() == 0`,
        ],
      ],
    },
    {
      t: 'Grow a block',
      skills: ['condition', 'list'],
      goal: 'Resize a block: in place if you can, somewhere else if you must.',
      turns: [
        {
          who: 'bento',
          m: '_grow_in_place',
          note: 'If the gap right after the block is long enough, takes `extra` slots from its front and makes the block bigger. Says whether it worked.',
        },
        {
          who: 'you',
          m: 'realloc',
          skill: 'condition',
          note: 'Three cases. Smaller: keep the address, give the tail back. Bigger: try `_grow_in_place`. Can’t? Get a new block, then free the old one. If nothing fits, return `None` and change nothing.',
          nudge:
            'Check `addr` and `n` first. Shrink with `self._give_back(addr + n, old - n)`. To move: `new = self.alloc(n)`, and only if it isn’t `None`, `self.free(addr)`.',
        },
      ],
      md: 'Add `realloc(addr, n)`: make the block at `addr` hold `n` slots and return its address. Smaller: same address, the slots at the end come back. Bigger: grow where it is if the slots right after it are free; otherwise move it to a new block (first fit) and free the old one. If it can’t fit anywhere, return `None` and leave everything as it was. A bad `addr` or `n` of 0 or less raises `ValueError`.',
      api: ['realloc(addr, n) → address or None'],
      think: [
        {
          q: 'Why try to grow in place before moving?',
          a: ['Moving means copying everything in the block', 'It’s the same either way'],
          ok: 0,
          why: 'A real move copies every byte to the new place. Growing in place copies nothing. Python lists do something similar: they keep spare room at the end so most `append`s never move.',
        },
        {
          q: 'When moving, should you free the old block before or after getting the new one?',
          a: ['Before: more room', 'After: if there’s no room, the old block must still be there'],
          ok: 1,
          why: 'If you free first and then nothing fits, the block is gone and so is its data. Get the new one first; only then let go of the old.',
        },
      ],
      hints: [
        'Smaller: `self.sizes[addr] = n`, then `self._give_back(addr + n, old - n)`.',
        'Bigger: `if self._grow_in_place(addr, n - old): return addr`.',
        'Otherwise: `new = self.alloc(n)`; `if new is not None: self.free(addr)`; `return new`.',
      ],
      solution: py`class Allocator:
    def __init__(self, size):
        self.holes = [[0, size]]
        self.sizes = {}

    def alloc(self, n):
        if n <= 0:
            raise ValueError("ask for at least one slot")
        for h in self.holes:
            if h[1] >= n:
                start = h[0]
                h[0] += n
                h[1] -= n
                if h[1] == 0:
                    self.holes.remove(h)
                self.sizes[start] = n
                return start
        return None

    def free(self, addr):
        if addr not in self.sizes:
            raise ValueError(f"no block starts at {addr}")
        self._give_back(addr, self.sizes.pop(addr))

    def _give_back(self, start, n):
        i = 0
        while i < len(self.holes) and self.holes[i][0] < start:
            i += 1
        self.holes.insert(i, [start, n])
        if i + 1 < len(self.holes) and start + n == self.holes[i + 1][0]:
            self.holes[i][1] += self.holes.pop(i + 1)[1]
        if i > 0 and self.holes[i - 1][0] + self.holes[i - 1][1] == start:
            self.holes[i - 1][1] += self.holes.pop(i)[1]

    def used(self):
        return sum(self.sizes.values())

    def largest_free(self):
        return max((h[1] for h in self.holes), default=0)

    def _grow_in_place(self, addr, extra):
        end = addr + self.sizes[addr]
        for h in self.holes:
            if h[0] == end and h[1] >= extra:
                h[0] += extra
                h[1] -= extra
                if h[1] == 0:
                    self.holes.remove(h)
                self.sizes[addr] += extra
                return True
        return False

    def realloc(self, addr, n):
        if addr not in self.sizes:
            raise ValueError(f"no block starts at {addr}")
        if n <= 0:
            raise ValueError("ask for at least one slot")
        old = self.sizes[addr]
        if n < old:
            self.sizes[addr] = n
            self._give_back(addr + n, old - n)
            return addr
        if n == old or self._grow_in_place(addr, n - old):
            return addr
        new = self.alloc(n)
        if new is not None:
            self.free(addr)
        return new`,
      checks: [
        [
          'grows in place when the next slots are free',
          py`m = Allocator(10)
a = m.alloc(3)
assert m.realloc(a, 5) == 0, "slots 3 and 4 are free, so it grows where it is"
assert m.used() == 5
assert m.alloc(5) == 5, "the block now ends at 4, so the next one starts at 5"`,
        ],
        [
          'moves when a neighbour is in the way',
          py`m = Allocator(10)
a = m.alloc(2)
m.alloc(2)
got = m.realloc(a, 4)
assert got == 4, f"can't grow past the block at 2, so it moves to 4, not {got}"
assert m.used() == 6, f"2 + 4 slots are out, not {m.used()}"
assert m.alloc(2) == 0, "the old block at 0 was freed"`,
        ],
        [
          'shrinking gives the end back',
          py`m = Allocator(10)
a = m.alloc(6)
assert m.realloc(a, 2) == 0
got = m.alloc(4)
assert got == 2, f"slots 2 to 5 came back, so 4 fit at 2, not {got}"`,
        ],
        [
          'no room: nothing changes',
          py`m = Allocator(6)
a = m.alloc(2)
m.alloc(4)
got = m.realloc(a, 3)
assert got is None, f"nothing can hold 3 slots, so None, not {got}"
assert m.used() == 6, "the old block must still be there"
m.free(a)`,
        ],
        [
          'resizing a bad address is an error',
          py`m = Allocator(10)
try:
    m.realloc(3, 2)
except ValueError:
    pass
else:
    raise AssertionError("no block starts at 3, so realloc should raise ValueError")`,
        ],
      ],
    },
  ],
};
