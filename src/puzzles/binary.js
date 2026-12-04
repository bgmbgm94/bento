// Puzzles at the “binary” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'search',
    st: 'binary',
    tier: 'warm',
    title: 'Find it in a sorted list',
    lc: [704, 'binary-search'],
    hook: 'Find a number in a sorted list by halving.',
    md: 'The numbers are sorted from small to big. Return the position of `target`, or `-1` if it isn’t there.',
    fn: 'find',
    startWorks: true,
    start: py`
def find(nums, target):                     #> take sorted numbers and a target
    for i in range(len(nums)):              #> look at each position, left to right
        if nums[i] == target:               #> is this the one?
            return i                        #> found it
    return -1                               #> not there`,
    fast: py`
def find(nums, target):                     #> take sorted numbers and a target
    lo, hi = 0, len(nums) - 1               #> it can only be somewhere from lo to hi
    while lo <= hi:                         #> while there's anywhere left to look
        mid = (lo + hi) // 2                #> look in the middle
        if nums[mid] == target:             #> found it?
            return mid                      #> its position
        if nums[mid] < target:              #> the middle is too small?
            lo = mid + 1                    #> throw away the left half
        else:                               #> the middle is too big
            hi = mid - 1                    #> throw away the right half
    return -1                               #> nowhere left: not there`,
    demo: py`
nums = [-1, 0, 3, 5, 9, 12]                 #> sorted numbers
show(nums, "nums")                          #> draw them
print(find(nums, 9))                        #> 4`,
    tests: [
      [[[-1, 0, 3, 5, 9, 12], 9], 4],
      [[[-1, 0, 3, 5, 9, 12], 2], -1],
      [[[5], 5], 0],
      [[[1, 3, 5, 7], 1], 0],
    ],
    gremlins: [
      ['an empty list', [[], 3], -1],
      ['the very last one', [[1, 3, 5, 7], 7], 3],
      ['bigger than everything', [[1, 3, 5, 7], 8], -1],
    ],
    setup: py`
def make_input(n):
    return list(range(n)), n`,
    call: 'find(*make_input(n))',
    target: 'O(log n)',
    big: 1000000,
    hints: [
      'The list is sorted. If the middle number is too small, what do you know about everything to its left?',
      'They’re all too small too! Throw that whole half away and look at the middle of what’s left.',
      'Keep `lo` and `hi`. While `lo <= hi`: check `mid = (lo + hi) // 2`, then move `lo = mid + 1` or `hi = mid - 1`.',
    ],
    scale: {
      text: 'A billion sorted items need only about 30 looks. That’s why databases keep their indexes sorted, and why LevelDB can find one key among billions on a disk.',
      idea: 'lsm',
      real: {
        label: 'Python’s own bisect module',
        url: 'https://github.com/python/cpython/blob/main/Lib/bisect.py',
      },
    },
  },
  {
    id: 'firstbad',
    st: 'binary',
    tier: 'classic',
    title: 'First bad version',
    lc: [278, 'first-bad-version'],
    hook: 'A bug crept in at some version. Find the first broken one.',
    md: 'Your app has versions `0, 1, 2…`. At some point a bug crept in, and every version after it is broken too. `versions[i]` is `True` if version `i` is broken. Return the first broken version. (LeetCode gives you a function to call instead of a list.)',
    fn: 'first_bad',
    startWorks: true,
    start: py`
def first_bad(versions):                    #> take broken (True) / fine (False) for each version
    for i in range(len(versions)):          #> check each version, oldest first
        if versions[i]:                     #> broken?
            return i                        #> the first broken one`,
    fast: py`
def first_bad(versions):                    #> take broken (True) / fine (False) for each version
    lo, hi = 0, len(versions) - 1           #> the first bad one is somewhere in here
    while lo < hi:                          #> until only one version is left
        mid = (lo + hi) // 2                #> test the middle version
        if versions[mid]:                   #> broken?
            hi = mid                        #> the first bad one is here or earlier
        else:                               #> fine
            lo = mid + 1                    #> the first bad one is later
    return lo                               #> the only version left`,
    demo: py`
versions = [False, False, False, True, True]  #> the bug arrived in version 3
show(versions, "broken?")                   #> draw them
print(first_bad(versions))                  #> 3`,
    tests: [
      [[[false, false, true, true]], 2],
      [[[true]], 0],
      [[[false, true]], 1],
      [[[false, false, false, false, true]], 4],
    ],
    gremlins: [
      ['broken from the start', [[true, true, true]], 0],
      [
        'only the newest is broken',
        [[false, false, false, false, false, false, false, false, false, true]],
        9,
      ],
      ['broken at version 1', [[false, true, true, true, true, true, true]], 1],
    ],
    setup: py`
def make_input(n):
    return [False] * (n - 1) + [True]`,
    call: 'first_bad(make_input(n))',
    target: 'O(log n)',
    big: 1000000,
    hints: [
      'Checking a version can be slow in real life (you have to build and test it). How few checks can you get away with?',
      'Test the middle version. If it’s broken, the first bad one is there or earlier. If it’s fine, it’s later.',
      'Keep `lo, hi`. While `lo < hi`: if `versions[mid]` is broken, `hi = mid`, else `lo = mid + 1`. Return `lo`.',
    ],
    scale: {
      text: 'This is exactly `git bisect`: among 10,000 commits it finds the one that broke your app in about 14 tests. Linux kernel developers use it to hunt bugs across years of history.',
      real: { label: 'Git’s bisect', repo: 'git/git', file: 'bisect.c' },
    },
  },
  {
    id: 'rotated',
    st: 'binary',
    tier: 'boss',
    title: 'Smallest in a rotated list',
    lc: [153, 'find-minimum-in-rotated-sorted-array'],
    hook: 'A sorted list was rotated. Find the smallest, fast.',
    md: 'A sorted list was rotated: `[0, 1, 2, 4, 5, 6, 7]` became `[4, 5, 6, 7, 0, 1, 2]`. The numbers are all different. Return the smallest, without looking at every number.',
    fn: 'rotated_min',
    startWorks: true,
    start: py`
def rotated_min(nums):                      #> take the rotated list
    smallest = nums[0]                      #> start with the first number
    for x in nums:                          #> look at every number
        if x < smallest:                    #> smaller?
            smallest = x                    #> remember it
    return smallest                         #> the smallest`,
    fast: py`
def rotated_min(nums):                      #> take the rotated list
    lo, hi = 0, len(nums) - 1               #> the smallest is somewhere in here
    while lo < hi:                          #> until one number is left
        mid = (lo + hi) // 2                #> look in the middle
        if nums[mid] > nums[hi]:            #> middle bigger than the right end?
            lo = mid + 1                    #> the drop (and the smallest) is to the right
        else:                               #> the right part is in order
            hi = mid                        #> so the smallest is here or to the left
    return nums[lo]                         #> the smallest`,
    demo: py`
nums = [4, 5, 6, 7, 0, 1, 2]                #> rotated
show(nums, "nums")                          #> draw them: see the drop?
print(rotated_min(nums))                    #> 0`,
    tests: [
      [[[3, 4, 5, 1, 2]], 1],
      [[[4, 5, 6, 7, 0, 1, 2]], 0],
      [[[11, 13, 15, 17]], 11],
      [[[2, 1]], 1],
    ],
    gremlins: [
      ['just one number', [[1]], 1],
      ['the smallest is last', [[2, 3, 4, 5, 1]], 1],
      ['the smallest is second', [[5, 1, 2, 3, 4]], 1],
    ],
    setup: py`
def make_input(n):
    k = n // 3
    return list(range(k, n)) + list(range(k))`,
    call: 'rotated_min(make_input(n))',
    target: 'O(log n)',
    big: 1000000,
    hints: [
      'Draw it: the numbers climb, drop suddenly, then climb again. The smallest is right after the drop.',
      'Compare the middle with the right end. If the middle is bigger, the drop must be to the right of the middle.',
      'While `lo < hi`: if `nums[mid] > nums[hi]`, `lo = mid + 1`, else `hi = mid`. Return `nums[lo]`.',
    ],
    scale: {
      text: 'Logs that wrap around (a ring buffer that overwrites its oldest entries) are rotated sorted lists. Finding the oldest entry among millions is this puzzle.',
    },
  },
];
