// Puzzles at the “graph” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'flood',
    st: 'graph',
    tier: 'warm',
    title: 'Paint bucket',
    lc: [733, 'flood-fill'],
    hook: 'Repaint a square and every connected square of its colour.',
    md: 'This is the paint-bucket tool. Starting at row `r`, column `c`, repaint that square and every square connected to it (up, down, left, right) that has the same colour. Return the picture.',
    fun: 'The obvious way, recursion, works on small pictures, then crashes on big ones. Press **Check** and watch it happen.',
    fn: 'flood',
    startWorks: true,
    start: py`
def flood(grid, r, c, color):               #> take the picture, a start square and a new colour
    old = grid[r][c]                        #> the colour we're replacing
    if old == color:                        #> already that colour?
        return grid                         #> nothing to do
    def paint(r, c):                        #> paint one square, then its neighbours
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and grid[r][c] == old:  #> inside the picture and the old colour?
            grid[r][c] = color              #> repaint it
            paint(r + 1, c)                 #> spread down…
            paint(r - 1, c)                 #> …up…
            paint(r, c + 1)                 #> …right…
            paint(r, c - 1)                 #> …and left
    paint(r, c)                             #> start spreading
    return grid                             #> the repainted picture`,
    fast: py`
from collections import deque               #> a queue that's quick at both ends

def flood(grid, r, c, color):               #> take the picture, a start square and a new colour
    old = grid[r][c]                        #> the colour we're replacing
    if old == color:                        #> already that colour?
        return grid                         #> nothing to do
    grid[r][c] = color                      #> paint the start square
    queue = deque([(r, c)])                 #> squares whose neighbours we still need to check
    while queue:                            #> while the ripple is still spreading
        r, c = queue.popleft()              #> the oldest square in the queue
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):  #> its four neighbours
            nr, nc = r + dr, c + dc         #> the neighbour's position
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == old:  #> inside, and the old colour?
                grid[nr][nc] = color        #> paint it
                queue.append((nr, nc))      #> and check its neighbours later
    return grid                             #> the repainted picture`,
    demo: py`
picture = [[1, 1, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1]]  #> a tiny picture: colours 0 and 1
show(picture, "before")                     #> draw it
show(flood(picture, 0, 0, 2), "after")      #> paint from the top-left corner`,
    tests: [
      [
        [
          [
            [1, 1, 1],
            [1, 1, 0],
            [1, 0, 1],
          ],
          1,
          1,
          2,
        ],
        [
          [2, 2, 2],
          [2, 2, 0],
          [2, 0, 1],
        ],
      ],
      [
        [
          [
            [0, 0, 0],
            [0, 0, 0],
          ],
          0,
          0,
          0,
        ],
        [
          [0, 0, 0],
          [0, 0, 0],
        ],
      ],
      [
        [
          [
            [0, 1],
            [1, 0],
          ],
          0,
          0,
          3,
        ],
        [
          [3, 1],
          [1, 0],
        ],
      ],
    ],
    gremlins: [
      ['a one-square picture', [[[5]], 0, 0, 7], [[7]]],
      ['a single row', [[[1, 2, 1]], 0, 1, 1], [[1, 1, 1]]],
      [
        'start in a corner',
        [
          [
            [1, 1],
            [1, 1],
          ],
          1,
          1,
          4,
        ],
        [
          [4, 4],
          [4, 4],
        ],
      ],
    ],
    setup: py`
def make_input(n):
    side = max(2, int(n ** 0.5))
    return [[1] * side for _ in range(side)], 0, 0, 2`,
    call: 'flood(*make_input(n))',
    fresh: true,
    target: 'O(n)',
    big: 1000000,
    hints: [
      'Recursion remembers every square it’s in the middle of. Python only lets that pile get about 1,000 deep.',
      'Use your own to-do list of squares instead: a queue. Take one out, paint its neighbours, add them to the queue.',
      'Paint the start, put it in a `deque`. While the queue isn’t empty: `popleft()`, and for each matching neighbour, paint it and `append` it.',
    ],
    scale: {
      text: 'Paint programs, Photoshop’s magic wand and Minesweeper’s auto-reveal all flood-fill. A 12-megapixel photo would need 12 million nested calls, so real tools use a queue, or paint whole rows at a time.',
    },
  },
  {
    id: 'islands',
    st: 'graph',
    tier: 'classic',
    title: 'Count the islands',
    lc: [200, 'number-of-islands'],
    hook: 'How many separate islands are on the map?',
    md: 'The map has land (`1`) and water (`0`). Land squares touching up, down, left or right belong to the same island. Return how many islands there are. (LeetCode writes the squares as text, `"1"` and `"0"`.)',
    fn: 'islands',
    startWorks: false,
    start: py`
def islands(grid):                          #> take a map of 1s (land) and 0s (water)
    count = 0                               #> islands found so far
    for r in range(len(grid)):              #> each row
        for c in range(len(grid[0])):       #> each square in the row
            if grid[r][c] == 1:             #> land!
                count += 1                  #> count it
                # TODO: this counts land squares, not islands. Sink the whole island here.
    return count                            #> how many`,
    fast: py`
from collections import deque               #> a queue that's quick at both ends

def islands(grid):                          #> take a map of 1s (land) and 0s (water)
    count = 0                               #> islands found so far
    for r in range(len(grid)):              #> each row
        for c in range(len(grid[0])):       #> each square in the row
            if grid[r][c] == 1:             #> new land we haven't sunk yet
                count += 1                  #> a new island!
                grid[r][c] = 0              #> sink this square
                queue = deque([(r, c)])     #> then spread out from it
                while queue:                #> while the ripple spreads
                    y, x = queue.popleft()  #> the next square
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):  #> its four neighbours
                        if 0 <= ny < len(grid) and 0 <= nx < len(grid[0]) and grid[ny][nx] == 1:  #> land?
                            grid[ny][nx] = 0  #> sink it (so it's never counted again)
                            queue.append((ny, nx))  #> and spread from it later
    return count                            #> how many`,
    demo: py`
sea = [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]  #> 1 is land, 0 is water
show(sea, "map")                            #> draw it
print(islands(sea))                         #> 3 islands`,
    tests: [
      [
        [
          [
            [1, 1, 0, 0],
            [1, 1, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
          ],
        ],
        3,
      ],
      [
        [
          [
            [1, 1, 1],
            [0, 1, 0],
            [1, 1, 1],
          ],
        ],
        1,
      ],
      [
        [
          [
            [0, 0],
            [0, 0],
          ],
        ],
        0,
      ],
      [[[[1, 0, 1, 0, 1]]], 3],
    ],
    gremlins: [
      ['one square of land', [[[1]]], 1],
      [
        'corners don’t touch',
        [
          [
            [1, 0],
            [0, 1],
          ],
        ],
        2,
      ],
      [
        'all land',
        [
          [
            [1, 1],
            [1, 1],
          ],
        ],
        1,
      ],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    side = max(2, int(n ** 0.5))
    return [[1 if random.random() < 0.45 else 0 for _ in range(side)] for _ in range(side)]`,
    call: 'islands(make_input(n))',
    fresh: true,
    target: 'O(n)',
    big: 90000,
    hints: [
      'When you find land, it’s a new island only if you haven’t already counted it as part of another one.',
      'So when you find new land, sink the whole island (turn it to 0) by spreading out from it. Then it can’t be counted again.',
      'On new land: `count += 1`, set it to 0, and run a queue that sinks every connected land square.',
    ],
    scale: {
      text: 'Same question on a social network: “how many separate friend groups are there?” is counting islands on a graph of billions of people. Google’s PageRank works on a graph like that: the whole web.',
      idea: 'pagerank',
    },
  },
  {
    id: 'oranges',
    st: 'graph',
    tier: 'boss',
    title: 'Rotting oranges',
    lc: [994, 'rotting-oranges'],
    hook: 'Rot spreads each minute. How long until it’s everywhere?',
    md: 'In a crate, `0` is empty, `1` is a fresh orange and `2` is a rotten one. Every minute, rotten oranges rot their fresh neighbours (up, down, left, right). Return how many minutes until nothing is fresh, or `-1` if some orange never rots.',
    fn: 'minutes_to_rot',
    startWorks: true,
    start: py`
def minutes_to_rot(grid):                   #> take the crate: 0 empty, 1 fresh, 2 rotten
    grid = [row[:] for row in grid]         #> work on a copy
    minutes = 0                             #> the clock starts at 0
    while True:                             #> minute by minute
        to_rot = []                         #> fresh oranges that rot this minute
        for r in range(len(grid)):          #> scan the whole crate, every minute
            for c in range(len(grid[0])):   #> every square
                if grid[r][c] == 1:         #> a fresh orange
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):  #> its four neighbours
                        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 2:  #> a rotten one?
                            to_rot.append((r, c))  #> this orange will rot
                            break           #> no need to check more neighbours
        if not to_rot:                      #> nothing rotted this minute
            break                           #> the spreading has stopped
        for r, c in to_rot:                 #> rot them all at once
            grid[r][c] = 2                  #> now rotten
        minutes += 1                        #> one more minute
    fresh = any(1 in row for row in grid)   #> any fresh oranges left?
    return -1 if fresh else minutes         #> stuck, or how long it took`,
    fast: py`
from collections import deque               #> a queue that's quick at both ends

def minutes_to_rot(grid):                   #> take the crate: 0 empty, 1 fresh, 2 rotten
    grid = [row[:] for row in grid]         #> work on a copy
    queue = deque()                         #> rotten oranges whose neighbours we still need to rot
    fresh = 0                               #> how many fresh oranges there are
    for r in range(len(grid)):              #> one scan to start
        for c in range(len(grid[0])):       #> every square
            if grid[r][c] == 2:             #> rotten from the start
                queue.append((r, c, 0))     #> it spreads from minute 0
            elif grid[r][c] == 1:           #> fresh
                fresh += 1                  #> count it
    minutes = 0                             #> the latest minute anything rotted
    while queue:                            #> the rot spreads in rings
        r, c, m = queue.popleft()           #> an orange that went rotten at minute m
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):  #> its four neighbours
            if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 1:  #> a fresh one?
                grid[nr][nc] = 2            #> it rots…
                fresh -= 1                  #> …one fewer fresh orange
                minutes = m + 1             #> …at minute m + 1
                queue.append((nr, nc, m + 1))  #> and it will spread too
    return -1 if fresh else minutes         #> stuck, or how long it took`,
    demo: py`
crate = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]   #> one rotten orange in the corner
show(crate, "crate")                        #> draw it
print(minutes_to_rot(crate))                #> 4 minutes`,
    tests: [
      [
        [
          [
            [2, 1, 1],
            [1, 1, 0],
            [0, 1, 1],
          ],
        ],
        4,
      ],
      [
        [
          [
            [2, 1, 1],
            [0, 1, 1],
            [1, 0, 1],
          ],
        ],
        -1,
      ],
      [[[[0, 2]]], 0],
      [[[[2, 1, 1, 1]]], 3],
    ],
    gremlins: [
      ['an empty crate', [[[0]]], 0],
      ['one fresh orange alone', [[[1]]], -1],
      [
        'two rotten, two fresh',
        [
          [
            [2, 2],
            [1, 1],
          ],
        ],
        1,
      ],
    ],
    setup: py`
def make_input(n):
    return [[2] + [1] * (n - 1)]`,
    call: 'minutes_to_rot(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'The obvious way rescans the entire crate every single minute, even the parts where nothing is happening.',
      'Only the oranges that *just* went rotten can rot anything new. Keep them in a queue, with the minute they rotted.',
      'Put every rotten orange in a queue with minute 0. Pop one, rot its fresh neighbours at minute + 1, and add them to the queue.',
    ],
    scale: {
      text: 'This is how epidemics, rumours and computer viruses are modelled: “minutes” become “hops” across a network, and the same queue-of-rings tells you how fast something spreads.',
    },
  },
];
