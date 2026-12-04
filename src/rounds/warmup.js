// The “Python, again” round (see src/rounds.js for the format; scripts/check-rounds.mjs runs it in real Python).
const py = String.raw;

export default {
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
          a: ['In `__init__`, as `self.orders = []`', 'At the top of the file, outside the class'],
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
          a: ['Two lists is just tidier', 'The bill still needs every order, even the served ones'],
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
};
