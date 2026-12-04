// Puzzles at the “heap” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'stones',
    st: 'heap',
    tier: 'warm',
    title: 'Last stone',
    lc: [1046, 'last-stone-weight'],
    hook: 'Smash the two heaviest stones until one is left.',
    md: 'Take the two heaviest stones and smash them together. If they weigh the same, both vanish; otherwise a stone weighing the difference is left. Repeat until at most one stone remains, and return its weight (`0` if none).',
    fn: 'last_stone',
    startWorks: true,
    start: py`
def last_stone(stones):                     #> take the stone weights
    stones = stones[:]                      #> work on a copy
    while len(stones) > 1:                  #> while two or more stones remain
        stones.sort()                       #> line them all up, lightest first (every round!)
        a = stones.pop()                    #> take the heaviest
        b = stones.pop()                    #> and the next heaviest
        if a != b:                          #> not the same weight?
            stones.append(a - b)            #> the difference is left
    return stones[0] if stones else 0       #> what's left`,
    fast: py`
import heapq                                #> Python's heap tools

def last_stone(stones):                     #> take the stone weights
    heap = [-s for s in stones]             #> heapq keeps the smallest on top, so store them negative
    heapq.heapify(heap)                     #> arrange them into a heap
    while len(heap) > 1:                    #> while two or more stones remain
        a = -heapq.heappop(heap)            #> take the heaviest
        b = -heapq.heappop(heap)            #> and the next heaviest
        if a != b:                          #> not the same weight?
            heapq.heappush(heap, -(a - b))  #> the difference goes back on the heap
    return -heap[0] if heap else 0          #> what's left`,
    demo: py`
stones = [2, 7, 4, 1, 8, 1]                 #> six stones
show(stones, "stones")                      #> draw them
print(last_stone(stones))                   #> 1`,
    tests: [
      [[[2, 7, 4, 1, 8, 1]], 1],
      [[[1]], 1],
      [[[3, 3]], 0],
      [[[10, 4, 2]], 4],
    ],
    gremlins: [
      ['three the same', [[5, 5, 5]], 5],
      ['four the same', [[1, 1, 1, 1]], 0],
      ['two different', [[9, 3]], 6],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(1, 1000) for _ in range(n)]`,
    call: 'last_stone(make_input(n))',
    target: 'O(n log n)',
    big: 30000,
    hints: [
      'Each round you only need the two heaviest stones. Sorting everything every round is a lot of extra work.',
      'A heap hands you the biggest item quickly, and lets you add one back quickly.',
      '`heapq` keeps the *smallest* on top, so store weights as negatives. `heappop` twice, `heappush` the difference.',
    ],
    scale: {
      text: 'Your computer decides which program runs next with a priority queue: a heap of jobs ordered by urgency. It picks the next job thousands of times a second.',
      real: {
        label: 'Python’s heapq module',
        url: 'https://github.com/python/cpython/blob/main/Lib/heapq.py',
      },
    },
  },
  {
    id: 'kth',
    st: 'heap',
    tier: 'classic',
    title: 'K-th largest',
    lc: [215, 'kth-largest-element-in-an-array'],
    hook: 'Find the k-th biggest number.',
    md: 'Return the `k`-th largest number in `nums` (`k = 1` is the biggest). Repeated numbers count separately: in `[7, 7, 3]` the 2nd largest is `7`.',
    fn: 'kth_largest',
    startWorks: true,
    start: py`
