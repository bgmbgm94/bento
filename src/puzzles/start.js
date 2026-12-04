// Puzzles at the “start” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'fizzbuzz',
    st: 'start',
    tier: 'warm',
    title: 'FizzBuzz',
    lc: [412, 'fizz-buzz'],
    hook: 'Count to n, but say Fizz, Buzz or FizzBuzz on the right numbers.',
    md: 'Count from 1 to `n`. For multiples of 3 say **"Fizz"**, for multiples of 5 say **"Buzz"**, for multiples of both say **"FizzBuzz"**, and otherwise say the number. Return all the answers as a list of text.',
    fun: 'FizzBuzz is the most famous first interview question in the world. It isn’t hard; it checks that you can turn a rule into code.',
    fn: 'fizz_buzz',
    startWorks: false,
    start: py`
def fizz_buzz(n):                   #> take a number n
    answers = []                    #> start an empty list of answers
    for i in range(1, n + 1):       #> count from 1 up to n
        answers.append(str(i))      #> for now, just say the number
    return answers                  #> hand back the list`,
    fast: py`
def fizz_buzz(n):                   #> take a number n
    answers = []                    #> start an empty list of answers
    for i in range(1, n + 1):       #> count from 1 up to n
        if i % 15 == 0:             #> a multiple of both 3 and 5?
            answers.append("FizzBuzz")  #> say FizzBuzz
        elif i % 3 == 0:            #> a multiple of 3?
            answers.append("Fizz")  #> say Fizz
        elif i % 5 == 0:            #> a multiple of 5?
            answers.append("Buzz")  #> say Buzz
        else:                       #> none of those
            answers.append(str(i))  #> say the number
    return answers                  #> hand back the list`,
    demo: py`
print(fizz_buzz(15))                #> try it up to 15`,
    tests: [
      [[3], ['1', '2', 'Fizz']],
      [[5], ['1', '2', 'Fizz', '4', 'Buzz']],
      [
        [15],
        [
          '1',
          '2',
          'Fizz',
          '4',
          'Buzz',
          'Fizz',
          '7',
          '8',
          'Fizz',
          'Buzz',
          '11',
          'Fizz',
          '13',
          '14',
          'FizzBuzz',
        ],
      ],
    ],
    gremlins: [
      ['n is 1', [1], ['1']],
      ['n is 0 (nothing to count)', [0], []],
      ['n is 6', [6], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz']],
    ],
    setup: py`
def make_input(n):
    return n`,
    call: 'fizz_buzz(make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      '`i % 3 == 0` is True when `i` divides by 3 with nothing left over. That’s how you spot a multiple.',
      'Check for 15 **first**. If you check 3 first, 15 says "Fizz" and never reaches "FizzBuzz".',
      'Inside the loop: `if i % 15 == 0` → "FizzBuzz", `elif i % 3 == 0` → "Fizz", `elif i % 5 == 0` → "Buzz", `else` → `str(i)`.',
    ],
    scale: {
      text: 'At a billion, the list of answers alone needs tens of gigabytes. Real systems don’t build the whole list: they hand out answers one at a time as they’re needed (a *generator*, `yield` in Python).',
    },
  },
  {
    id: 'biggest',
    st: 'start',
    tier: 'warm',
    title: 'Find the biggest',
    lc: null,
    hook: 'Find the biggest number in a list, without max().',
    md: 'Return the biggest number in `nums` (it has at least one number). The code in the editor already works. It checks every number against every other number. Make it look at each number only **once**.',
    fn: 'biggest',
    startWorks: true,
    start: py`
def biggest(nums):                  #> take a list of numbers
    for a in nums:                  #> try each number as the answer
        beaten = False              #> assume nobody beats it
        for b in nums:              #> compare it with every number
            if b > a:               #> is someone bigger?
                beaten = True       #> then it isn't the biggest
        if not beaten:              #> nobody was bigger
            return a                #> so this is the biggest`,
    fast: py`
def biggest(nums):                  #> take a list of numbers
    best = nums[0]                  #> the champion so far: the first number
    for x in nums:                  #> look at each number once
        if x > best:                #> does it beat the champion?
            best = x                #> it's the new champion
    return best                     #> the last champion standing`,
    demo: py`
nums = [3, 41, 7, 19, 2]            #> some numbers
show(nums, "nums")                  #> draw them as bars
print(biggest(nums))                #> print the biggest`,
    tests: [
      [[[3, 41, 7, 19, 2]], 41],
      [[[5]], 5],
      [[[1, 2, 3, 4]], 4],
      [[[9, 1, 9]], 9],
    ],
    gremlins: [
      ['all negative', [[-5, -2, -9]], -2],
      ['all the same', [[4, 4, 4]], 4],
      ['huge numbers', [[10 ** 12, 3, 10 ** 15]], 10 ** 15],
    ],
    setup: py`
def make_input(n):
    return list(range(n))`,
    call: 'biggest(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'Imagine reading the list out loud. You only need to remember one number as you go.',
      'Keep a “champion so far”. Start with the first number.',
      '`best = nums[0]`, then for each `x`, if `x > best`, set `best = x`. Return `best`.',
    ],
    scale: {
      text: 'With a billion numbers spread over 1,000 computers, each computer finds its own biggest, then you compare just the 1,000 winners. That split-then-combine trick is how Google’s MapReduce works.',
      idea: 'mapreduce',
    },
  },
];
