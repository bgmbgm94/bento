// Puzzles at the “intervals” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'meetings',
    st: 'intervals',
    tier: 'warm',
    title: 'Any clashes?',
    lc: null,
    hook: 'Can one person attend every meeting?',
    md: 'Each meeting is `[start, end]`. Return `True` if no two meetings overlap, so one person could attend them all. A meeting that ends at 5 doesn’t clash with one that starts at 5.',
    fn: 'no_clashes',
    startWorks: true,
    start: py`
def no_clashes(meetings):                   #> take [start, end] for each meeting
    for i in range(len(meetings)):          #> pick a meeting
        for j in range(i + 1, len(meetings)):  #> and every later one
            a, b = meetings[i], meetings[j] #> the two meetings
            if a[0] < b[1] and b[0] < a[1]: #> do they overlap?
                return False                #> a clash
    return True                             #> no two overlap`,
    fast: py`
def no_clashes(meetings):                   #> take [start, end] for each meeting
    meetings = sorted(meetings)             #> lay them out from earliest start to latest
    for i in range(1, len(meetings)):       #> walk through them in order
        if meetings[i][0] < meetings[i - 1][1]:  #> starts before the previous one ends?
            return False                    #> a clash
    return True                             #> no two overlap`,
    demo: py`
day = [[9, 10], [13, 15], [10, 11]]         #> three meetings
print(no_clashes(day))                      #> True: back to back is fine`,
    tests: [
      [
        [
          [
            [0, 30],
            [5, 10],
            [15, 20],
          ],
        ],
        false,
      ],
      [
        [
          [
            [7, 10],
            [2, 4],
          ],
        ],
        true,
      ],
      [
        [
          [
            [1, 5],
            [5, 8],
          ],
        ],
        true,
      ],
      [
        [
          [
            [1, 3],
            [2, 6],
            [8, 9],
          ],
        ],
        false,
      ],
    ],
    gremlins: [
      ['no meetings', [[]], true],
      ['one meeting', [[[1, 2]]], true],
      [
        'the clash is out of order',
        [
          [
            [5, 6],
            [1, 2],
            [3, 7],
          ],
        ],
        false,
      ],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    m = [[2 * i, 2 * i + 1] for i in range(n)]
    random.shuffle(m)
    return m`,
    call: 'no_clashes(make_input(n))',
    target: 'O(n log n)',
    big: 10000,
    hints: [
      'If the meetings were in order of start time, where could a clash possibly be?',
      'Only between neighbours! Sort by start time, then compare each meeting with the one just before it.',
      '`meetings = sorted(meetings)`, then for each `i`, check `meetings[i][0] < meetings[i - 1][1]`.',
    ],
    scale: {
      text: 'Google’s Spanner database treats time itself as an interval [earliest, latest], because clocks are never perfectly in sync. It waits out any overlap before it commits, so events across the world stay in order.',
      idea: 'truetime',
    },
  },
  {
    id: 'merge',
    st: 'intervals',
    tier: 'classic',
    title: 'Merge intervals',
    lc: [56, 'merge-intervals'],
    hook: 'Merge overlapping time ranges into one.',
    md: 'Merge all overlapping intervals (ones that touch, like `[1, 4]` and `[4, 5]`, count as overlapping) and return the result in order.',
    fn: 'merge',
    startWorks: true,
    start: py`
def merge(intervals):                       #> take [start, end] pairs
    result = []                             #> merged intervals so far
    for start, end in intervals:            #> for each interval
        i = 0                               #> look through everything we have
        while i < len(result):              #> each merged interval
            s, e = result[i]                #> its start and end
            if start <= e and s <= end:     #> they overlap (or touch)?
                start, end = min(s, start), max(e, end)  #> grow into one interval
                result.pop(i)               #> remove the old one
            else:                           #> no overlap
                i += 1                      #> check the next one
        result.append([start, end])         #> add the (maybe grown) interval
    return sorted(result)                   #> in order`,
    fast: py`
def merge(intervals):                       #> take [start, end] pairs
    out = []                                #> merged intervals, in order
    for start, end in sorted(intervals):    #> walk through them from earliest start
        if out and start <= out[-1][1]:     #> overlaps the last merged one?
            out[-1][1] = max(out[-1][1], end)  #> stretch it
        else:                               #> a gap
            out.append([start, end])        #> start a new interval
    return out                              #> the merged list`,
    demo: py`
busy = [[1, 3], [2, 6], [8, 10], [15, 18]]  #> busy times
print(merge(busy))                          #> [[1, 6], [8, 10], [15, 18]]`,
    tests: [
      [
        [
          [
            [1, 3],
            [2, 6],
            [8, 10],
            [15, 18],
          ],
        ],
        [
          [1, 6],
          [8, 10],
          [15, 18],
        ],
      ],
      [
        [
          [
            [1, 4],
            [4, 5],
          ],
        ],
        [[1, 5]],
      ],
      [
        [
          [
            [4, 7],
            [1, 4],
          ],
        ],
        [[1, 7]],
      ],
      [
        [
          [
            [1, 4],
            [2, 3],
          ],
        ],
        [[1, 4]],
      ],
    ],
    gremlins: [
      ['no intervals', [[]], []],
      ['a single point', [[[1, 1]]], [[1, 1]]],
      [
        'a bridge between two',
        [
          [
            [5, 6],
            [1, 2],
            [2, 5],
          ],
        ],
        [[1, 6]],
      ],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    m = [[3 * i, 3 * i + 1] for i in range(n)]
    random.shuffle(m)
    return m`,
    call: 'merge(make_input(n))',
    target: 'O(n log n)',
    big: 10000,
    hints: [
      'If the intervals were sorted by start, an interval could only merge with the one you just finished.',
      'Sort them. Walk through, and either stretch the last merged interval or start a new one.',
      '`for start, end in sorted(intervals)`: if `start <= out[-1][1]`, stretch `out[-1][1]`; else append.',
    ],
    scale: {
      text: 'Calendar apps merge everyone’s busy times like this to find a free slot for 20 people at once. Genome tools merge billions of DNA ranges the same way: sort, then sweep.',
    },
  },
];