def kth_largest(nums, k):                   #> take the numbers and k
    nums = nums[:]                          #> work on a copy
    for _ in range(k - 1):                  #> k - 1 times…
        nums.remove(max(nums))              #> …find the biggest and throw it away (two scans!)
    return max(nums)                        #> now the biggest left is the answer`,
    fast: py`
import heapq                                #> Python's heap tools

def kth_largest(nums, k):                   #> take the numbers and k
    top = []                                #> the k biggest so far; the smallest of them on top
    for x in nums:                          #> look at each number once
        heapq.heappush(top, x)              #> add it
        if len(top) > k:                    #> more than k?
            heapq.heappop(top)              #> drop the smallest
    return top[0]                           #> the smallest of the top k is the k-th largest`,
    demo: py`
nums = [3, 2, 1, 5, 6, 4]                   #> some numbers
show(nums, "nums")                          #> draw them
print(kth_largest(nums, 2))                 #> 5`,
    tests: [
      [[[3, 2, 1, 5, 6, 4], 2], 5],
      [[[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], 4],
      [[[1], 1], 1],
      [[[7, 7, 7], 2], 7],
    ],
    gremlins: [
      ['negative numbers', [[-1, -5, -3], 1], -1],
      ['k is the whole list', [[2, 1], 2], 1],
      ['ties in the middle', [[5, 5, 4, 4], 3], 4],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(1, 10 ** 6) for _ in range(n)], n // 2`,
    call: 'kth_largest(*make_input(n))',
    target: 'O(n log n)',
    big: 100000,
    hints: [
      'You don’t care about the order of the top `k`. You only care about the smallest of them.',
      'Keep a heap of the `k` biggest numbers seen so far. Its top (the smallest of them) is your answer.',
      'For each `x`: `heappush(top, x)`; if `len(top) > k`, `heappop(top)`. Return `top[0]`.',
    ],
    scale: {
      text: 'Search engines keep the top 10 results out of millions of matches with exactly this: a heap that never holds more than 10. Apache Lucene (inside Elasticsearch) has its own little priority queue for it.',
      real: {
        label: 'Lucene’s PriorityQueue',
        url: 'https://github.com/apache/lucene/blob/main/lucene/core/src/java/org/apache/lucene/util/PriorityQueue.java',
      },
    },
  },
  {
    id: 'topk',
    st: 'heap',
    tier: 'boss',
    title: 'Top k most frequent',
    lc: [347, 'top-k-frequent-elements'],
    hook: 'Which k numbers show up the most?',
    md: 'Return the `k` numbers that appear most often in `nums`, most frequent first.',
    fn: 'top_k',
    startWorks: true,
    start: py`
def top_k(nums, k):                         #> take the numbers and k
    counts = []                             #> pairs of (how often, number)
    for x in set(nums):                     #> for each different number
        counts.append((nums.count(x), x))   #> count it by scanning the whole list
    counts.sort(reverse=True)               #> most frequent first
    return [x for _, x in counts[:k]]       #> just the top k numbers`,
    fast: py`
def top_k(nums, k):                         #> take the numbers and k
    counts = {}                             #> number → how often
    for x in nums:                          #> one pass to count everything
        counts[x] = counts.get(x, 0) + 1    #> one more of x
    buckets = [[] for _ in range(len(nums) + 1)]  #> bucket c holds numbers seen c times
    for x, c in counts.items():             #> drop each number in its bucket
        buckets[c].append(x)                #> no sorting needed
    out = []                                #> the answer
    for c in range(len(nums), 0, -1):       #> walk the buckets, most frequent first
        for x in buckets[c]:                #> each number in this bucket
            out.append(x)                   #> take it
            if len(out) == k:               #> got k?
                return out                  #> done
    return out                              #> (fewer than k different numbers)`,
    demo: py`
nums = [1, 1, 1, 2, 2, 3]                   #> 1 three times, 2 twice
print(top_k(nums, 2))                       #> [1, 2]`,
    tests: [
      [
        [[1, 1, 1, 2, 2, 3], 2],
        [1, 2],
      ],
      [[[1], 1], [1]],
      [
        [[4, 4, 4, 4, 5, 5, 5, 6, 6, 7], 3],
        [4, 5, 6],
      ],
      [[[9, 8, 9, 8, 9], 1], [9]],
    ],
    gremlins: [
      ['negative numbers', [[-1, -1, 2], 1], [-1]],
      ['order matters', [[3, 3, 3, 1, 1, 2], 2], [3, 1]],
      ['the last number wins', [[5, 5, 6, 6, 6, 7, 7, 7, 7], 3], [7, 6, 5]],
    ],
    setup: py`
def make_input(n):
    return [i // 2 for i in range(n)], 10`,
    call: 'top_k(*make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      '`nums.count(x)` scans the whole list. Doing that for every different number is the slow part.',
      'Count everything in one pass with a dictionary. Then you need the biggest counts, without a full sort if you can.',
      'No number appears more than `len(nums)` times, so make a bucket for each count and read the buckets from the top.',
    ],
    scale: {
      text: 'Counting billions of items exactly needs a lot of memory, so trending-topic systems use *sketches*: small structures that count approximately. Reddit counts views per post with a cousin of this idea, HyperLogLog.',
      idea: 'hll',
    },
  },
];
