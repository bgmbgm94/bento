// Interview rounds: the multi-part coding format (one prompt, several parts, each adding a requirement to the code
// you already wrote, with given unit tests and a clock). Each part teaches the thinking, not an answer: "Think it
// through" asks the questions that lead to the approach, from the basics. Solutions are written to be read after
// trying. scripts/check-rounds.mjs runs everything in real Python: every part's solution passes its own and all
// earlier tests, and the previous part's solution fails at least one new test (each part asks for something new).
// Generated content: the round texts and code are kept together here; edit them here.
import { puzzleById } from './puzzles.js';
import { ideaById } from './ideas.js';

const py = String.raw;

export const LOOPS = {
  warmup: { name: 'Warm-up', tag: 'Start here', note: 'For anyone new to Python or rusty' },
  openai: { name: 'OpenAI', note: 'Software engineer loop, as candidates reported it in Dec 2026' },
};

export const ROUNDS = [
  {
    id: 'warmup',
    title: 'Python, again',
    loop: 'warmup',
    where:
      'A warm-up for anyone new to Python or coming back to it after a while. Same format as the interview rounds (one class, four parts, real tests), without the pressure. Everything here comes back in the rounds after it.',
    mins: 30,
    hook: 'A little café. Lists, dictionaries, a line of customers, and your first test.',
    basics: [
      {
        t: 'A class is a blueprint',
        md: '`Cafe()` makes one café. `self` is *this* café, so `self.orders` is its own list of orders.',
      },
      {
        t: 'A list keeps things in order',
        md: '`items.append(x)` adds to the end, `items[0]` is the first, `len(items)` is how many.',
      },
      {
        t: 'A dictionary looks things up by name',
        md: '`prices["tea"]` gives tea’s price. `counts.get(x, 0)` gives 0 when `x` isn’t there yet.',
      },
      {
        t: 'A test is code that checks code',
        md: 'Set something up, do one thing, then `assert` what should be true. If it isn’t, the test fails and says so.',
        puzzle: 'fizzbuzz',
      },
    ],
    start: py`class Cafe:                                   #> a small café that takes orders
    def __init__(self):                      #> runs once, when you make a café: Cafe()
        pass  # your code here               #> your code goes here

    def order(self, drink):                  #> someone orders a drink
        pass  # your code here               #> your code goes here

    def how_many(self, drink):               #> how many times was this drink ordered?
        pass  # your code here               #> your code goes here`,
    parts: [
      {
        t: 'A list and a loop',
        skills: ['class', 'list', 'loop'],
        goal: 'Keep every order in a list, and count how many times a drink was ordered.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'Gives each café its own empty list, `self.orders`. `self` means *this* café.',
          },
          {
            who: 'you',
            m: 'order',
            skill: 'list',
            note: 'Put the drink at the end of `self.orders`. One line.',
            nudge: 'Lists have `append`: `self.orders.append(drink)`.',
          },
          {
            who: 'you',
            m: 'how_many',
            skill: 'loop',
            note: 'Go through `self.orders` and count the ones that match `drink`. Give back the count.',
            nudge:
              'Start at zero, then loop: `count = 0`, `for d in self.orders:`, and `if d == drink: count += 1`. Last line: `return count`.',
          },
        ],
        md: 'Write `Cafe()` with `order(drink)`, which remembers each order in a list called `orders` (oldest first), and `how_many(drink)`, which says how many times that drink was ordered.',
        api: ['Cafe()', 'order(drink)', 'how_many(drink)', 'orders'],
        think: [
          {
            q: 'Where should the list of orders live?',
            a: [
              'In `__init__`, as `self.orders = []`',
              'At the top of the file, outside the class',
            ],
            ok: 0,
            why: 'Inside `__init__`, every café gets its **own** list. A list outside the class is shared: two cafés would see each other’s orders.',
          },
          {
            q: 'Nobody ordered cocoa. What should `how_many("cocoa")` give back?',
            a: ['Nothing (None)', '0', 'An error'],
            ok: 1,
            why: 'Zero is an answer: none were ordered. A function that sometimes gives back nothing makes every caller check for it. Starting your count at `0` gets this right for free.',
          },
        ],
        hints: [
          '`__init__` sets things up: `self.orders = []`.',
          '`order` is one line: `self.orders.append(drink)`.',
          '`how_many`: `count = 0`, loop over `self.orders`, add 1 for each match, `return count`. (Python also has `self.orders.count(drink)`.)',
        ],
        solution: py`class Cafe:
    def __init__(self):
        self.orders = []

    def order(self, drink):
        self.orders.append(drink)

    def how_many(self, drink):
        count = 0
        for d in self.orders:
            if d == drink:
                count += 1
        return count`,
        checks: [
          [
            'an order goes on the list',
            py`cafe = Cafe()
cafe.order("tea")
assert cafe.orders == ["tea"], f"after ordering tea, orders should be ['tea'], not {cafe.orders}"`,
          ],
          [
            'orders stay in the order they came',
            py`cafe = Cafe()
cafe.order("tea")
cafe.order("coffee")
assert cafe.orders == ["tea", "coffee"], f"oldest first: {cafe.orders}"`,
          ],
          [
            'count one drink',
            py`cafe = Cafe()
for d in ["tea", "coffee", "tea"]:
    cafe.order(d)
assert cafe.how_many("tea") == 2, f"tea was ordered twice, got {cafe.how_many('tea')}"`,
          ],
          [
            'a drink nobody ordered',
            py`cafe = Cafe()
cafe.order("tea")
assert cafe.how_many("cocoa") == 0, f"nobody ordered cocoa, so 0, not {cafe.how_many('cocoa')}"`,
          ],
          [
            'two cafés don’t share orders',
            py`a, b = Cafe(), Cafe()
a.order("tea")
assert b.orders == [], f"the second café got the first one's order: {b.orders}"`,
          ],
        ],
      },
      {
        t: 'A dictionary of prices',
        skills: ['dict', 'loop'],
        goal: 'Give the café a menu with prices, then add up the bill.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'Now a café can be given its prices, as a dictionary like `{"tea": 2, "coffee": 3}`. Without one, the menu is empty.',
          },
          {
            who: 'you',
            m: 'bill',
            skill: 'dict',
            note: 'Add up the price of every order so far. `self.prices[drink]` is one drink’s price.',
            nudge:
              'Same shape as `how_many`: `total = 0`, loop over `self.orders`, and add `self.prices[d]` each time. `return total`.',
          },
          {
            who: 'bento',
            m: 'favourite',
            note: 'Counts every drink in a dictionary in one pass, then picks the biggest count. The *counting things* pattern: it comes back in half the interview puzzles.',
          },
        ],
        md: 'Let `Cafe(prices)` take a dictionary of prices (`Cafe()` still works, with no prices). Add `bill()`: the total of every order so far. Add `favourite()`: the drink ordered most, or `None` before any orders.',
        api: ['Cafe(prices)', 'bill()', 'favourite()'],
        think: [
          {
            q: 'You need tea’s price. With a list of (drink, price) pairs you’d search for it. With a dictionary?',
            a: ['Also search, just faster', 'Ask for it by name: `prices["tea"]`'],
            ok: 1,
            why: 'A dictionary jumps straight to the key, however big it is. That’s why it’s the answer to so many interview questions: “have I seen this?”, “how many of these?”, “what’s this one’s value?”.',
          },
          {
            q: 'To find the favourite, how many times do you need to go through the orders?',
            a: ['Once per drink on the menu', 'Once, counting everything as you go'],
            ok: 1,
            why: 'One pass with a dictionary of counts: `counts[d] = counts.get(d, 0) + 1`. Counting each drink separately goes through the orders again and again, which gets slow as the café grows.',
          },
        ],
        hints: [
          '`__init__(self, prices=None)`, then `self.prices = prices or {}`, so `Cafe()` still works.',
          '`bill`: `total = 0`, `for d in self.orders: total += self.prices[d]`, `return total`.',
          '`favourite`: count into a dictionary, then `max(counts, key=counts.get)`. Return `None` if there are no orders.',
        ],
        solution: py`class Cafe:
    def __init__(self, prices=None):
        self.prices = prices or {}
        self.orders = []

    def order(self, drink):
        self.orders.append(drink)

    def how_many(self, drink):
        count = 0
        for d in self.orders:
            if d == drink:
                count += 1
        return count

    def bill(self):
        total = 0
        for d in self.orders:
            total += self.prices[d]
        return total

    def favourite(self):
        if not self.orders:
            return None
        counts = {}
        for d in self.orders:
            counts[d] = counts.get(d, 0) + 1
        return max(counts, key=counts.get)`,
        checks: [
          [
            'the bill adds up',
            py`cafe = Cafe({"tea": 2, "coffee": 3})
for d in ["tea", "coffee", "tea"]:
    cafe.order(d)
assert cafe.bill() == 7, f"2 + 3 + 2 is 7, got {cafe.bill()}"`,
          ],
          [
            'no orders, nothing to pay',
            py`cafe = Cafe({"tea": 2})
assert cafe.bill() == 0, f"nothing ordered, so 0, not {cafe.bill()}"`,
          ],
          [
            'the favourite drink',
            py`cafe = Cafe({"tea": 2, "coffee": 3})
for d in ["coffee", "tea", "tea"]:
    cafe.order(d)
assert cafe.favourite() == "tea", f"tea was ordered most, got {cafe.favourite()}"`,
          ],
          [
            'no favourite yet',
            py`cafe = Cafe({"tea": 2})
assert cafe.favourite() is None, f"before any orders, favourite() is None, not {cafe.favourite()}"`,
          ],
        ],
      },
      {
        t: 'A line of customers',
        skills: ['stack', 'list'],
        goal: 'Orders wait in line. Make them first come, first served.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'A second list, `self.waiting`: the orders not made yet, oldest at the front.',
          },
          {
            who: 'bento',
            m: 'order',
            note: 'An order now goes on the record **and** joins the back of the line.',
          },
          {
            who: 'you',
            m: 'serve',
            skill: 'stack',
            note: 'Make the drink that has waited longest: take it off the **front** of `self.waiting` and give it back. Nobody waiting? Give back `None`.',
            nudge:
              'Check the line first: `if not self.waiting: return None`. Then `return self.waiting.pop(0)`: the 0 means the front.',
          },
          {
            who: 'you',
            m: 'still_waiting',
            skill: 'list',
            note: 'How many orders are still in line?',
            nudge: 'How long is the list? `return len(self.waiting)`.',
          },
        ],
        md: 'Orders now wait in line to be made. Add `serve()`: it hands out the order that has waited longest (first come, first served), or `None` if nobody is waiting. Add `still_waiting()`: how many are in line. Serving a drink doesn’t change the bill.',
        api: ['serve()', 'still_waiting()'],
        think: [
          {
            q: 'Tea is ordered, then coffee. Who gets served first?',
            a: ['Tea', 'Coffee'],
            ok: 0,
            why: 'First in, first out: a **queue**. The opposite (last in, first out) is a **stack**, like a pile of plates. Picking the right one is half of many interview answers.',
          },
          {
            q: 'Why keep a second list instead of taking drinks out of `self.orders`?',
            a: [
              'Two lists is just tidier',
              'The bill still needs every order, even the served ones',
            ],
            ok: 1,
            why: 'Two jobs, two lists: `orders` is the record (for the bill), `waiting` is the line (for serving). Mixing them means serving a drink would make it free.',
          },
        ],
        hints: [
          '`__init__` gets a second list: `self.waiting = []`. `order` appends to both.',
          '`serve`: `if not self.waiting: return None`, then `return self.waiting.pop(0)`.',
          '`pop(0)` shifts everyone else forward, fine for a café. For a really long line, Python’s `collections.deque` has `popleft()`, which doesn’t: the Work Queue round uses it.',
        ],
        solution: py`class Cafe:
    def __init__(self, prices=None):
        self.prices = prices or {}
        self.orders = []
        self.waiting = []

    def order(self, drink):
        self.orders.append(drink)
        self.waiting.append(drink)

    def how_many(self, drink):
        count = 0
        for d in self.orders:
            if d == drink:
                count += 1
        return count

    def bill(self):
        total = 0
        for d in self.orders:
            total += self.prices[d]
        return total

    def favourite(self):
        if not self.orders:
            return None
        counts = {}
        for d in self.orders:
            counts[d] = counts.get(d, 0) + 1
        return max(counts, key=counts.get)

    def serve(self):
        if not self.waiting:
            return None
        return self.waiting.pop(0)

    def still_waiting(self):
        return len(self.waiting)`,
        checks: [
          [
            'first come, first served',
            py`cafe = Cafe()
cafe.order("tea")
cafe.order("coffee")
first = cafe.serve()
assert first == "tea", f"tea was ordered first, but {first!r} came out"
assert cafe.serve() == "coffee"`,
          ],
          [
            'an empty line serves nothing',
            py`cafe = Cafe()
assert cafe.serve() is None, "nobody is waiting, so serve() gives back None"`,
          ],
          [
            'the line gets shorter',
            py`cafe = Cafe()
for d in ["tea", "coffee", "juice"]:
    cafe.order(d)
cafe.serve()
assert cafe.still_waiting() == 2, f"3 ordered, 1 served: 2 waiting, not {cafe.still_waiting()}"`,
          ],
          [
            'serving doesn’t make it free',
            py`cafe = Cafe({"tea": 2})
cafe.order("tea")
cafe.serve()
assert cafe.bill() == 2, f"a served tea is still paid for: the bill should be 2, not {cafe.bill()}"`,
          ],
        ],
      },
      {
        t: 'Prove it with a test',
        skills: ['testing'],
        goal: 'Write a test that would catch a café serving in the wrong order.',
        turns: [
          {
            who: 'bento',
            m: 'test_bill_adds_up',
            note: 'An example test, outside the class: make a café, do one thing, then `assert` what must be true. If the bill were wrong, this line would fail.',
          },
          {
            who: 'you',
            m: 'test_first_come_first_served',
            skill: 'testing',
            note: 'Your own test: order two drinks, then `assert` that `serve()` gives back the first one. Bento will try it on a café that serves the newest first, and your test has to catch it.',
            nudge:
              'Copy the shape of the test above: `cafe = Cafe()`, order `"tea"` then `"coffee"`, then `assert cafe.serve() == "tea"`.',
          },
        ],
        md: 'Write `test_first_come_first_served()`: a function outside the class that orders two drinks and uses `assert` to check they come out oldest first. It must pass on your café, and fail on a café that gets the order wrong.',
        api: ['test_first_come_first_served()'],
        think: [
          {
            q: 'Your test orders just one tea and checks `serve()` gives tea. Would it catch a café that serves the newest order first?',
            a: ['Yes', 'No: with one order, newest and oldest are the same tea'],
            ok: 1,
            why: 'A test only catches what it can tell apart. With one order, the right café and the wrong one do the same thing. Two different drinks are the smallest case that shows the difference.',
          },
          {
            q: 'What makes a test worth having?',
            a: ['It passes', 'It would fail if the code were wrong'],
            ok: 1,
            why: 'A test that passes on broken code proves nothing. Good engineers break the code on purpose for a moment to see their test go red. That’s exactly what Bento does with yours.',
          },
        ],
        hints: [
          'A test is a normal function whose name starts with `test_`. It makes its own café.',
          'Order two **different** drinks, so oldest-first and newest-first give different answers.',
          '`assert cafe.serve() == "tea"`. If it’s false, Python stops there and the test fails.',
        ],
        solution: py`class Cafe:
    def __init__(self, prices=None):
        self.prices = prices or {}
        self.orders = []
        self.waiting = []

    def order(self, drink):
        self.orders.append(drink)
        self.waiting.append(drink)

    def how_many(self, drink):
        count = 0
        for d in self.orders:
            if d == drink:
                count += 1
        return count

    def bill(self):
        total = 0
        for d in self.orders:
            total += self.prices[d]
        return total

    def favourite(self):
        if not self.orders:
            return None
        counts = {}
        for d in self.orders:
            counts[d] = counts.get(d, 0) + 1
        return max(counts, key=counts.get)

    def serve(self):
        if not self.waiting:
            return None
        return self.waiting.pop(0)

    def still_waiting(self):
        return len(self.waiting)


def test_bill_adds_up():
    cafe = Cafe({"tea": 2, "coffee": 3})
    cafe.order("tea")
    cafe.order("coffee")
    assert cafe.bill() == 5


def test_first_come_first_served():
    cafe = Cafe()
    cafe.order("tea")
    cafe.order("coffee")
    assert cafe.serve() == "tea"
    assert cafe.serve() == "coffee"`,
        checks: [
          ['Bento’s example test passes', py`test_bill_adds_up()`],
          ['your test passes on your café', py`test_first_come_first_served()`],
          [
            'your test catches a café that serves the newest first',
            py`class Backwards(Cafe):
    def __init__(self, *a, **k):
        super().__init__(*a, **k)
        self._line = []
    def order(self, drink):
        super().order(drink)
        self._line.append(drink)
    def serve(self):
        return self._line.pop() if self._line else None
Cafe = Backwards
try:
    test_first_come_first_served()
    caught = False
except Exception:
    caught = True
assert caught, "a café that serves the newest order first still passes your test. Order two different drinks and check which comes out first."`,
          ],
          [
            'your test catches a café that never serves',
            py`class Stuck(Cafe):
    def serve(self):
        return None
Cafe = Stuck
try:
    test_first_come_first_served()
    caught = False
except Exception:
    caught = True
assert caught, "a café whose serve() always gives back None still passes your test. Check what serve() gives back."`,
          ],
        ],
      },
    ],
  },
  {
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
            a: [
              'A list of moves: (1,0), (-1,0), (0,1), (0,-1)',
              'Write each direction out by hand',
            ],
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
  },
  {
    id: 'workqueue',
    title: 'Fault-Tolerant Work Queue',
    loop: 'openai',
    where:
      'Reported in OpenAI coding rounds (Dec 2026): reserve, complete, fail and a dead-letter queue, then task dependencies; one candidate had 7 given unit tests that all had to pass. This version is written fresh in the same style.',
    mins: 60,
    hook: 'Hand tasks to workers that can fail, crash or go silent, and never lose one.',
    basics: [
      {
        t: 'First in, first out',
        md: 'A queue hands out the oldest item first. `collections.deque` takes from the front in one step.',
      },
      {
        t: 'One dict of task → state',
        md: 'Every move changes a task’s state. Keep it in one place and `status()` is a single lookup.',
      },
      {
        t: 'Safe to repeat',
        md: 'Messages arrive twice or late. A system that refuses a repeat calmly stays correct.',
        idea: 'idem',
      },
      {
        t: 'Leases',
        md: 'You can’t tell a dead worker from a slow one, so a reservation runs out by itself, and whoever held it has to ask again.',
      },
      {
        t: 'Dependencies are a graph',
        md: 'Tasks that need other tasks form a graph. Failure spreads along it, like the infection.',
      },
    ],
    start: py`from collections import deque                #> a line you take from the front of, fast


class WorkQueue:                             #> hands tasks out to workers
    def __init__(self):                      #> a new, empty queue
        pass  # your code here               #> your code goes here

    def add(self, task):                     #> put a task in line
        pass  # your code here               #> your code goes here

    def reserve(self, worker):               #> give a worker the task that waited longest
        pass  # your code here               #> your code goes here

    def complete(self, task):                #> the worker finished it
        pass  # your code here               #> your code goes here

    def status(self, task):                  #> waiting, reserved or done?
        pass  # your code here               #> your code goes here`,
    parts: [
      {
        t: 'Reserve and complete',
        skills: ['class', 'dict'],
        goal: 'Hand tasks to workers, oldest first, and mark them done.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'A line of tasks (`deque`, oldest at the front) and a dict from each task to its state.',
          },
          {
            who: 'bento',
            m: 'add',
            note: 'Puts the task at the back of the line and marks it `"waiting"`.',
          },
          {
            who: 'you',
            m: 'reserve',
            skill: 'list',
            note: 'Give the worker the task that waited longest, and mark it `"reserved"`. If nothing is waiting, give back `None`.',
            nudge:
              'Look at `add()`: new tasks go to the **back** of `self.waiting`. So the oldest is at the front: `self.waiting.popleft()`.',
          },
          {
            who: 'bento',
            m: 'complete',
            note: 'Only a reserved task can be completed. Anything else gets `False`, so a repeated message can’t break the queue.',
          },
          {
            who: 'you',
            m: 'status',
            skill: 'dict',
            note: 'Say what state a task is in, or `None` for a task it’s never seen.',
            nudge:
              '`self.state` already knows. `.get(task)` gives `None` when the task isn’t there.',
          },
        ],
        md: 'Build `WorkQueue()` to hand tasks to workers. `add(task)` puts a task in line. `reserve(worker)` hands out the task that has waited longest, or `None` if there’s nothing to hand out; a reserved task isn’t handed out again. `complete(task)` marks it done and returns `True`, or returns `False` if the task isn’t reserved right now. `status(task)` returns `"waiting"`, `"reserved"` or `"done"` (`None` for a task it’s never seen).',
        api: ['add(task)', 'reserve(worker)', 'complete(task)', 'status(task)'],
        think: [
          {
            q: 'What gives you “the one that waited longest” quickly?',
            a: ['A list, taking from the front with pop(0)', 'A deque, with popleft()', 'A set'],
            ok: 1,
            why: 'First in, first out is a queue. `list.pop(0)` works but shifts every other item each time; `deque.popleft()` takes from the front in one step. A set has no order at all.',
          },
          {
            q: 'How do you know whether a task is waiting, reserved or done?',
            a: ['Search the queue each time', 'Keep a dict from task to its state'],
            ok: 1,
            why: 'One dict of task → state, updated on every move, makes `status()` and “is it reserved?” one lookup each. Most of these rounds come down to two questions: what state does each thing have, and what changes it?',
          },
          {
            q: 'Why does `complete()` return `False` instead of crashing?',
            a: [
              'It’s less code',
              'Workers send repeated or out-of-date messages, and the queue must stay correct',
            ],
            ok: 1,
            why: 'A real worker can say “done” twice (it retried) or for a task it no longer owns. Refusing calmly keeps the queue consistent. That’s the first step into failures, which the next three parts are all about.',
          },
        ],
        hints: [
          'In `__init__`: `self.waiting = deque()` and `self.state = {}`.',
          '`reserve`: if `self.waiting` is empty return `None`; otherwise `popleft()`, set its state to `"reserved"` and return it.',
          '`complete`: only if `self.state.get(task) == "reserved"`; set `"done"` and return `True`.',
        ],
        solution: py`from collections import deque


class WorkQueue:
    def __init__(self):
        self.waiting = deque()
        self.state = {}

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"

    def reserve(self, worker):
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        return task

    def complete(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.state[task] = "done"
        return True

    def status(self, task):
        return self.state.get(task)`,
        checks: [
          [
            'tasks come out oldest first',
            py`q = WorkQueue()
q.add("a"); q.add("b")
assert q.reserve("w1") == "a", "the first task added is reserved first"
assert q.reserve("w2") == "b"`,
          ],
          [
            'an empty queue gives None',
            py`q = WorkQueue()
assert q.reserve("w1") is None`,
          ],
          [
            'a reserved task isn’t handed out twice',
            py`q = WorkQueue()
q.add("a")
assert q.reserve("w1") == "a"
assert q.reserve("w2") is None, "a is already being worked on"`,
          ],
          [
            'complete marks it done',
            py`q = WorkQueue()
q.add("a")
q.reserve("w1")
assert q.complete("a") is True
assert q.status("a") == "done", f"status: {q.status('a')}"`,
          ],
          [
            'you can only complete a reserved task',
            py`q = WorkQueue()
q.add("a")
assert q.complete("a") is False, "a was never reserved"
q.reserve("w1"); q.complete("a")
assert q.complete("a") is False, "a is already done"
assert q.complete("nope") is False, "an unknown task"`,
          ],
          [
            'status follows the task',
            py`q = WorkQueue()
q.add("a")
assert q.status("a") == "waiting"
q.reserve("w1")
assert q.status("a") == "reserved"`,
          ],
        ],
      },
      {
        t: 'Failures and dead letters',
        skills: ['condition', 'dict'],
        goal: 'Failed tasks are retried, and after too many failures they’re set aside.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'Adds `max_attempts`, a failure count per task, and the dead-letter list.',
          },
          { who: 'bento', m: 'add', note: 'Also starts the task’s failure count at 0.' },
          {
            who: 'you',
            m: 'fail',
            skill: 'condition',
            note: 'Only a reserved task can fail. Count the failure. At `max_attempts` it goes to the dead letters; otherwise to the back of the line.',
            nudge:
              'Add 1 to `self.attempts[task]`. If it reached `self.max_attempts`: state `"dead"` and `self.dead_letters.append(task)`. Otherwise: `"waiting"` and `self.waiting.append(task)`.',
          },
          {
            who: 'you',
            m: 'dead',
            skill: 'list',
            note: 'The dead tasks, in the order they died.',
            nudge: 'Hand back a copy, so nobody can change yours: `list(self.dead_letters)`.',
          },
        ],
        md: 'Add `fail(task)`: the worker couldn’t finish, so the task goes to the **back** of the line to be tried again. `WorkQueue(max_attempts=3)`: once a task has failed `max_attempts` times it isn’t retried any more and goes to the **dead-letter queue**. `dead()` returns the dead tasks in the order they died, and their status is `"dead"`. `fail()` returns `False` for a task that isn’t reserved.',
        api: ['WorkQueue(max_attempts=3)', 'fail(task)', 'dead()'],
        think: [
          {
            q: 'Why not retry a failing task forever?',
            a: [
              'Retries are free',
              'One broken task would keep coming back and crowd out the rest',
            ],
            ok: 1,
            why: 'A task that crashes every time never succeeds, and every retry ties up a worker (it’s called a *poison message*). After a few tries, park it in a dead-letter queue for a person to look at. Real queues (SQS, Kafka consumers, Celery) all do this.',
          },
          {
            q: 'What do you need to remember about each task now?',
            a: ['Its state', 'Its state and how many times it failed'],
            ok: 1,
            why: 'One more piece of state per task: an attempt count. Same pattern as Part 1; the dict just grows a field.',
          },
          {
            q: 'Why the back of the line and not the front?',
            a: ['So a failing task can’t block the healthy ones', 'It makes no difference'],
            ok: 0,
            why: 'At the front, a failed task is handed out again at once, fails again, and blocks the line. At the back, everything else gets a turn first. Real systems also wait a little longer between each retry (*retry jitter*).',
          },
        ],
        hints: [
          'Keep `self.attempts = {}` (0 when added) and `self.dead_letters = []`.',
          '`fail`: add 1 to the attempts; at `max_attempts` set `"dead"` and append to `dead_letters`, otherwise set `"waiting"` and `append` it to the back of `waiting`.',
          '`dead()` returns a copy: `list(self.dead_letters)`.',
        ],
        solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3):
        self.max_attempts = max_attempts
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.dead_letters = []

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0

    def reserve(self, worker):
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        return task

    def complete(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.state[task] = "done"
        return True

    def fail(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "dead"
            self.dead_letters.append(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task):
        return self.state.get(task)`,
        checks: [
          [
            'a failed task goes to the back of the line',
            py`q = WorkQueue()
q.add("a"); q.add("b")
q.reserve("w1")
assert q.fail("a") is True
assert q.status("a") == "waiting"
assert q.reserve("w1") == "b", "b was waiting longer"
assert q.reserve("w1") == "a", "a is retried after b"`,
          ],
          [
            'after max_attempts failures it’s dead',
            py`q = WorkQueue(max_attempts=2)
q.add("a")
q.reserve("w"); q.fail("a")
q.reserve("w"); q.fail("a")
assert q.status("a") == "dead", f"status: {q.status('a')}"
assert q.dead() == ["a"]
assert q.reserve("w") is None, "dead tasks never come back"`,
          ],
          [
            'dead letters keep the order they died in',
            py`q = WorkQueue(max_attempts=1)
q.add("a"); q.add("b")
q.reserve("w"); q.reserve("w")
q.fail("b"); q.fail("a")
assert q.dead() == ["b", "a"], f"{q.dead()}"`,
          ],
          [
            'the default is 3 attempts',
            py`q = WorkQueue()
q.add("a")
for k in range(2):
    q.reserve("w"); q.fail("a")
assert q.status("a") == "waiting", "2 failures: still retried"
q.reserve("w"); q.fail("a")
assert q.status("a") == "dead", "the 3rd failure kills it"`,
          ],
          [
            'you can only fail a reserved task',
            py`q = WorkQueue()
q.add("a")
assert q.fail("a") is False
assert q.dead() == []`,
          ],
        ],
      },
      {
        t: 'Workers that die mid-job',
        skills: ['dist', 'sort'],
        goal: 'A worker that goes silent loses its task when its lease runs out.',
        turns: [
          {
            who: 'bento',
            m: '__init__',
            note: 'Adds the lease length and a deadline for each reserved task.',
          },
          {
            who: 'bento',
            m: '_failed',
            note: 'Part 2’s failure rules, moved into one helper, so a lease that runs out can use them too.',
          },
          {
            who: 'you',
            m: '_expire',
            skill: 'dist',
            note: 'Every reservation whose deadline has passed (`deadline <= now`) counts as a failure, in the order the deadlines passed.',
            nudge:
              'Find the late ones: `[t for t, d in self.deadline.items() if d <= now]`, sort them by deadline, and call `self._failed(t)` for each. Do nothing without a lease.',
          },
          {
            who: 'you',
            m: 'reserve',
            skill: 'dist',
            note: 'Expire late leases first, then hand out a task as before. With a lease, its deadline is `now + self.lease`.',
            nudge:
              'First line: `self._expire(now)`. After taking the task: `if self.lease is not None: self.deadline[task] = now + self.lease`.',
          },
          {
            who: 'bento',
            m: 'complete',
            note: 'Expires late leases first; a completed task no longer has a deadline.',
          },
          { who: 'bento', m: 'fail', note: 'Expires late leases first, then uses `_failed`.' },
          {
            who: 'you',
            m: 'status',
            skill: 'dist',
            note: 'Expire late leases first, then answer as before.',
            nudge: 'Two lines: `self._expire(now)`, then `return self.state.get(task)`.',
          },
        ],
        md: 'A worker can crash while holding a task and never call `complete()` or `fail()`. Add `WorkQueue(max_attempts=3, lease=None)` and a `now` argument (seconds, default 0) to `reserve`, `complete`, `fail` and `status`. With a lease, a reservation made at time `t` runs out at `t + lease`. Whenever the queue is called with a `now` at or past a deadline, that reservation has run out: it counts as a failed attempt (back of the line, or dead). Tasks whose leases ran out go back in the order their deadlines passed. `complete()` after your lease ran out returns `False`. Without a lease, nothing runs out.',
        api: [
          'WorkQueue(max_attempts=3, lease=None)',
          'reserve(worker, now=0)',
          'complete(task, now=0)',
          'fail(task, now=0)',
          'status(task, now=0)',
        ],
        think: [
          {
            q: 'A worker took a task and went silent. How can the queue tell whether it crashed or is just slow?',
            a: ['Ask it', 'It can’t, so each reservation gets a deadline'],
            ok: 1,
            why: 'From outside, a dead worker and a slow one look the same: silence. You can’t know, so you decide: a reservation is a **lease** that runs out by itself. Everything that hands out work or locks across machines does this. “Commands that never get acknowledged” in the system design round is the same problem.',
          },
          {
            q: 'Do you need a timer running in the background to expire leases?',
            a: ['Yes', 'No: check deadlines whenever the queue is called, using now'],
            ok: 1,
            why: 'Expire lazily: every call knows the time, so check deadlines first, then do the work. No threads, and tests control time exactly. Passing `now` in instead of reading the clock is what makes time-based code testable.',
          },
          {
            q: 'The old worker wakes up and calls `complete()` after its lease ran out and someone else took the task. What should happen?',
            a: ['Accept it, the work is done', 'Refuse it: the task belongs to the new worker now'],
            ok: 1,
            why: 'Accepting it could mean the task runs twice, or the new worker’s result is thrown away. The safe answer is “your lease ran out, it isn’t yours any more”. Real systems number each lease (a *fencing token*) for exactly this.',
          },
        ],
        hints: [
          'Keep `self.deadline = {}`: task → when its lease runs out. Set it in `reserve` when there’s a lease.',
          'Write `_expire(now)`: find tasks with `deadline <= now`, sort them by deadline, and treat each like a failure (pull the failure code from Part 2 into a helper).',
          'Call `_expire(now)` first in `reserve`, `complete`, `fail` and `status`. Remove the deadline when a task completes or fails.',
        ],
        solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3, lease=None):
        self.max_attempts = max_attempts
        self.lease = lease
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.deadline = {}
        self.dead_letters = []

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0

    def _expire(self, now):
        if self.lease is None:
            return
        late = [t for t, d in self.deadline.items() if d <= now]
        late.sort(key=lambda t: self.deadline[t])
        for task in late:
            self._failed(task)

    def _failed(self, task):
        self.deadline.pop(task, None)
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "dead"
            self.dead_letters.append(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)

    def reserve(self, worker, now=0):
        self._expire(now)
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        if self.lease is not None:
            self.deadline[task] = now + self.lease
        return task

    def complete(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self.deadline.pop(task, None)
        self.state[task] = "done"
        return True

    def fail(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self._failed(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task, now=0):
        self._expire(now)
        return self.state.get(task)`,
        checks: [
          [
            'without a lease nothing expires',
            py`q = WorkQueue()
q.add("a")
q.reserve("w", now=0)
assert q.status("a", now=10**9) == "reserved"`,
          ],
          [
            'a lease that runs out puts the task back',
            py`q = WorkQueue(lease=30)
q.add("a")
q.reserve("w1", now=0)
assert q.reserve("w2", now=29) is None, "w1 still has it at 29s"
assert q.reserve("w2", now=30) == "a", "the lease ran out at 30s: w2 gets it"`,
          ],
          [
            'a worker that comes back too late can’t complete',
            py`q = WorkQueue(lease=30)
q.add("a")
q.reserve("w1", now=0)
q.reserve("w2", now=31)
assert q.complete("a", now=40) is True, "w2 holds the current reservation"
q2 = WorkQueue(lease=30)
q2.add("b")
q2.reserve("w1", now=0)
assert q2.complete("b", now=45) is False, "w1's lease ran out at 30s"
assert q2.status("b", now=45) == "waiting"`,
          ],
          [
            'an expired lease counts as a failed attempt',
            py`q = WorkQueue(max_attempts=2, lease=10)
q.add("a")
q.reserve("w", now=0)
q.reserve("w", now=10)
assert q.status("a", now=20) == "dead", "two leases ran out: two attempts"
assert q.dead() == ["a"]`,
          ],
          [
            'tasks whose leases ran out go back in the order they ran out',
            py`q = WorkQueue(lease=10)
q.add("a"); q.add("b")
q.reserve("w1", now=5)
q.reserve("w2", now=0)
assert q.reserve("w3", now=100) == "b", "b ran out at 10s, before a at 15s"
assert q.reserve("w3", now=100) == "a"`,
          ],
        ],
      },
      {
        t: 'Dependencies',
        skills: ['graph', 'recursion'],
        goal: 'Some tasks have to wait for others, and when one dies, the ones that need it die too.',
        turns: [
          { who: 'bento', m: '__init__', note: 'Adds what each task needs (`self.needs`).' },
          {
            who: 'bento',
            m: 'add',
            note: 'Remembers what the task needs. If one of those already died, this one is dead straight away.',
          },
          {
            who: 'you',
            m: '_ready',
            skill: 'graph',
            note: 'A task is ready when every task it needs is done.',
            nudge:
              '`all(...)` is `True` when every item is: `all(self.state.get(d) == "done" for d in self.needs[task])`.',
          },
          {
            who: 'you',
            m: '_bury',
            skill: 'recursion',
            note: 'Mark the task dead and add it to the dead letters, then bury every waiting task that needs it.',
            nudge:
              'Stop if it’s already dead. Remove it from `self.waiting` if it’s there. Then loop over `self.needs.items()` and call `self._bury(other)` for each waiting task that needs this one.',
          },
          {
            who: 'bento',
            m: '_failed',
            note: 'At `max_attempts` it now calls `_bury`, so the tasks that need it die too.',
          },
          {
            who: 'you',
            m: 'reserve',
            skill: 'loop',
            note: 'Hand out the first task in line that’s ready, skipping blocked ones.',
            nudge:
              'Loop over `self.waiting` and take the first one where `self._ready(task)`. Remove it with `self.waiting.remove(task)`.',
          },
          { who: 'bento', m: 'status', note: 'A waiting task that isn’t ready says `"blocked"`.' },
        ],
        md: '`add(task, after=[...])`: the task can’t be reserved until every task in `after` is done, and while it waits for them its status is `"blocked"`. `reserve()` hands out the longest-waiting task that’s **ready**, skipping blocked ones. If a task dies, every task that needs it (directly or through others) dies too, in that order; a task added after something it needs has died is dead straight away. Leases still work.',
        api: ['add(task, after=[...])', 'status → "blocked"'],
        think: [
          {
            q: 'A blocked task is at the front of the line. What should `reserve()` do?',
            a: ['Wait until it’s ready', 'Skip it and hand out the next ready task'],
            ok: 1,
            why: 'Waiting would stall every worker behind one task. Skip the blocked ones; everything that’s ready keeps its place in line.',
          },
          {
            q: 'Task a dies. b needs a, and c needs b. What happens to c?',
            a: ['Nothing, it only needs b', 'It dies too, because b can never finish'],
            ok: 1,
            why: 'Dependencies form a graph, and death spreads along it, like the infection in the other round. Walk from the dead task to everything that needs it, directly or not: a depth-first walk. Build systems and course prerequisites are the same graph read the other way (*topological order*).',
          },
          {
            q: 'How do you know a task is ready?',
            a: ['Every task in after is done', 'It’s at the front of the line'],
            ok: 0,
            why: 'Ready means all its needs are done. Checking that on every `reserve` is simple and fine at this size. If they ask you to scale it, keep a count of unmet needs per task and lower it as each one finishes (*Kahn’s algorithm*).',
          },
        ],
        hints: [
          'Keep `self.needs = {}`: task → list of tasks it needs. A task is ready when `all(self.state.get(d) == "done" for d in self.needs[task])`.',
          '`reserve`: loop over `self.waiting` and take the first ready task (`self.waiting.remove(task)`).',
          'Write `_bury(task)`: mark it dead, add it to `dead_letters`, then `_bury` every waiting task whose needs include it. Call it where Part 2 marked a task dead, and in `add` when a need is already dead.',
        ],
        solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3, lease=None):
        self.max_attempts = max_attempts
        self.lease = lease
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.deadline = {}
        self.needs = {}
        self.dead_letters = []

    def add(self, task, after=()):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0
        self.needs[task] = list(after)
        if any(self.state.get(d) == "dead" for d in after):
            self._bury(task)

    def _ready(self, task):
        return all(self.state.get(d) == "done" for d in self.needs[task])

    def _expire(self, now):
        if self.lease is None:
            return
        late = [t for t, d in self.deadline.items() if d <= now]
        late.sort(key=lambda t: self.deadline[t])
        for task in late:
            self._failed(task)

    def _bury(self, task):
        if self.state.get(task) == "dead":
            return
        if task in self.waiting:
            self.waiting.remove(task)
        self.state[task] = "dead"
        self.dead_letters.append(task)
        for other, needs in self.needs.items():
            if task in needs and self.state.get(other) == "waiting":
                self._bury(other)

    def _failed(self, task):
        self.deadline.pop(task, None)
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "reserved"
            self._bury(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)

    def reserve(self, worker, now=0):
        self._expire(now)
        for task in self.waiting:
            if self._ready(task):
                self.waiting.remove(task)
                self.state[task] = "reserved"
                if self.lease is not None:
                    self.deadline[task] = now + self.lease
                return task
        return None

    def complete(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self.deadline.pop(task, None)
        self.state[task] = "done"
        return True

    def fail(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self._failed(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task, now=0):
        self._expire(now)
        s = self.state.get(task)
        if s == "waiting" and not self._ready(task):
            return "blocked"
        return s`,
        checks: [
          [
            'a task waits for the tasks it needs',
            py`q = WorkQueue()
q.add("build"); q.add("deploy", after=["build"])
assert q.status("deploy") == "blocked"
assert q.reserve("w") == "build"
assert q.reserve("w") is None, "deploy needs build to be done first"
q.complete("build")
assert q.reserve("w") == "deploy"`,
          ],
          [
            'a ready task can jump ahead of a blocked one',
            py`q = WorkQueue()
q.add("a"); q.add("b", after=["a"]); q.add("c")
assert q.reserve("w") == "a"
assert q.reserve("w") == "c", "b is blocked, so c goes first"`,
          ],
          [
            'it needs all of them',
            py`q = WorkQueue()
q.add("x"); q.add("y"); q.add("z", after=["x", "y"])
q.reserve("w"); q.complete("x")
assert q.status("z") == "blocked", "y isn't done yet"
q.reserve("w"); q.complete("y")
assert q.status("z") == "waiting"`,
          ],
          [
            'when a task dies, the tasks that need it die too',
            py`q = WorkQueue(max_attempts=1)
q.add("a"); q.add("b", after=["a"]); q.add("c", after=["b"]); q.add("d")
q.reserve("w"); q.fail("a")
assert q.dead() == ["a", "b", "c"], f"{q.dead()}"
assert q.reserve("w") == "d"`,
          ],
          [
            'adding a task that needs a dead one: dead straight away',
            py`q = WorkQueue(max_attempts=1)
q.add("a"); q.reserve("w"); q.fail("a")
q.add("b", after=["a"])
assert q.status("b") == "dead"
assert q.dead() == ["a", "b"]`,
          ],
          [
            'leases still work with dependencies',
            py`q = WorkQueue(lease=10)
q.add("a"); q.add("b", after=["a"])
q.reserve("w1", now=0)
assert q.reserve("w2", now=10) == "a", "a's lease ran out, so a is handed out again"
q.complete("a", now=12)
assert q.reserve("w2", now=12) == "b"`,
          ],
        ],
      },
    ],
  },
];

export const roundById = (id) => ROUNDS.find((r) => r.id === id) || null;

// every test up to and including part k (a later part must not break an earlier one)
export const checksUpTo = (round, k) =>
  round.parts
    .slice(0, k + 1)
    .flatMap((p, i) => p.checks.map(([name, code]) => ({ part: i, name, code })));

// code split into [line, plain words] pairs: "code  #> words"
export const linesOf = (src) =>
  String(src || '')
    .replace(/^\s*\n/, '')
    .replace(/\s+$/, '')
    .split('\n')
    .map((l) => {
      const i = l.indexOf('#>');
      return i < 0
        ? [l.replace(/\s+$/, ''), '']
        : [l.slice(0, i).replace(/\s+$/, ''), l.slice(i + 2).trim()];
    });

// "Start at part k from a blank file": the class and its public methods as they are by part k, with nothing inside
// (private helpers like _expire are left out: how to split the work up is part of the answer)
export function blankAt(round, k) {
  const out = [];
  String(round.parts[k].solution)
    .split('\n')
    .forEach((l) => {
      if (/^\s*(from|import)\s/.test(l)) return out.push(l);
      const m = /^(\s*)(def|class)\s+(\w+)/.exec(l);
      if (!m) return;
      if (m[2] === 'def' && m[3].startsWith('_') && m[3] !== '__init__') return;
      if (out.length && !/^\s*class\s/.test(out[out.length - 1])) out.push('');
      out.push(l);
      if (m[2] === 'def') out.push(`${m[1]}    pass  # your code here`);
    });
  return out.join('\n');
}

