// Puzzles at the “backtrack” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'subsets',
    st: 'backtrack',
    tier: 'classic',
    title: 'Every subset',
    lc: [78, 'subsets'],
    hook: 'List every way to pick some of the items.',
    md: 'Return every subset of `nums` (every way to pick some of the numbers, including none and all). The numbers are all different; the order doesn’t matter.',
    fun: 'Here there’s no faster trick: the answer itself doubles with every new number. Press **Check** to feel why some problems are hard by nature.',
    fn: 'check',
    startWorks: false,
    start: py`
def subsets(nums):                          #> take a list of different numbers
    out = []                                #> every subset we find
    def explore(i, chosen):                 #> decide about nums[i]; chosen = picked so far
        if i == len(nums):                  #> decided about every number
            out.append(chosen[:])           #> save a copy of this subset
            return                          #> go back
        # TODO: explore once WITHOUT nums[i], then once WITH it (and undo!)
    explore(0, [])                          #> start with nothing chosen
    return out                              #> all the subsets`,
    fast: py`
def subsets(nums):                          #> take a list of different numbers
    out = []                                #> every subset we find
    def explore(i, chosen):                 #> decide about nums[i]; chosen = picked so far
        if i == len(nums):                  #> decided about every number
            out.append(chosen[:])           #> save a copy of this subset
            return                          #> go back
        explore(i + 1, chosen)              #> choice 1: leave nums[i] out
        chosen.append(nums[i])              #> choice 2: put it in…
        explore(i + 1, chosen)              #> …and explore from there
        chosen.pop()                        #> undo, before going back
    explore(0, [])                          #> start with nothing chosen
    return out                              #> all the subsets`,
    helpers: py`
def check(nums):                            #> how the tests read your answer
    return sorted(sorted(s) for s in subsets(nums))  #> sort so that order doesn't matter`,
    demo: py`
print(subsets([1, 2, 3]))                   #> 8 subsets`,
    tests: [
      [[[1, 2, 3]], [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]],
      [[[0]], [[], [0]]],
      [[[]], [[]]],
      [[[5, 9]], [[], [5], [5, 9], [9]]],
    ],
    gremlins: [
      ['negative numbers', [[-1, 1]], [[], [-1], [-1, 1], [1]]],
      ['out of order', [[3, 1]], [[], [1], [1, 3], [3]]],
      [
        'four numbers',
        [[1, 2, 3, 4]],
        [
          [],
          [1],
          [1, 2],
          [1, 2, 3],
          [1, 2, 3, 4],
          [1, 2, 4],
          [1, 3],
          [1, 3, 4],
          [1, 4],
          [2],
          [2, 3],
          [2, 3, 4],
          [2, 4],
          [3],
          [3, 4],
          [4],
        ],
      ],
    ],
    setup: py`
def make_input(n):
    return list(range(n))`,
    call: 'subsets(make_input(n))',
    ns: [4, 6, 8, 10, 12, 14, 16, 18, 20],
    rungs: [
      [10, '🎒', 'a backpack'],
      [20, '🛒', 'a shopping cart'],
      [30, '🏪', 'a corner shop'],
      [64, '♟️', 'squares on a chessboard'],
    ],
    target: 'O(2ⁿ)',
    big: 10,
    hints: [
      'For each number there are exactly two choices: leave it out, or put it in.',
      'Explore “out” first, then add the number, explore “in”, and remove it again before going back up.',
      'In `explore`: `explore(i + 1, chosen)`, `chosen.append(nums[i])`, `explore(i + 1, chosen)`, `chosen.pop()`.',
    ],
    scale: {
      text: 'At 64 items there are more subsets than grains of sand on Earth. When a problem’s answer explodes like this, real systems stop listing everything and search smartly instead: pruning, good-enough answers, or a SAT solver.',
    },
  },
  {
    id: 'queens',
    st: 'backtrack',
    tier: 'boss',
    title: 'N queens',
    lc: [52, 'n-queens-ii'],
    hook: 'Place n queens so none attack each other.',
    md: 'Place `n` chess queens on an n×n board so that no two share a row, a column or a diagonal. Return how many ways there are.',
    fn: 'queens',
    startWorks: false,
    start: py`
def queens(n):                              #> take the board size
    count = 0                               #> solutions found
    cols, d1, d2 = set(), set(), set()      #> columns and diagonals already under attack
    def place(row):                         #> put a queen somewhere in this row
        nonlocal count                      #> we'll update the outer count
        if row == n:                        #> every row has a queen
            count += 1                      #> one more solution
            return                          #> go back and try other spots
        for col in range(n):                #> try each column in this row
            # TODO: skip attacked squares; otherwise mark them, place(row + 1), then unmark
            pass                            #> (nothing yet)
    place(0)                                #> start at the top row
    return count                            #> how many ways`,
    fast: py`
def queens(n):                              #> take the board size
    count = 0                               #> solutions found
    cols, d1, d2 = set(), set(), set()      #> columns and diagonals already under attack
    def place(row):                         #> put a queen somewhere in this row
        nonlocal count                      #> we'll update the outer count
        if row == n:                        #> every row has a queen
            count += 1                      #> one more solution
            return                          #> go back and try other spots
        for col in range(n):                #> try each column in this row
            if col in cols or row - col in d1 or row + col in d2:  #> under attack?
                continue                    #> skip this square
            cols.add(col); d1.add(row - col); d2.add(row + col)  #> place the queen: mark what it attacks
            place(row + 1)                  #> fill the rows below
            cols.remove(col); d1.remove(row - col); d2.remove(row + col)  #> pick the queen back up
    place(0)                                #> start at the top row
    return count                            #> how many ways`,
    demo: py`
print(queens(4))                            #> 2 ways on a 4×4 board
print(queens(6))                            #> 4 ways on a 6×6 board`,
    tests: [
      [[1], 1],
      [[4], 2],
      [[5], 10],
      [[6], 4],
    ],
    gremlins: [
      ['a 2×2 board', [2], 0],
      ['a 3×3 board', [3], 0],
      ['a real chessboard', [8], 92],
    ],
    setup: py`
def make_input(n):
    return n`,
    call: 'queens(make_input(n))',
    ns: [4, 5, 6, 7, 8, 9, 10, 11],
    rungs: [
      [8, '♟️', 'a chessboard'],
      [9, '🧩', 'LeetCode’s biggest'],
      [20, '🏟', 'a giant board'],
      [30, '🌌', 'a huge board'],
    ],
    target: 'O(n!)',
    big: 9,
    hints: [
      'Every row must have exactly one queen, so go row by row and choose a column.',
      'A square is attacked if its column, its `row - col` diagonal or its `row + col` diagonal is already taken.',
      'Skip attacked columns. Otherwise add to `cols`, `d1`, `d2`, call `place(row + 1)`, then remove them again.',
    ],
    scale: {
      text: 'Chip designers, timetable makers and airline schedulers face puzzles like this with thousands of pieces. Trying everything is hopeless, so they use SAT solvers: backtracking with very clever pruning.',
      real: {
        label: 'MiniSat, a famous SAT solver',
        url: 'https://github.com/niklasso/minisat/blob/master/minisat/core/Solver.cc',
      },
    },
  },
];
