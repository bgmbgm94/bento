// Puzzles at the “pointers” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'reverse',
    st: 'pointers',
    tier: 'warm',
    title: 'Reverse in place',
    lc: [344, 'reverse-string'],
    hook: 'Reverse a list of letters without making a second list.',
    md: 'Reverse the list `chars` **in place**: change the list you were given rather than building a new one, then return it.',
    fn: 'reverse',
    startWorks: true,
    start: py`
def reverse(chars):                 #> take a list of letters
    out = []                        #> start a new, empty list
    for c in chars:                 #> for each letter, left to right
        out.insert(0, c)            #> squeeze it in at the very front (everything shuffles along!)
    chars[:] = out                  #> copy the result back into the original list
    return chars                    #> hand it back`,
    fast: py`
def reverse(chars):                 #> take a list of letters
    i, j = 0, len(chars) - 1        #> one finger at each end
    while i < j:                    #> until the fingers meet
        chars[i], chars[j] = chars[j], chars[i]  #> swap the two letters
        i += 1                      #> left finger steps right
        j -= 1                      #> right finger steps left
    return chars                    #> the same list, reversed`,
    demo: py`
word = list("hello")                #> the letters of hello
show(word, "before")                #> draw them
show(reverse(word), "after")        #> and reversed`,
    tests: [
      [[['h', 'e', 'l', 'l', 'o']], ['o', 'l', 'l', 'e', 'h']],
      [[['H', 'a', 'n', 'n', 'a', 'h']], ['h', 'a', 'n', 'n', 'a', 'H']],
      [[['a', 'b']], ['b', 'a']],
    ],
    gremlins: [
      ['an empty list', [[]], []],
      ['one letter', [['a']], ['a']],
      ['odd length', [['x', 'y', 'z']], ['z', 'y', 'x']],
    ],
    setup: py`
def make_input(n):
    return list(range(n))`,
    call: 'reverse(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      '`insert(0, c)` looks like one step, but Python has to shuffle every letter along to make room. That’s a hidden loop.',
      'Put one finger on the first letter and one on the last. Swap them, then move both fingers inwards.',
      '`i, j = 0, len(chars) - 1`. While `i < j`: swap `chars[i]` and `chars[j]`, then `i += 1` and `j -= 1`.',
    ],
    scale: {
      text: 'In place also means no second copy. When a file is 10 GB, you often can’t afford another 10 GB, so databases and video editors rearrange data where it already sits.',
    },
  },
  {
    id: 'sortedpair',
    st: 'pointers',
    tier: 'classic',
    title: 'Two Sum, sorted',
    lc: [167, 'two-sum-ii-input-array-is-sorted'],
    hook: 'The list is sorted: find the pair that adds up to the target.',
    md: 'Same as Two Sum, but the numbers are **sorted** from small to big. Return the two positions (counting from 0) whose numbers add up to `target`. Use the order to avoid checking every pair. (LeetCode counts positions from 1 in this one.)',
    fn: 'pair_sum_sorted',
    startWorks: true,
    start: py`
def pair_sum_sorted(nums, target):          #> take sorted numbers and a target
    for i in range(len(nums)):              #> pick a first number
        for j in range(i + 1, len(nums)):   #> try every number after it
            if nums[i] + nums[j] == target: #> do they add up?
                return [i, j]               #> hand back both positions`,
    fast: py`
def pair_sum_sorted(nums, target):          #> take sorted numbers and a target
    i, j = 0, len(nums) - 1                 #> smallest number on the left, biggest on the right
    while i < j:                            #> until the fingers meet
        s = nums[i] + nums[j]               #> add the two
        if s == target:                     #> exactly right?
            return [i, j]                   #> found the pair
        if s < target:                      #> too small?
            i += 1                          #> try a bigger left number
        else:                               #> too big
            j -= 1                          #> try a smaller right number`,
    demo: py`
nums = [1, 3, 4, 5, 7, 11]                  #> sorted numbers
show(nums, "nums")                          #> draw them
print(pair_sum_sorted(nums, 9))             #> 4 + 5 = 9, so [2, 3]`,
    tests: [
      [
        [[2, 7, 11, 15], 9],
        [0, 1],
      ],
      [
        [[2, 3, 4], 6],
        [0, 2],
      ],
      [
        [[-1, 0], -1],
        [0, 1],
      ],
      [
        [[1, 3, 4, 5, 7, 11], 9],
        [2, 3],
      ],
    ],
    gremlins: [
      ['repeated numbers', [[1, 1, 1, 1, 9], 10], [0, 4]],
      ['negatives', [[-5, -3, 0, 4, 8], 5], [1, 4]],
      ['zeros', [[0, 0, 3, 4], 0], [0, 1]],
    ],
    setup: py`
def make_input(n):
    return list(range(n)), (n - 2) + (n - 1)`,
    call: 'pair_sum_sorted(*make_input(n))',
    target: 'O(n)',
    big: 30000,
    hints: [
      'Look at the smallest and the biggest number together. If their sum is too big, can the biggest number ever be part of the answer?',
      'No! So drop it and move the right finger left. If the sum is too small, move the left finger right.',
      'Start with `i, j = 0, len(nums) - 1`. While `i < j`: if the sum is the target, return; if it’s too small, `i += 1`; else `j -= 1`.',
    ],
    scale: {
      text: 'Google’s LevelDB keeps data in sorted files and merges them by walking two fingers forward through two files at once, never jumping back. That’s how it handles billions of keys on one disk.',
      idea: 'lsm',
      real: {
        label: 'LevelDB’s merging iterator',
        repo: 'google/leveldb',
        file: 'table/merger.cc',
      },
    },
  },
  {
    id: 'water',
    st: 'pointers',
    tier: 'boss',
    title: 'Container with most water',
    lc: [11, 'container-with-most-water'],
    hook: 'Pick two walls that hold the most water between them.',
    md: 'Each number is the height of a wall. Pick two walls: the water between them is **the shorter wall × the distance between them**. Return the most water any two walls can hold.',
    fn: 'most_water',
    startWorks: true,
    start: py`
def most_water(h):                          #> take the wall heights
    best = 0                                #> the most water so far
    for i in range(len(h)):                 #> pick a left wall
        for j in range(i + 1, len(h)):      #> and a right wall
            water = min(h[i], h[j]) * (j - i)  #> shorter wall times the gap
            best = max(best, water)         #> keep the biggest
    return best                             #> the most water`,
    fast: py`
def most_water(h):                          #> take the wall heights
    i, j, best = 0, len(h) - 1, 0           #> the two outermost walls; no water yet
    while i < j:                            #> until the walls meet
        best = max(best, min(h[i], h[j]) * (j - i))  #> water between these two
        if h[i] < h[j]:                     #> the left wall is the short one
            i += 1                          #> only a taller left wall could do better
        else:                               #> the right wall is the short one
            j -= 1                          #> so move the right wall in
    return best                             #> the most water`,
    demo: py`
walls = [1, 8, 6, 2, 5, 4, 8, 3, 7]         #> wall heights
show(walls, "walls")                        #> draw them
print(most_water(walls))                    #> 49: walls 8 and 7, 7 apart`,
    tests: [
      [[[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49],
      [[[1, 1]], 1],
      [[[4, 3, 2, 1, 4]], 16],
      [[[1, 2, 1]], 2],
    ],
    gremlins: [
      ['walls of height 0', [[0, 0]], 0],
      ['all the same height', [[5, 5, 5, 5]], 15],
      ['two tall walls side by side', [[1, 1000, 1000, 1]], 1000],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(1, 10000) for _ in range(n)]`,
    call: 'most_water(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'Start with the two outermost walls: they’re the furthest apart.',
      'The water is limited by the *shorter* wall. Moving the taller wall inwards can never help, because the gap shrinks and the short wall still limits you.',
      'While `i < j`: update `best`, then move the shorter wall inwards (`i += 1` if `h[i] < h[j]`, else `j -= 1`).',
    ],
    scale: {
      text: 'With a billion walls, just *reading* them takes a while. That’s the floor: no method can beat O(n) when every wall might matter. Getting there means you’ve hit the best possible.',
    },
  },
];