export function roundLesson(round) {
  const parts = linesOf(round.start);
  return {
    id: `rd-${round.id}`,
    q: round.title,
    mode: 'challenge',
    lang: 'python',
    level: 'student',
    status: 'done',
    error: null,
    builtin: true,
    title: round.title,
    kicker: round.loop === 'warmup' ? 'warm-up' : 'interview round',
    concepts: [],
    story: [{ t: 'p', md: round.hook }],
    code: parts.map((x) => x[0]).join('\n'),
    file: `${round.id}.py`,
    pseudo: parts.map((x) => x[1]),
    notes: [],
    growth: null,
    tests: null,
    hints: [],
    steps: [],
    twin: null,
    work: null,
    context: null,
    round: round.id,
    createdAt: Date.now(),
  };
}

// ─────────────────────────────────────────────── code, one method at a time (Watch and Together)
// A round's code is one class whose methods are indented four spaces (and, sometimes, test functions after it). These find a method, put one in (replacing it, or
// in the order the solution has them), and build the code that checks only your method: Bento's working version of
// the part with your method dropped in, so the other pieces don't have to be finished yet.

/** @returns {{ name: string, from: number, to: number }[]} line indexes, to is exclusive */
export function methodsOf(code) {
  const lines = String(code || '').split('\n');
  const out = [];
  lines.forEach((l, i) => {
    const m = /^(?: {4})?def (\w+)\s*\(/.exec(l);
    if (m) out.push({ name: m[1], from: i, to: lines.length });
    else if (out.length && out[out.length - 1].to === lines.length && /^\S/.test(l))
      out[out.length - 1].to = i;
  });
  out.forEach((m, i) => {
    if (out[i + 1] && out[i + 1].from < m.to) m.to = out[i + 1].from;
    while (m.to > m.from + 1 && !lines[m.to - 1].trim()) m.to--;
  });
  return out;
}

export function methodOf(code, name) {
  const m = methodsOf(code).find((x) => x.name === name);
  return m ? String(code).split('\n').slice(m.from, m.to).join('\n') : null;
}

// the lines a method covers, counted from 1 (for marking them in the editor)
export function methodLines(code, name) {
  const m = methodsOf(code).find((x) => x.name === name);
  return m ? [m.from + 1, m.to] : null;
}

/** @param {string[]} order the method names in the order the solution has them */
export function putMethod(code, name, src, order = []) {
  const lines = String(code || '').split('\n');
  const body = String(src).replace(/\s+$/, '').split('\n');
  const have = methodsOf(code);
  const it = have.find((x) => x.name === name);
  if (it) return [...lines.slice(0, it.from), ...body, ...lines.slice(it.to)].join('\n');
  const before = order.slice(0, Math.max(0, order.indexOf(name))).reverse();
  const after = before.map((n) => have.find((x) => x.name === n)).find(Boolean);
  let at;
  if (after) at = after.to;
  else {
    const cls = lines.findIndex((l) => /^class\s/.test(l));
    at = cls < 0 ? lines.length : cls + 1;
  }
  const pad = (i) =>
    lines[i - 1] !== undefined && lines[i - 1].trim() && !/^class\s/.test(lines[i - 1]) ? [''] : [];
  const tail = lines[at] !== undefined && lines[at].trim() ? [''] : [];
  return [...lines.slice(0, at), ...pad(at), ...body, ...tail, ...lines.slice(at)].join('\n');
}

// your turn on a method that isn't there yet: its first line, and room to write it
export const stubOf = (src) => {
  const first = String(src).split('\n')[0];
  return `${first}\n${/^\s*/.exec(first)[0]}    pass  # your turn`;
};

// where a part starts in Watch and Together: Bento's version of the part before, so every piece fits
export const startOf = (round, k) =>
  k === 0
    ? linesOf(round.start)
        .map((x) => x[0])
        .join('\n')
    : round.parts[k - 1].solution;

export const orderOf = (round, k) => methodsOf(round.parts[k].solution).map((m) => m.name);

// Bento's working Part k with only your method in it; null if your method isn't in the code
export function yourPieceIn(round, k, code, name) {
  const mine = methodOf(code, name);
  return mine == null ? null : putMethod(round.parts[k].solution, name, mine, orderOf(round, k));
}

// "What this rests on", as short lines, naming the puzzle or idea to practise each one with
export const basicsOf = (round) =>
  round.basics.map((b) => {
    const also = b.puzzle
      ? ` Practise it: the *${puzzleById(b.puzzle)?.title}* puzzle.`
      : b.idea
        ? ` Read it: *${ideaById[b.idea]?.title}*, in Ideas.`
        : '';
    return `**${b.t}.** ${b.md}${also}`;
  });
