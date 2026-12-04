// Puzzles at the “dp” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'stairs',
    st: 'dp',
    tier: 'warm',
    title: 'Climbing stairs',
    lc: [70, 'climbing-stairs'],
    hook: '1 or 2 steps at a time: how many ways up?',
    md: 'You can climb 1 or 2 steps at a time. How many different ways are there to climb `n` steps?',
    fun: 'The obvious way is beautiful and correct, and it doubles its work with every extra step. Press **Check** to see how long 100 steps would take.',
    fn: 'ways',
    startWorks: true,
    start: py`
def ways(n):                                #> take the number of steps
    if n <= 1:                              #> zero or one step left…
        return 1                            #> …only one way to do it
    return ways(n - 1) + ways(n - 2)        #> the last move was 1 step, or 2 steps`,
    fast: py`
def ways(n):                                #> take the number of steps
    a, b = 1, 1                             #> ways to climb 0 steps, and 1 step
    for _ in range(n - 1):                  #> work upwards one step at a time
        a, b = b, a + b                     #> the next answer is the sum of the last two
    return b                                #> ways to climb n steps`,
    demo: py`
for n in range(1, 8):                       #> stairs of 1 to 7 steps
    print(n, "steps:", ways(n), "ways")     #> 1, 2, 3, 5, 8, 13, 21… look familiar?`,
    tests: [
      [[2], 2],
      [[3], 3],
      [[5], 8],
      [[10], 89],
    ],
    gremlins: [
      ['one step', [1], 1],
      ['zero steps', [0], 1],
      ['25 steps', [25], 121393],
    ],
    setup: py`
def make_input(n):
    return n`,
    call: 'ways(make_input(n))',
    ns: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40],
    rungs: [
      [10, '🏠', 'a house'],
      [30, '🏢', 'an office block'],
      [45, '🧩', 'LeetCode’s biggest'],
      [100, '🗽', 'a tall tower'],
    ],
    target: 'O(n)',
    big: 45,
    hints: [
      'Draw the calls for `ways(5)`. How many times does it work out `ways(2)` from scratch?',
      'Write each answer down the first time you work it out. Every answer only needs the two below it.',
      'Count upwards with two variables: `a, b = 1, 1`, then repeat `a, b = b, a + b`.',
    ],
    scale: {
      text: 'Writing answers down to reuse them is how GitHub can show you a diff between two huge files: a table of small answers (“how similar are these two beginnings?”) built up one cell at a time.',
      idea: 'diff',
      real: {
        label: 'Python’s difflib',
        url: 'https://github.com/python/cpython/blob/main/Lib/difflib.py',
      },
    },
  },
  {
    id: 'robber',
    st: 'dp',
    tier: 'classic',
    title: 'Never two in a row',
    lc: [198, 'house-robber'],
    hook: 'Biggest total, never taking two neighbours.',
    md: 'A cat burglar walks down a row of houses with money in them, but alarms go off if two **neighbouring** houses are robbed. What’s the most money they can take?',
    fn: 'best_take',
    startWorks: true,
    start: py`
def best_take(houses):                      #> take the money in each house
    def best_from(i):                       #> the best total from house i to the end
        if i >= len(houses):                #> past the last house
            return 0                        #> nothing more to take
        take = houses[i] + best_from(i + 2) #> take this one, skip its neighbour
        skip = best_from(i + 1)             #> or skip this one
        return max(take, skip)              #> whichever gives more
    return best_from(0)                     #> start at the first house`,
    fast: py`
def best_take(houses):                      #> take the money in each house
    take, skip = 0, 0                       #> best total if we took the last house, or didn't
    for money in houses:                    #> walk down the street once
        take, skip = skip + money, max(take, skip)  #> take this one (so we skipped the last), or skip it
    return max(take, skip)                  #> the better ending`,
    demo: py`
street = [2, 7, 9, 3, 1]                    #> money in each house
show(street, "street")                      #> draw it
print(best_take(street))                    #> 2 + 9 + 1 = 12`,
    tests: [
      [[[1, 2, 3, 1]], 4],
      [[[2, 7, 9, 3, 1]], 12],
      [[[5]], 5],
      [[[2, 1, 1, 2]], 4],
    ],
    gremlins: [
      ['an empty street', [[]], 0],
      ['empty houses', [[0, 0, 0]], 0],
      ['rich ends', [[10, 1, 1, 10]], 20],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(1, 100) for _ in range(n)]`,
    call: 'best_take(make_input(n))',
    ns: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36],
    rungs: [
      [10, '🏘', 'a street'],
      [50, '🏙', 'a long road'],
      [100, '🧩', 'LeetCode’s biggest'],
      [1000, '🌆', 'a whole town'],
    ],
    target: 'O(n)',
    big: 100,
    hints: [
      '`best_from(5)` gets worked out again and again, by different paths. Count how often for 10 houses.',
      'Walk down the street once, keeping two numbers: the best total if you took the previous house, and if you didn’t.',
      'For each house: `take, skip = skip + money, max(take, skip)`. The answer is `max(take, skip)`.',
    ],
    scale: {
      text: 'Rules like “never two in a row” show up in scheduling: ad slots, shift rosters, which frames to keep in a video. They’re solved with the same running table, one step at a time.',
    },
  },
  {
    id: 'coins',
    st: 'dp',
    tier: 'boss',
    title: 'Fewest coins',
    lc: [322, 'coin-change'],
    hook: 'Make an amount with the fewest coins.',
    md: 'You have unlimited coins of the sizes in `coins`. Return the fewest coins that add up to exactly `amount`, or `-1` if it can’t be done.',
    fun: 'With real coins (1, 2, 5, 10…) “always take the biggest coin” happens to work. With coins of 1, 3 and 4, making 6 that way gives 4 + 1 + 1, but 3 + 3 is better. Only the table finds the true minimum.',
    fn: 'fewest_coins',
    startWorks: true,
    start: py`
def fewest_coins(coins, amount):            #> take the coin sizes and an amount
    if amount == 0:                         #> nothing left to pay
        return 0                            #> zero coins needed
    best = -1                               #> no way found yet
    for c in coins:                         #> try each coin as the first one
        if c <= amount:                     #> does it fit?
            rest = fewest_coins(coins, amount - c)  #> the best way to pay what's left
            if rest != -1 and (best == -1 or rest + 1 < best):  #> a new best?
                best = rest + 1             #> this coin plus the rest
    return best                             #> fewest coins (or -1)`,
    fast: py`
def fewest_coins(coins, amount):            #> take the coin sizes and an amount
    best = [0] + [float("inf")] * amount    #> best[a] = fewest coins for amount a (0 needs none)
    for a in range(1, amount + 1):          #> fill in amounts 1, 2, 3… in order
        for c in coins:                     #> try each coin as the last one
            if c <= a:                      #> does it fit?
                best[a] = min(best[a], best[a - c] + 1)  #> one coin plus the best for what's left
    return best[amount] if best[amount] != float("inf") else -1  #> the answer, or -1`,
    demo: py`
print(fewest_coins([1, 2, 5], 11))          #> 5 + 5 + 1: 3 coins
print(fewest_coins([1, 3, 4], 6))           #> 3 + 3: 2 coins`,
    tests: [
      [[[1, 2, 5], 11], 3],
      [[[2], 3], -1],
      [[[1], 0], 0],
      [[[1, 3, 4], 6], 2],
    ],
    gremlins: [
      ['the amount is too small', [[2, 5], 1], -1],
      ['only big coins', [[5, 10], 20], 2],
      ['ones and twos', [[1, 2], 7], 4],
    ],
    setup: py`
def make_input(n):
    return [1, 2, 5], n`,
    call: 'fewest_coins(*make_input(n))',
    ns: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30],
    rungs: [
      [10, '🪙', 'pocket change'],
      [100, '💵', 'a banknote'],
      [10000, '🧩', 'LeetCode’s biggest'],
      [1000000, '🏦', 'a bank vault'],
    ],
    target: 'O(n)',
    big: 10000,
    hints: [
      'The obvious way works out “fewest coins for 6” over and over, once for every path that reaches 6.',
      'Fill in a table for every amount from 0 up. Each amount only needs answers for smaller amounts.',
      '`best[a] = min(best[a], best[a - c] + 1)` for each coin `c` that fits, for `a` from 1 to `amount`.',
    ],
    scale: {
      text: 'Cash registers and vending machines solve this every day, and so do cloud systems packing jobs onto machines. When the table gets too big, they switch to “good enough” answers.',
    },
  },
];
