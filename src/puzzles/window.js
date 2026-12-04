// Puzzles at the “window” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'window',
    st: 'window',
    tier: 'warm',
    title: 'Best k in a row',
    lc: [643, 'maximum-average-subarray-i'],
    hook: 'Find the biggest total of k numbers in a row.',
    md: 'Return the biggest total of `k` numbers that sit next to each other in `nums`. (LeetCode asks for the average; it’s the same idea.)',
    fn: 'best_window',
    startWorks: true,
    start: py`
def best_window(nums, k):                   #> take the numbers and the window size k
    best = None                             #> no best yet
    for start in range(len(nums) - k + 1):  #> try every starting position
        total = 0                           #> add up this window from scratch
        for x in nums[start:start + k]:     #> each number inside the window
            total += x                      #> add it
        if best is None or total > best:    #> the best so far?
            best = total                    #> remember it
    return best                             #> the biggest window total`,
    fast: py`
def best_window(nums, k):                   #> take the numbers and the window size k
    total = sum(nums[:k])                   #> add up the first window once
    best = total                            #> it's the best so far
    for i in range(k, len(nums)):           #> slide the window one step right
        total += nums[i] - nums[i - k]      #> one number comes in, one goes out
        best = max(best, total)             #> keep the biggest
    return best                             #> the biggest window total`,
    demo: py`
nums = [1, 12, -5, -6, 50, 3]               #> the numbers
show(nums, "nums")                          #> draw them
print(best_window(nums, 4))                 #> 12 - 5 - 6 + 50 = 51`,
    tests: [
      [[[1, 12, -5, -6, 50, 3], 4], 51],
      [[[5], 1], 5],
      [[[1, 2, 3, 4], 2], 7],
      [[[3, -1, 4, -1, 5], 3], 8],
    ],
    gremlins: [
      ['all negative', [[-3, -1, -2], 2], -3],
      ['window is the whole list', [[2, 4, 6], 3], 12],
      ['zeros', [[0, 0, 0], 1], 0],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(-100, 100) for _ in range(n)], n // 2`,
    call: 'best_window(*make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'Two windows next to each other share almost all their numbers. Why add them all up again?',
      'When the window slides one step right, exactly one number enters and one number leaves.',
      'Add up the first `k` numbers once. Then for each new `i`: `total += nums[i] - nums[i - k]`, and keep the best.',
    ],
    scale: {
      text: '“How many requests did this customer make in the last minute?” is a sliding window. Stripe’s rate limiter answers it millions of times a second by updating running counts, not recounting.',
      idea: 'bucket',
    },
  },
  {
    id: 'stock',
    st: 'window',
    tier: 'classic',
    title: 'Best time to buy and sell',
    lc: [121, 'best-time-to-buy-and-sell-stock'],
    hook: 'Buy one day, sell a later day: the most profit.',
    md: 'You get the price of a stock for each day. Buy on one day and sell on a **later** day. Return the most profit you could make, or `0` if no trade makes money.',
    fn: 'max_profit',
    startWorks: true,
    start: py`
def max_profit(prices):                     #> take the price for each day
    best = 0                                #> no profit yet
    for buy in range(len(prices)):          #> pick a day to buy
        for sell in range(buy + 1, len(prices)):  #> and a later day to sell
            best = max(best, prices[sell] - prices[buy])  #> keep the best profit
    return best                             #> the most you could make`,
    fast: py`
def max_profit(prices):                     #> take the price for each day
    cheapest = float("inf")                 #> the cheapest price so far (none yet)
    best = 0                                #> no profit yet
    for p in prices:                        #> walk through the days once
        cheapest = min(cheapest, p)         #> was today the cheapest day so far?
        best = max(best, p - cheapest)      #> selling today: is that a record profit?
    return best                             #> the most you could make`,
    demo: py`
prices = [7, 1, 5, 3, 6, 4]                 #> a week of prices
show(prices, "prices")                      #> draw them
print(max_profit(prices))                   #> buy at 1, sell at 6: 5`,
    tests: [
      [[[7, 1, 5, 3, 6, 4]], 5],
      [[[7, 6, 4, 3, 1]], 0],
      [[[2, 4, 1]], 2],
      [[[3, 3]], 0],
    ],
    gremlins: [
      ['just one day', [[5]], 0],
      ['no days at all', [[]], 0],
      ['always rising', [[1, 2, 3, 4, 5, 6]], 5],
    ],
    setup: py`
import random
def make_input(n):
    random.seed(n)
    return [random.randint(1, 10000) for _ in range(n)]`,
    call: 'max_profit(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'If you sell today, which day should you have bought on?',
      'The cheapest day *before* today. So keep track of the cheapest price you’ve seen so far.',
      'One loop: `cheapest = min(cheapest, p)`, then `best = max(best, p - cheapest)`.',
    ],
    scale: {
      text: 'Trading systems watch millions of prices a second. They can’t look back over all of history on every tick, so they keep running numbers (like “cheapest so far”) and update them as each price arrives.',
    },
  },
  {
    id: 'unique',
    st: 'window',
    tier: 'boss',
    title: 'Longest stretch without repeats',
    lc: [3, 'longest-substring-without-repeating-characters'],
    hook: 'The longest piece of text with no letter repeated.',
    md: 'Return the length of the longest stretch of `s` (letters side by side) in which no character appears twice. In `"abcabcbb"` that’s `"abc"`, so `3`.',
    fn: 'longest_unique',
    startWorks: true,
    start: py`
def longest_unique(s):                      #> take some text
    best = 0                                #> the longest stretch so far
    for start in range(len(s)):             #> try every starting letter
        seen = set()                        #> letters in this stretch
        for ch in s[start:]:                #> walk forward from there
            if ch in seen:                  #> a repeat?
                break                       #> this stretch ends here
            seen.add(ch)                    #> remember the letter
        best = max(best, len(seen))         #> keep the longest
    return best                             #> its length`,
    fast: py`
def longest_unique(s):                      #> take some text
    last = {}                               #> letter → where we saw it last
    start = best = 0                        #> the window starts at 0; nothing found yet
    for i, ch in enumerate(s):              #> grow the window one letter at a time
        if ch in last and last[ch] >= start:  #> is this letter already inside the window?
            start = last[ch] + 1            #> jump the start just past its old copy
        last[ch] = i                        #> remember where we saw it
        best = max(best, i - start + 1)     #> is this window a record?
    return best                             #> its length`,
    demo: py`
print(longest_unique("abcabcbb"))           #> "abc" → 3
print(longest_unique("pwwkew"))             #> "wke" → 3`,
    tests: [
      [['abcabcbb'], 3],
      [['bbbbb'], 1],
      [['pwwkew'], 3],
      [[''], 0],
    ],
    gremlins: [
      ['a single space', [' '], 1],
      ['the repeat is in the middle', ['dvdf'], 3],
      ['mirror word', ['abba'], 2],
    ],
    setup: py`
def make_input(n):
    return "".join(chr(0x10000 + i) for i in range(n))`,
    call: 'longest_unique(make_input(n))',
    target: 'O(n)',
    big: 50000,
    hints: [
      'When you hit a repeat, you don’t need to start over from the next letter. Most of what you’ve seen is still fine.',
      'Keep a window. When a letter repeats inside it, move the window’s start to just after the earlier copy of that letter.',
      'Remember `last[ch] = i`. If `ch` was last seen at or after `start`, set `start = last[ch] + 1`. The window length is `i - start + 1`.',
    ],
    scale: {
      text: 'Streams of events (clicks, sensor readings, network packets) are checked for repeats the same way: a window that only remembers what’s inside it, so memory stays small however long the stream runs.',
    },
  },
];
