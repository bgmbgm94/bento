// "Think it through" for the puzzles: two questions per puzzle that lead to the idea from the basics, before any
// code. Each answer explains why, so a wrong pick still teaches. The first question is usually "what makes the
// obvious way slow (or wrong)?", the second "so what do you keep track of instead?". Written to be understood, not
// memorised: the same few questions crack most interview puzzles. scripts/check-puzzles.mjs checks every puzzle has
// them and every question has a valid answer.

/** @type {Record<string, { q: string, a: string[], ok: number, why: string }[]>} */
export const THINK = {
  fizzbuzz: [
    {
      q: '15 is a multiple of 3 and of 5. If you check “multiple of 3?” first, what does 15 say?',
      a: ['“FizzBuzz”', '“Fizz”, and it never gets to FizzBuzz'],
      ok: 1,
      why: 'An `if / elif` chain stops at the first match. Put the most specific case (both, so multiple of 15) **first**. Order of checks is a bug that shows up everywhere, not just here.',
    },
    {
      q: 'How do you tell that a number divides by 3?',
      a: ['`i / 3` is a whole number', '`i % 3 == 0`: nothing left over'],
      ok: 1,
      why: '`%` gives the remainder. Remainder 0 means it divides evenly. You’ll use `%` for even/odd, wrapping around a circle, and spreading things across machines.',
    },
  ],
  biggest: [
    {
      q: 'The obvious way compares every number with every other. For 1,000 numbers, about how many comparisons is that?',
      a: ['About 1,000', 'About a million'],
      ok: 1,
      why: 'Every number against every number is n × n. At a million numbers that’s a trillion steps: hours. Spotting “every pair” is the first step to making code fast.',
    },
    {
      q: 'Reading the list once, left to right, what do you need to remember?',
      a: ['Every number so far', 'Just the biggest so far'],
      ok: 1,
      why: 'A “champion so far”: each new number only has to beat the champion. One pass, one variable. This *keep only what you need* move comes back in half the puzzles.',
    },
  ],
  dupes: [
    {
      q: 'You’re walking through the list. What would let you spot a repeat the moment it appears?',
      a: ['Remembering every number you’ve seen', 'Comparing with the next number'],
      ok: 0,
      why: 'A repeat can be far away, so neighbours aren’t enough. Remember what you’ve seen, then each new number asks one question: “seen it?”.',
    },
    {
      q: 'Which answers “have I seen x?” fastest?',
      a: ['`x in a_list`', '`x in a_set`'],
      ok: 1,
      why: 'A list checks item by item; a set jumps straight to the answer (it’s a hash table). Same line of code, wildly different speed: one of the most useful things to know in Python.',
    },
  ],
  twosum: [
    {
      q: 'You’re looking at the number 7 and the target is 9. What do you know?',
      a: ['Nothing yet', 'Its partner must be exactly 2'],
      ok: 1,
      why: 'Each number tells you exactly which partner it needs: `target - x`. So the question becomes “have I seen that partner?”, which is a lookup, not a search.',
    },
    {
      q: 'What should you remember about each number you pass?',
      a: ['Just the number', 'The number and where it was'],
      ok: 1,
      why: 'The answer is positions, so store number → position in a dictionary. Then finding a partner is one step instead of a walk through the whole list.',
    },
  ],
  anagrams: [
    {
      q: 'What do *eat*, *tea* and *ate* have in common that you could compute from each word alone?',
      a: ['The same first letter', 'The same letters in alphabetical order: “aet”'],
      ok: 1,
      why: 'Sorting the letters gives every anagram the same label. A label you compute from each item on its own is a **key**.',
    },
    {
      q: 'Once every word has a key, how do you collect the groups?',
      a: ['Compare each word with every group', 'A dictionary from key to a list of words'],
      ok: 1,
      why: 'Group-by-key is one pass with a dictionary: each word goes straight to its list. Comparing with every group is the every-pair trap again.',
    },
  ],
  reverse: [
    {
      q: '`new.insert(0, c)` looks like one step. Is it?',
      a: ['Yes', 'No: every letter already there shuffles along to make room'],
      ok: 1,
      why: 'Inserting at the front of a list is a hidden loop. Do it n times and it’s n × n. Knowing which list operations are secretly slow is half of Big-O in Python.',
    },
    {
      q: 'Without a second list, which two letters should swap first?',
      a: ['The first and the last', 'The first and the second'],
      ok: 0,
      why: 'Swap the ends, then move both fingers inwards and repeat until they meet: n/2 swaps, no extra space. That’s *two pointers*.',
    },
  ],
  sortedpair: [
    {
      q: 'Smallest plus biggest is **too big**. Can the biggest number be part of the answer?',
      a: ['Maybe, with some other number', 'No: even with the smallest it’s too big'],
      ok: 1,
      why: 'If it’s too big with the smallest partner, it’s too big with all of them. Drop it. Each step throws away one number for good.',
    },
    {
      q: 'And if the sum is **too small**?',
      a: ['Drop the smallest number', 'Drop the biggest number'],
      ok: 0,
      why: 'Same logic, other end: the smallest number is too small even with the biggest. Move the left finger right. Sorted order is what makes this work.',
    },
  ],
  water: [
    {
      q: 'Walls at both ends hold some water. Which wall limits it?',
      a: ['The taller one', 'The shorter one'],
      ok: 1,
      why: 'Water spills over the shorter wall. So the short wall decides the height, whatever the tall one does.',
    },
    {
      q: 'To try for more water, which wall do you move inwards?',
      a: ['The taller one', 'The shorter one'],
      ok: 1,
      why: 'Moving the tall wall can only lose: the gap shrinks and the short wall still limits you. Moving the short wall is the only move that might find a taller one.',
    },
  ],
  window: [
    {
      q: 'Two windows of k numbers, one step apart. How many numbers are different between them?',
      a: ['All k', 'Two: one leaves, one arrives'],
      ok: 1,
      why: 'Neighbouring windows share almost everything. So don’t add the window up again: take away the number that left and add the one that arrived.',
    },
    {
      q: 'So how long does each slide take?',
      a: ['k steps', 'One step'],
      ok: 1,
      why: '*Update, don’t recount.* That turns n × k into n. It’s how rolling averages, rate limiters and live dashboards keep up.',
    },
  ],
  stock: [
    {
      q: 'You sell today. Which day should you have bought?',
      a: ['Yesterday', 'The cheapest day before today'],
      ok: 1,
      why: 'Today’s best profit only depends on the lowest price so far. So you don’t need every pair of days.',
    },
    {
      q: 'What do you carry along as you read the prices?',
      a: ['Every price so far', 'The cheapest so far and the best profit so far'],
      ok: 1,
      why: 'Two numbers, one pass. The champion-so-far idea from *Find the biggest*, used twice.',
    },
  ],
  unique: [
    {
      q: 'In “abcda”, you hit the second “a”. Where can the new stretch start?',
      a: ['Back at “b”, just after the first “a”', 'At the second “a”, from scratch'],
      ok: 0,
      why: '“bcd” is still repeat-free. Starting over throws that away. Move the start to just after the earlier copy and keep going.',
    },
    {
      q: 'How do you know where the earlier copy was, without searching?',
      a: ['Search back through the window', 'Remember the last position of every letter'],
      ok: 1,
      why: 'A dictionary letter → last position answers it in one step. A sliding window plus a dictionary: a pairing that cracks many “longest stretch” puzzles.',
    },
  ],
  brackets: [
    {
      q: 'In “([{”, the next closer must match which opener?',
      a: ['“(”, the first one', '“{”, the most recent one'],
      ok: 1,
      why: 'The last one opened is the first one that must close. Last in, first out.',
    },
    {
      q: 'What keeps the most recent unclosed opener on top?',
      a: ['A stack', 'A queue'],
      ok: 0,
      why: 'Push openers, and on a closer pop the top and check it matches. Your code editor, a browser parsing HTML, and Python reading your code all do this.',
    },
  ],
  warmer: [
    {
      q: 'It gets colder five days in a row. How many of those days are still waiting for a warmer day?',
      a: ['Just the last one', 'All five'],
      ok: 1,
      why: 'They’re all waiting, and they wait in order: the coldest most recent on top. A warm day can settle several of them at once.',
    },
    {
      q: 'A warm day arrives. Which waiting days does it settle?',
      a: ['Only yesterday', 'Every waiting day colder than it, from the most recent back'],
      ok: 1,
      why: 'Pop while the top is colder: each day is pushed once and popped once, so it’s one pass overall. A *monotonic stack*: a stack that stays in order.',
    },
  ],
  search: [
    {
      q: 'The list is sorted and the middle number is too small. What about everything to its left?',
      a: ['Could be anything', 'All too small too'],
      ok: 1,
      why: 'Sorted means one look rules out half the list. Throw that half away and look at the middle of what’s left.',
    },
    {
      q: 'Halving each time, how many looks for a million numbers?',
      a: ['About 1,000', 'About 20'],
      ok: 1,
      why: 'A million halves to 1 in about 20 steps (2²⁰ ≈ a million). That’s O(log n): databases, git bisect and dictionaries in your phone all lean on it.',
    },
  ],
  firstbad: [
    {
      q: 'Version 50 is broken. Where is the first bad one?',
      a: ['After 50', 'At 50 or before it'],
      ok: 1,
      why: 'Once broken, always broken after. So a broken middle means the first bad one is there or earlier. A working middle means later.',
    },
    {
      q: 'Each check takes ten minutes (build and test). Why does that make halving matter so much?',
      a: ['It doesn’t', 'It turns hundreds of checks into about ten'],
      ok: 1,
      why: 'When a check is expensive, the number of checks is everything. This is exactly `git bisect`: find the commit that broke things in a handful of builds.',
    },
  ],
  rotated: [
    {
      q: 'Picture [4, 5, 6, 7, 0, 1, 2]. Where is the smallest?',
      a: ['At the start', 'Right after the drop'],
      ok: 1,
      why: 'It climbs, drops once, then climbs again. The smallest is just after the drop, so the job is finding the drop.',
    },
    {
      q: 'The middle is **bigger** than the last number. Where is the drop?',
      a: ['To the right of the middle', 'To the left of the middle'],
      ok: 0,
      why: 'If the middle were in the second climb it would be smaller than the end. Bigger means the drop is still ahead. One comparison halves the search, like ordinary binary search.',
    },
  ],
  stones: [
    {
      q: 'Each round, which stones do you need?',
      a: ['All of them, sorted', 'Only the two heaviest'],
      ok: 1,
      why: 'Sorting everything every round is a lot of work for two stones. You need something that hands you the biggest quickly and takes one back quickly.',
    },
    {
      q: 'What hands you the biggest item quickly, even as items come and go?',
      a: ['A heap', 'A sorted list you re-sort'],
      ok: 0,
      why: 'A heap gives the top and accepts a new item in about log n steps. Python’s `heapq` keeps the **smallest** on top, so store weights as negatives.',
    },
  ],
  kth: [
    {
      q: 'To find the 3rd largest, do you need the top 3 in order?',
      a: ['Yes', 'No: only the smallest of the top 3'],
      ok: 1,
      why: 'The 3rd largest **is** the smallest of the top 3. So keep the top k and always know their smallest.',
    },
    {
      q: 'A new number arrives and you’re holding k. What do you drop?',
      a: ['The biggest', 'The smallest of the k + 1'],
      ok: 1,
      why: 'A min-heap of size k: push, and if it grows past k, pop the smallest. Its top is your answer. Same trick as “top 10 songs this hour” on a stream.',
    },
  ],
  topk: [
    {
      q: 'What’s slow about calling `nums.count(x)` for every different number?',
      a: ['Nothing', 'Each call walks the whole list again'],
      ok: 1,
      why: 'Many counts × a whole walk each is the every-pair trap. Count everything in one pass with a dictionary.',
    },
    {
      q: 'No number can appear more than n times. How does that help you avoid sorting the counts?',
      a: ['It doesn’t', 'Make a bucket per count and read from the top'],
      ok: 1,
      why: 'Counts are small whole numbers, so put each number in the bucket for its count, then read buckets from n downwards. *Bucket sort*: when values are bounded, you can beat sorting.',
    },
  ],
  depth: [
    {
      q: 'You know how deep the left and right subtrees are. How deep is the whole tree?',
      a: ['Left + right', '1 + the deeper of the two'],
      ok: 1,
      why: 'This node adds one level on top of its deeper child. Answering a tree question from its children’s answers is **recursion**.',
    },
    {
      q: 'When does the recursion stop?',
      a: ['At an empty tree (None): depth 0', 'When the tree is balanced'],
      ok: 0,
      why: 'Every recursion needs a *base case* that answers without recursing. Empty trees have depth 0, and everything builds up from there.',
    },
  ],
  invert: [
    {
      q: 'What is “flip this tree” made of?',
      a: ['Flip the left part, flip the right part, swap them', 'Swap the two children at the top'],
      ok: 0,
      why: 'Swapping only the top leaves everything below unflipped. Flip each child (the same job, smaller), then swap.',
    },
    {
      q: 'What does flipping an empty tree give?',
      a: ['An error', 'An empty tree'],
      ok: 1,
      why: 'The base case: nothing to flip. Get that right and the recursion handles every shape of tree.',
    },
  ],
  lca: [
    {
      q: 'Both values are smaller than this node. Where is the answer?',
      a: ['On the left', 'Could be either side'],
      ok: 0,
      why: 'In a search tree everything smaller lives on the left. So both are down there, and so is their lowest shared ancestor.',
    },
    {
      q: 'One value is smaller and one is bigger than this node. What then?',
      a: ['Keep going left', 'This node is the answer'],
      ok: 1,
      why: 'They split here, so this is the lowest node above both. You walk down one path and never look at the rest: the ordering does the searching.',
    },
  ],
  flood: [
    {
      q: 'A recursive fill on a 1000 × 1000 picture of one colour. What goes wrong?',
      a: ['Nothing', 'Python’s recursion limit (about 1,000 deep) is hit'],
      ok: 1,
      why: 'Each call waits for the next, and a snake-shaped area can be a million calls deep. Python stops at about 1,000.',
    },
    {
      q: 'What can replace the recursion?',
      a: ['Your own to-do list of squares', 'Painting row by row only'],
      ok: 0,
      why: 'A queue of squares to visit: take one out, paint its matching neighbours, add them. That’s breadth-first search, and it only grows with the picture, not with Python’s limit.',
    },
  ],
  islands: [
    {
      q: 'You find a land square. When is it a **new** island?',
      a: ['Always', 'Only if it isn’t part of an island you already counted'],
      ok: 1,
      why: 'Counting every square would count each island many times. The trick is to never meet a counted island again.',
    },
    {
      q: 'How do you make sure you never count it again?',
      a: [
        'Keep a list of counted squares and search it',
        'Sink the whole island (turn it to water) when you find it',
      ],
      ok: 1,
      why: 'Spread out from the square and turn all of its land to water. Each square is sunk once, so the whole map takes one pass.',
    },
  ],
  oranges: [
    {
      q: 'Each minute, which oranges can rot something new?',
      a: ['Every rotten orange', 'Only the ones that went rotten last minute'],
      ok: 1,
      why: 'Older rotten oranges have already rotted their neighbours. Only the newest edge of the rot matters.',
    },
    {
      q: 'So what do you keep, instead of rescanning the crate every minute?',
      a: ['A queue of newly rotten oranges, with their minute', 'A count of rotten oranges'],
      ok: 0,
      why: 'Breadth-first search from all rotten oranges at once: the queue holds the edge, in minute order. Same idea as the Infection round.',
    },
  ],
  stairs: [
    {
      q: 'To reach step n, your last move was 1 step or 2 steps. So the ways to reach n are…',
      a: ['ways(n − 1) + ways(n − 2)', 'ways(n − 1) × 2'],
      ok: 0,
      why: 'Every way to reach n ends with a 1-step from n − 1 or a 2-step from n − 2. Add them. (It’s Fibonacci!)',
    },
    {
      q: 'The obvious recursion works out ways(2) how many times for n = 30?',
      a: ['Once', 'Hundreds of thousands of times'],
      ok: 1,
      why: 'The same small answers are worked out again and again. Write each down once, or just count upwards with two variables. That’s **dynamic programming**.',
    },
  ],
  robber: [
    {
      q: 'At each house, what are your two choices?',
      a: ['Rob it, or skip it', 'Rob it, or rob the next one'],
      ok: 0,
      why: 'Rob it (then the previous one must have been skipped) or skip it (keep the best so far).',
    },
    {
      q: 'Walking down the street once, what do you need to carry?',
      a: ['Every choice so far', 'Two numbers: best if I took the last house, best if I didn’t'],
      ok: 1,
      why: 'Those two totals are enough to decide the next house. Dynamic programming often shrinks to “carry a couple of numbers forward”.',
    },
  ],
  coins: [
    {
      q: 'Coins are 1, 3 and 4, amount 6. Always taking the biggest coin first gives 4 + 1 + 1. Is that best?',
      a: ['Yes', 'No: 3 + 3 is two coins'],
      ok: 1,
      why: '*Greedy* (biggest first) can be wrong. You need to consider the options, without repeating work.',
    },
    {
      q: 'If you knew the fewest coins for every smaller amount, how would you get it for 6?',
      a: ['Try each coin c: 1 + fewest(6 − c), take the best', 'Divide 6 by the biggest coin'],
      ok: 0,
      why: 'Each amount builds on smaller ones. Fill a table from 0 up and every answer is a few lookups. That’s dynamic programming, bottom up.',
    },
  ],
  subsets: [
    {
      q: 'For each number, how many choices are there?',
      a: ['Two: in or out', 'As many as there are numbers'],
      ok: 0,
      why: 'Two choices per number, so n numbers give 2 × 2 × … = 2ⁿ subsets. No trick makes that smaller: you must list them all.',
    },
    {
      q: 'After exploring “with this number”, what must you do before going back up?',
      a: ['Nothing', 'Take the number out again'],
      ok: 1,
      why: 'Choose, explore, **un-choose**. That last step is what makes it *backtracking*: one list is shared by every branch, so each branch must tidy up after itself.',
    },
  ],
  queens: [
    {
      q: 'How many queens can each row hold?',
      a: ['Exactly one', 'Up to two'],
      ok: 0,
      why: 'Two in a row attack each other, and n queens fill n rows, so it’s one per row. Go row by row and choose a column.',
    },
    {
      q: 'How do you know a square is on an attacked diagonal, without walking the diagonal?',
      a: ['`row - col` or `row + col` is already taken', 'Check every queen placed so far'],
      ok: 0,
      why: 'Every square on one diagonal shares `row - col`; on the other, `row + col`. Keep three sets (columns, both diagonals) and checking is instant.',
    },
  ],
  meetings: [
    {
      q: 'If meetings were sorted by start time, which pairs could clash?',
      a: ['Any pair', 'Only neighbours in the sorted order'],
      ok: 1,
      why: 'If a meeting doesn’t overlap the one just before it, it can’t overlap anything earlier either. Sorting turns every-pair into neighbour checks.',
    },
    {
      q: 'One ends at 5 and the next starts at 5. Clash?',
      a: ['Yes', 'No'],
      ok: 1,
      why: 'Read the rule for the edge carefully: here touching is fine, so the check is `start < previous end`. Boundaries are where most interval bugs live.',
    },
  ],
  merge: [
    {
      q: 'Sorted by start, which interval can the next one merge with?',
      a: ['Any of them', 'Only the last merged one'],
      ok: 1,
      why: 'Sorted order means everything earlier is already finished. So you either stretch the last merged interval or start a new one.',
    },
    {
      q: '[1, 4] and [2, 3]: merging them gives…',
      a: ['[1, 3]', '[1, 4]'],
      ok: 1,
      why: 'Stretch to the **bigger** end, not the newest one: `max(last end, this end)`. The classic bug in this puzzle.',
    },
  ],
  minstack: [
    {
      q: 'When you push a number, do you already know the smallest in the stack?',
      a: ['Yes: the smallest so far and the new number', 'No, you have to look'],
      ok: 0,
      why: 'You knew the minimum before; the new one is the smaller of that and the new number. Write it down now and you never need to look again.',
    },
    {
      q: 'After a pop, how do you know the new minimum?',
      a: ['Look through the stack', 'Each item remembered the minimum from when it was pushed'],
      ok: 1,
      why: 'Keep the minimums in a second stack that pushes and pops in step. Spending a little memory to save time is a trade you’ll make again and again.',
    },
  ],
  lru: [
    {
      q: 'When the cache is full, which item goes?',
      a: ['The oldest one added', 'The one used longest ago'],
      ok: 1,
      why: 'Using an item (get or put) makes it fresh again. So you need the items in order of last use, and must move one to the front when it’s used.',
    },
    {
      q: 'What gives you both a lookup by key **and** an order you can change in one step?',
      a: ['A list of keys', 'A dictionary plus a linked list (Python: `OrderedDict`)'],
      ok: 1,
      why: 'The dictionary finds an item; the linked list moves it to the end or drops the oldest in one step. Two structures working together: browser caches, CDNs and Redis all do this.',
    },
  ],
};
