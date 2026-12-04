// The “Cellular Infection Spreading” round (see src/rounds.js for the format; scripts/check-rounds.mjs runs it in real Python).
const py = String.raw;

export default {
  id: 'infection',
  title: 'Cellular Infection Spreading',
  loop: 'openai',
  where:
    'Reported in OpenAI coding rounds, at the phone screen and the onsite (Dec 2026). This version is written fresh in the same style: one class, four parts, each adding a new rule.',
  mins: 60,
  hook: 'A grid of cells where sickness spreads. Each part adds a new kind of cell.',
  basics: [
    {
      t: 'A grid is a list of rows',
      md: '`grid[r][c]` is the cell in row `r`, column `c`. Turn each text row into a list so cells can change.',
    },
    {
      t: 'Neighbours: a list of moves',
      md: 'Loop over `(1, 0), (-1, 0), (0, 1), (0, -1)` and check the new spot is inside the grid. No pile of `if`s.',
    },
    {
      t: 'Decide from yesterday',
      md: 'Read from a copy of the grid as it was at the start of the day, write into the new one. Called *double buffering*.',
    },
    {
      t: 'Spreading from many places at once',
      md: 'That’s breadth-first search: only the cells that just changed can change their neighbours next.',
      puzzle: 'oranges',
    },
    {
      t: 'When the picture isn’t enough',
      md: 'If two cells look the same but behave differently, keep extra state beside the grid.',
    },
  ],
  start: py`class Outbreak:                              #> one outbreak on a grid of cells
    def __init__(self, grid):                #> grid: rows of text, like ["HIH", "HHH"]
        self.grid = [list(row) for row in grid]  #> keep each row as a list, so cells can change

    def show(self):                          #> the grid as rows of text again
        return ["".join(row) for row in self.grid]  #> join each row's cells back into text

    def step(self):                          #> one day passes
        pass  # your code here               #> your code goes here`,
  parts: [
    {
      t: 'One day',
      skills: ['loop', 'list'],
      goal: 'One day passes: every healthy cell next to a sick one gets sick.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'Turns each row of text into a list, so single cells can change.',
        },
        {
          who: 'bento',
          m: 'show',
          note: 'Joins each row back into text, so you can see the grid.',
        },
        {
          who: 'you',
          m: 'step',
          skill: 'loop',
          note: 'One day passes: every `H` next to an `I` (up, down, left, right) becomes `I`. Decide from the grid as it was at the **start** of the day.',
          nudge:
            'Copy the grid first: `before = [row[:] for row in self.grid]`. Then for each `H` in `before`, look at its four neighbours **in `before`**.',
        },
      ],
      md: 'You get a grid as rows of text: `H` healthy, `I` infected, `.` empty (nobody lives there). Write `Outbreak(grid)` with `step()`, which moves one day forward: every healthy cell next to an infected cell (up, down, left or right, not diagonal) becomes infected. `show()` returns the grid as rows of text.',
      api: ['Outbreak(grid)', 'step()', 'show()'],
      think: [
        {
          q: 'A cell gets infected on day 1. Can it infect its own neighbours on day 1 too?',
          a: ['Yes, as soon as it’s infected', 'No, it starts infecting tomorrow'],
          ok: 1,
          why: 'Every cell decides from how the grid looked at the **start** of the day. If you change cells while you scan, a cell infected a moment ago infects the next one the same day, and the sickness races across a whole row in one step. It’s the most common bug in this round.',
        },
        {
          q: 'So how do you avoid that?',
          a: [
            'Scan the grid twice',
            'Read from a copy of yesterday’s grid, write into today’s',
            'Scan right to left instead',
          ],
          ok: 1,
          why: 'Read from *before*, write into *after*. Games, physics engines and spreadsheets all work this way (*double buffering*). Scanning in another order only moves the bug somewhere else.',
        },
        {
          q: 'How do you visit a cell’s four neighbours without four copies of the same `if`?',
          a: ['A list of moves: (1,0), (-1,0), (0,1), (0,-1)', 'Write each direction out by hand'],
          ok: 0,
          why: 'List the moves once and loop over them, checking each new spot is inside the grid. If a later part adds diagonals, that’s one more item in the list, not four more `if`s.',
        },
      ],
      hints: [
        'Copy the grid first: `before = [row[:] for row in self.grid]`.',
        'For each `H` in `before`, look at its four neighbours **in `before`**. If one is `I`, set `self.grid[r][c] = "I"`.',
        'Bounds: `0 <= nr < rows and 0 <= nc < cols`, where `rows = len(self.grid)` and `cols = len(self.grid[0])`.',
      ],
      solution: py`class Outbreak:
    def __init__(self, grid):
        self.grid = [list(row) for row in grid]

    def show(self):
        return ["".join(row) for row in self.grid]

    def step(self):
        rows, cols = len(self.grid), len(self.grid[0]) if self.grid else 0
        before = [row[:] for row in self.grid]
        for r in range(rows):
            for c in range(cols):
                if before[r][c] != "H":
                    continue
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and before[nr][nc] == "I":
                        self.grid[r][c] = "I"
                        break`,
      checks: [
        [
          'one day spreads to the four neighbours',
          py`o = Outbreak(["HHH", "HIH", "HHH"])
o.step()
assert o.show() == ["HIH", "III", "HIH"], f"after one day: {o.show()}"`,
        ],
        [
          'diagonals don’t count',
          py`o = Outbreak(["IH", "HH"])
o.step()
assert o.show() == ["II", "IH"], f"the corner across from I shouldn't catch it on day 1: {o.show()}"`,
        ],
        [
          'a cell infected today doesn’t infect others today',
          py`o = Outbreak(["IHHH"])
o.step()
assert o.show() == ["IIHH"], f"only one cell further each day: {o.show()}"`,
        ],
        [
          'empty cells (.) block it',
          py`o = Outbreak(["I.H"])
o.step()
assert o.show() == ["I.H"], f"nothing can cross an empty cell: {o.show()}"`,
        ],
        [
          'show() hands back text rows',
          py`o = Outbreak(["H.I"])
assert o.show() == ["H.I"], f"before any step, show() should be the grid you gave: {o.show()}"`,
        ],
      ],
    },
    {
      t: 'When does it end?',
      skills: ['loop', 'condition'],
      goal: 'Find out how many days it takes until nothing changes.',
      turns: [
        {
          who: 'bento',
          m: 'step',
          note: 'Same as before, but it remembers whether any cell changed today, and returns `True` or `False`.',
        },
        {
          who: 'you',
          m: 'days_until_done',
          skill: 'loop',
          note: 'Keep stepping until a day changes nothing. Return how many days **did** change something.',
          nudge:
            '`step()` now tells you if anything changed. Count while it says `True`: `while self.step(): days += 1`.',
        },
        {
          who: 'you',
          m: 'healthy_left',
          skill: 'list',
          note: 'How many healthy cells (`H`) are left?',
          nudge: 'Count the `H` in every row: `sum(row.count("H") for row in self.grid)`.',
        },
      ],
      md: 'Make `step()` return `True` if anything changed that day and `False` if nothing did. Add `days_until_done()`: keep stepping until a day changes nothing, and return how many days **did** change something. Add `healthy_left()`: how many healthy cells are left.',
      api: ['step() → True / False', 'days_until_done()', 'healthy_left()'],
      think: [
        {
          q: 'How do you know the outbreak is over?',
          a: [
            'When every cell is infected',
            'When a whole day changes nothing',
            'After rows × columns days',
          ],
          ok: 1,
          why: 'Some cells can never be reached (they’re behind `.`), so “every cell is infected” may never happen and your loop runs forever. “Nothing changed today” is the one signal that always comes. Simulations, build tools and networks that settle all stop this way.',
        },
        {
          q: 'Each day you scan the whole grid. With n cells and up to n days, how much work is that at worst?',
          a: ['About n', 'About n × n', 'About n × log n'],
          ok: 1,
          why: 'Up to n days × n cells. Fine for this round. If they ask for faster: only the cells that **just** got infected can infect anyone tomorrow, so keep a list of yesterday’s new cases and only look around those. That’s breadth-first search (*Rotting oranges*), and it touches each cell about once.',
        },
        {
          q: 'What should `days_until_done()` return when nobody is infected?',
          a: ['0', '1', '-1'],
          ok: 0,
          why: 'The first day changes nothing, so zero days changed something. Hidden tests live in cases like this: try an empty or do-nothing input before you say you’re done.',
        },
      ],
      hints: [
        'Keep a `changed = False` in `step()`, set it to `True` when a cell changes, and return it.',
        '`days_until_done()`: `days = 0`, then `while self.step(): days += 1`.',
        '`healthy_left()`: `sum(row.count("H") for row in self.grid)`.',
      ],
      solution: py`class Outbreak:
    def __init__(self, grid):
        self.grid = [list(row) for row in grid]

    def show(self):
        return ["".join(row) for row in self.grid]

    def step(self):
        rows, cols = len(self.grid), len(self.grid[0]) if self.grid else 0
        before = [row[:] for row in self.grid]
        changed = False
        for r in range(rows):
            for c in range(cols):
                if before[r][c] != "H":
                    continue
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and before[nr][nc] == "I":
                        self.grid[r][c] = "I"
                        changed = True
                        break
        return changed

    def days_until_done(self):
        days = 0
        while self.step():
            days += 1
        return days

    def healthy_left(self):
        return sum(row.count("H") for row in self.grid)`,
      checks: [
        [
          'step() says whether anything changed',
          py`o = Outbreak(["IH"])
assert o.step() is True, "the first day changes something"
assert o.step() is False, "after that nothing can change"`,
        ],
        [
          'days until it stops',
          py`o = Outbreak(["IHHH"])
assert o.days_until_done() == 3, "I H H H needs 3 days to fill"
assert o.show() == ["IIII"], f"{o.show()}"`,
        ],
        [
          'cells it can never reach stay healthy',
          py`o = Outbreak(["IH.H", "HH.H"])
assert o.days_until_done() == 2, "two days fill the left side"
assert o.healthy_left() == 2, "the two cells behind the wall are never reached"`,
        ],
        [
          'nothing infected: zero days',
          py`o = Outbreak(["HH", "HH"])
assert o.days_until_done() == 0
assert o.healthy_left() == 4`,
        ],
        [
          'several starting points spread at once',
          py`o = Outbreak(["IHHHHI"])
assert o.days_until_done() == 2, "two sources meet in the middle after 2 days"`,
        ],
      ],
    },
    {
      t: 'Recovery',
      skills: ['dict', 'class'],
      goal: 'Sick cells recover after a few days, and can’t catch it again.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'Keeps `recover_after`, and starts a count of days sick (`self.age`) for every cell that starts sick.',
        },
        {
          who: 'you',
          m: 'step',
          skill: 'dict',
          note: 'After spreading, every cell that was sick at the start of the day is sick one day longer. When that reaches `recover_after`, it turns `R`.',
          nudge:
            'When a cell catches it, set `self.age[(r, c)] = 0`. After spreading, loop over the cells that were `I` in `before`: add 1, and at `recover_after` make them `R`.',
        },
      ],
      md: 'Add an optional `recover_after`: `Outbreak(grid, recover_after=2)`. Each day: first the infection spreads from cells that were `I` at the start of the day. Then every cell that was `I` at the start of the day has been sick one more day, and when that reaches `recover_after` it turns `R`, recovered. Recovered cells can’t infect anyone and can’t catch it again. Cells that start as `I` have been sick 0 days. Without `recover_after`, nobody recovers. Recovering counts as a change.',
      api: ['Outbreak(grid, recover_after=None)', 'R = recovered'],
      think: [
        {
          q: 'The grid alone (H, I, R) can’t tell you what happens next any more. What’s missing?',
          a: [
            'How many days each sick cell has been sick',
            'Which cell infected which',
            'Today’s date',
          ],
          ok: 0,
          why: 'Two `I` cells look the same but recover on different days. When the picture isn’t enough to decide what happens next, keep **extra state** beside it, here a count per sick cell. Interviewers call this “in-memory state over time”.',
        },
        {
          q: 'Where would you keep those counts?',
          a: ['A dict from (row, col) to days sick', 'A second grid of numbers', 'Either works'],
          ok: 2,
          why: 'Both work. A dict holds only the sick cells, so it stays small and you only loop over the cells that matter; a second grid is simpler to index. Say the trade-off out loud: that’s what the interviewer wants to hear.',
        },
        {
          q: 'A cell catches it today and `recover_after` is 1. Does it recover today?',
          a: ['Yes', 'No: it was healthy at the start of today'],
          ok: 1,
          why: 'Only cells that were already sick at the start of the day get a day older. It’s Part 1’s rule again: decide from how things were at the start of the day.',
        },
      ],
      hints: [
        'In `__init__`, make `self.age = {}` and put every starting `I` in it with 0.',
        'When a cell catches it, set `self.age[(r, c)] = 0`. After spreading, loop over the cells that were `I` in `before`: add 1, and at `recover_after` set `R` and remove them from `age`.',
        'Only age cells when `recover_after is not None`, and set `changed = True` when one recovers.',
      ],
      solution: py`class Outbreak:
    def __init__(self, grid, recover_after=None):
        self.grid = [list(row) for row in grid]
        self.recover_after = recover_after
        self.age = {}
        for r, row in enumerate(self.grid):
            for c, cell in enumerate(row):
                if cell == "I":
                    self.age[(r, c)] = 0

    def show(self):
        return ["".join(row) for row in self.grid]

    def step(self):
        rows, cols = len(self.grid), len(self.grid[0]) if self.grid else 0
        before = [row[:] for row in self.grid]
        changed = False
        for r in range(rows):
            for c in range(cols):
                if before[r][c] != "H":
                    continue
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and before[nr][nc] == "I":
                        self.grid[r][c] = "I"
                        self.age[(r, c)] = 0
                        changed = True
                        break
        if self.recover_after is not None:
            for (r, c) in list(self.age):
                if before[r][c] != "I":
                    continue
                self.age[(r, c)] += 1
                if self.age[(r, c)] >= self.recover_after:
                    self.grid[r][c] = "R"
                    del self.age[(r, c)]
                    changed = True
        return changed

    def days_until_done(self):
        days = 0
        while self.step():
            days += 1
        return days

    def healthy_left(self):
        return sum(row.count("H") for row in self.grid)`,
      checks: [
        [
          'without recover_after nothing recovers',
          py`o = Outbreak(["IH"])
o.step(); o.step()
assert o.show() == ["II"], f"{o.show()}"`,
        ],
        [
          'an infected cell recovers after recover_after days',
          py`o = Outbreak(["IHH"], recover_after=2)
o.step()
assert o.show() == ["IIH"], f"day 1: {o.show()}"
o.step()
assert o.show() == ["RII"], f"day 2: the first cell has been sick 2 days and recovers: {o.show()}"`,
        ],
        [
          'recovered cells never catch it again',
          py`o = Outbreak(["HIH"], recover_after=1)
o.step()
assert o.show() == ["IRI"], f"day 1: {o.show()}"
o.step()
assert o.show() == ["RRR"], f"day 2: {o.show()}"
o.step()
assert o.show() == ["RRR"], f"nothing left to change: {o.show()}"`,
        ],
        [
          'it moves as a wave, and finishes',
          py`o = Outbreak(["IHHHH"], recover_after=1)
assert o.days_until_done() == 5, "4 days to reach the end, 1 more for the last cell to recover"
assert o.show() == ["RRRRR"], f"{o.show()}"`,
        ],
        [
          'a recovered cell can’t infect',
          py`o = Outbreak(["IH"], recover_after=1)
o.step()
assert o.show() == ["RI"]
o2 = Outbreak(["R", "H"], recover_after=1)
o2.step()
assert o2.show() == ["R", "H"], f"R isn't sick: {o2.show()}"`,
        ],
      ],
    },
    {
      t: 'Vaccinated cells',
      skills: ['condition', 'loop'],
      goal: 'Vaccinated cells (`V`) only catch it from two sick neighbours at once.',
      turns: [
        {
          who: 'you',
          m: 'step',
          skill: 'condition',
          note: 'Count the sick neighbours instead of stopping at the first. `H` needs 1, `V` needs 2.',
          nudge:
            "Look at both `H` and `V` cells. Count: `sick += 1` for each sick neighbour, then infect when `sick >= (2 if it's V else 1)`.",
        },
        {
          who: 'bento',
          m: 'healthy_left',
          note: 'Counts `V` cells too, since they’re still healthy.',
        },
      ],
      md: 'A new kind of cell: `V`, vaccinated. It only catches the infection if **at least two** of its neighbours were infected at the start of the day. Once infected it’s an ordinary `I`. `healthy_left()` counts `V` cells too.',
      api: ['V = vaccinated (needs 2 sick neighbours)'],
      think: [
        {
          q: 'Part 1 asked “is any neighbour sick?”. What does this part need instead?',
          a: ['How many neighbours are sick', 'Which neighbour is sick'],
          ok: 0,
          why: 'Count the sick neighbours, then compare with a threshold: 1 for `H`, 2 for `V`. When each part adds a new kind of cell, a count and a small table of rules beats a growing pile of `if`s, and a fifth kind of cell is one more row in the table.',
        },
        {
          q: 'Your Part 1 loop stopped at the first sick neighbour (`break`). Is that still right?',
          a: ['Yes', 'No: you have to count all four now'],
          ok: 1,
          why: 'A shortcut that was right before is wrong now. That’s why these rounds come in parts: each one tests whether your earlier code can stretch. Whenever a rule changes, re-read your loops for shortcuts.',
        },
        {
          q: 'With recovery on, can a `V` cell stay well even though cells around it get sick, one after another?',
          a: [
            'No, it’ll catch it eventually',
            'Yes, if its neighbours are never sick on the same day',
          ],
          ok: 1,
          why: 'Two sick neighbours have to overlap in time. A thin wave that recovers fast just passes by. The last test checks exactly that, so trace a small case by hand before you trust your code.',
        },
      ],
      hints: [
        'Look at both `H` and `V` cells, and count sick neighbours instead of stopping at the first.',
        'Infect when `sick >= (2 if before[r][c] == "V" else 1)`.',
        '`healthy_left()`: count `H` and `V`.',
      ],
      solution: py`class Outbreak:
    def __init__(self, grid, recover_after=None):
        self.grid = [list(row) for row in grid]
        self.recover_after = recover_after
        self.age = {}
        for r, row in enumerate(self.grid):
            for c, cell in enumerate(row):
                if cell == "I":
                    self.age[(r, c)] = 0

    def show(self):
        return ["".join(row) for row in self.grid]

    def step(self):
        rows, cols = len(self.grid), len(self.grid[0]) if self.grid else 0
        before = [row[:] for row in self.grid]
        changed = False
        for r in range(rows):
            for c in range(cols):
                if before[r][c] not in ("H", "V"):
                    continue
                sick = 0
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and before[nr][nc] == "I":
                        sick += 1
                if sick >= (2 if before[r][c] == "V" else 1):
                    self.grid[r][c] = "I"
                    self.age[(r, c)] = 0
                    changed = True
        if self.recover_after is not None:
            for (r, c) in list(self.age):
                if before[r][c] != "I":
                    continue
                self.age[(r, c)] += 1
                if self.age[(r, c)] >= self.recover_after:
                    self.grid[r][c] = "R"
                    del self.age[(r, c)]
                    changed = True
        return changed

    def days_until_done(self):
        days = 0
        while self.step():
            days += 1
        return days

    def healthy_left(self):
        return sum(row.count("H") + row.count("V") for row in self.grid)`,
      checks: [
        [
          'a vaccinated cell with one sick neighbour stays well',
          py`o = Outbreak(["IV"])
o.step()
assert o.show() == ["IV"], f"one sick neighbour isn't enough: {o.show()}"`,
        ],
        [
          'two sick neighbours on the same day infect it',
          py`o = Outbreak(["IVI"])
o.step()
assert o.show() == ["III"], f"{o.show()}"`,
        ],
        [
          'the two can come from any sides',
          py`o = Outbreak(["I.", "VI"])
o.step()
assert o.show() == ["I.", "II"], f"above and right: {o.show()}"`,
        ],
        [
          'vaccinated cells left over count as healthy',
          py`o = Outbreak(["IHV"])
assert o.days_until_done() == 1
assert o.healthy_left() == 1, "the V never caught it"`,
        ],
        [
          'everything together: the wave passes the vaccinated cell',
          py`o = Outbreak(["IHVH", "HHHH"], recover_after=2)
days = o.days_until_done()
assert o.show() == ["RRVR", "RRRR"], f"the sick cells next to V are never sick on the same day, so V stays well: {o.show()}"
assert days == 7, f"expected 7 days, got {days}"
assert o.healthy_left() == 1`,
        ],
      ],
    },
  ],
};
