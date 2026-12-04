// Puzzles at the “hash” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'dupes',
    st: 'hash',
    tier: 'warm',
    title: 'Contains duplicate',
    lc: [217, 'contains-duplicate'],
    hook: 'Does any number appear twice?',
    md: 'Return `True` if any number appears more than once in `nums`, otherwise `False`.',
    fn: 'has_duplicate',
    startWorks: true,
    start: py`
def has_duplicate(nums):                    #> take a list of numbers
    for i in range(len(nums)):              #> pick each position i
        for j in range(i + 1, len(nums)):   #> compare it with every later position j
            if nums[i] == nums[j]:          #> the same number twice?
                return True                 #> found a duplicate
    return False                            #> checked every pair: no duplicates`,
    fast: py`
def has_duplicate(nums):                    #> take a list of numbers
    seen = set()                            #> numbers we've already met
    for x in nums:                          #> look at each number once
        if x in seen:                       #> met it before? (one step, thanks to hashing)
            return True                     #> found a duplicate
        seen.add(x)                         #> remember it
    return False                            #> never met anything twice`,
    demo: py`
nums = [4, 1, 9, 1]                         #> 1 appears twice
show(nums, "nums")                          #> draw the list
print(has_duplicate(nums))                  #> True`,
    tests: [
      [[[4, 1, 9, 1]], true],
      [[[1, 2, 3, 4]], false],
      [[[7, 7]], true],
      [[[3, 1, 4, 1, 5, 9]], true],
    ],
    gremlins: [
      ['an empty list', [[]], false],
      ['just one number', [[7]], false],
      ['negative twins', [[-1, 5, -1]], true],
    ],
    setup: py`
def make_input(n):
    return list(range(n))`,
    call: 'has_duplicate(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'As you walk through the list, you need to remember every number you’ve already seen.',
      'Careful: `x in a_list` secretly checks every item, one by one. `x in a_set` jumps straight to the answer.',
      'Make `seen = set()`. For each `x`: if `x in seen`, return True; otherwise `seen.add(x)`.',
    ],
    scale: {
      text: 'Chrome checks every address you visit against millions of known dangerous sites. A set that big won’t fit on your phone, so Chrome uses a **Bloom filter**: a tiny set that’s allowed to be very slightly wrong.',
      idea: 'bloom',
      real: { label: 'Redis’s hash table', repo: 'redis/redis', file: 'src/dict.c' },
    },
  },
  {
    id: 'twosum',
    st: 'hash',
    tier: 'classic',
    title: 'Two Sum',
    lc: [1, 'two-sum'],
    hook: 'Find the two numbers that add up to a target.',
    md: 'Return the positions of the two numbers in `nums` that add up to `target`, smaller position first. There is always exactly one answer, and you can’t use the same position twice.',
    fun: 'LeetCode problem #1, and probably the most-solved interview puzzle ever.',
    fn: 'two_sum',
    startWorks: true,
    start: py`
def two_sum(nums, target):                  #> take the numbers and the target
    for i in range(len(nums)):              #> pick a first number
        for j in range(i + 1, len(nums)):   #> try every number after it
            if nums[i] + nums[j] == target: #> do they add up?
                return [i, j]               #> hand back both positions`,
    fast: py`
def two_sum(nums, target):                  #> take the numbers and the target
    where = {}                              #> number → the position we saw it at
    for i, x in enumerate(nums):            #> look at each number once, with its position
        need = target - x                   #> the partner this number needs
        if need in where:                   #> have we already seen that partner?
            return [where[need], i]         #> yes: the partner's position, then ours
        where[x] = i                        #> remember where this number lives`,
    demo: py`
nums = [2, 7, 11, 15]                       #> the numbers
show(nums, "nums")                          #> draw them
print(two_sum(nums, 9))                     #> 2 + 7 = 9, so [0, 1]`,
    tests: [
      [
        [[2, 7, 11, 15], 9],
        [0, 1],
      ],
      [
        [[3, 2, 4], 6],
        [1, 2],
      ],
      [
        [[3, 3], 6],
        [0, 1],
      ],
      [
        [[1, 5, 8, 3], 11],
        [2, 3],
      ],
    ],
    gremlins: [
      ['negative numbers', [[-3, 4, 3, 90], 0], [0, 2]],
      ['zeros', [[0, 4, 3, 0], 0], [0, 3]],
      ['huge numbers', [[1, 2, 1000000000, 999999999], 1999999999], [2, 3]],
    ],
    setup: py`
def make_input(n):
    return list(range(n)), (n - 2) + (n - 1)`,
    call: 'two_sum(*make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      'For each number `x`, you know exactly which partner it needs: `target - x`.',
      'Instead of searching for the partner every time, *remember* every number you’ve passed in a dictionary: number → position.',
      'For each `i, x`: `need = target - x`. If `need in where`, return `[where[need], i]`. Otherwise store `where[x] = i`.',
    ],
    scale: {
      text: 'When one dictionary can’t hold everything, companies split it across many machines by hashing the key. Discord uses a *hash ring* so that adding a machine only moves a few keys.',
      idea: 'ring',
      real: { label: 'Redis’s hash table', repo: 'redis/redis', file: 'src/dict.c' },
    },
  },
  {
    id: 'anagrams',
    st: 'hash',
    tier: 'boss',
    title: 'Group anagrams',
    lc: [49, 'group-anagrams'],
    hook: 'Group words made of the same letters, like eat, tea and ate.',
    md: 'Put words that use exactly the same letters into the same group (*eat*, *tea* and *ate* are one group). Return the groups, in any order.',
    fn: 'check',
    startWorks: true,
    start: py`
def same_letters(a, b):                     #> do two words use the same letters?
    return sorted(a) == sorted(b)           #> sort both sets of letters and compare

def group_anagrams(words):                  #> take a list of words
    groups = []                             #> no groups yet
    for w in words:                         #> for each word
        for g in groups:                    #> look through every group so far
            if same_letters(g[0], w):       #> does it belong here?
                g.append(w)                 #> join this group
                break                       #> stop looking
        else:                               #> no group matched
            groups.append([w])              #> start a new group
    return groups                           #> hand back the groups`,
    fast: py`
def group_anagrams(words):                  #> take a list of words
    groups = {}                             #> sorted letters → the words with those letters
    for w in words:                         #> look at each word once
        key = "".join(sorted(w))            #> its letters in order: "tea" → "aet"
        groups.setdefault(key, []).append(w)  #> put it in that group (making it if needed)
    return list(groups.values())            #> just the groups`,
    helpers: py`
def check(words):                           #> how the tests read your answer
    return sorted(sorted(g) for g in group_anagrams(words))  #> sort so that order doesn't matter`,
    demo: py`
print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))  #> three groups`,
    tests: [
      [
        [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
        [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']],
      ],
      [[['']], [['']]],
      [[['a']], [['a']]],
    ],
    gremlins: [
      ['no words at all', [[]], []],
      ['different lengths', [['ab', 'ba', 'abc']], [['ab', 'ba'], ['abc']]],
      ['a word twice', [['abc', 'cab', 'abc', 'xyz']], [['abc', 'abc', 'cab'], ['xyz']]],
    ],
    setup: py`
def make_input(n):
    return ["".join(chr(0x4E00 + 1000 * p + (i // 1000 ** p) % 1000) for p in range(3)) for i in range(n)]`,
    call: 'group_anagrams(make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      'Every word in a group has something in common you can compute: its letters in alphabetical order.',
      'Use that sorted-letters text as a **key** in a dictionary, and each value is a list of words.',
      '`key = "".join(sorted(w))`, then `groups.setdefault(key, []).append(w)`. Return `list(groups.values())`.',
    ],
    scale: {
      text: 'This is MapReduce in miniature: compute a key for every item (map), then gather items with the same key (reduce). Google ran this exact shape over the whole web.',
      idea: 'mapreduce',
    },
  },
];
