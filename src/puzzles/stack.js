// Puzzles at the “stack” station (see src/puzzles.js for the format; scripts/check-puzzles.mjs runs them in real Python).
const py = String.raw;

export default [
  {
    id: 'brackets',
    st: 'stack',
    tier: 'classic',
    title: 'Valid brackets',
    lc: [20, 'valid-parentheses'],
    hook: 'Is every bracket closed by the right kind, in the right order?',
    md: 'Return `True` if every bracket in `s` is closed by the same kind of bracket, in the right order. `"([])"` is fine; `"([)]"` is not.',
    fn: 'balanced',
    startWorks: true,
    start: py`
def balanced(s):                            #> take a string of brackets
    while True:                             #> keep crossing out pairs…
        for i in range(len(s) - 1):         #> look along the string, left to right
            if s[i:i + 2] in ("()", "[]", "{}"):  #> a matching pair side by side?
                s = s[:i] + s[i + 2:]       #> cross it out
                break                       #> and start looking again from the beginning
        else:                               #> went all the way along without finding a pair
            return s == ""                  #> balanced if nothing is left`,
    fast: py`
def balanced(s):                            #> take a string of brackets
    pairs = {")": "(", "]": "[", "}": "{"}  #> each closer and the opener it needs
    stack = []                              #> openers still waiting to be closed
    for ch in s:                            #> read the brackets left to right
        if ch in pairs:                     #> a closer?
            if not stack or stack.pop() != pairs[ch]:  #> no opener waiting, or the wrong kind?
                return False                #> not balanced
        else:                               #> an opener
            stack.append(ch)                #> put it on top of the pile
    return not stack                        #> balanced if nothing is left waiting`,
    demo: py`
print(balanced("{[()]}"))                   #> True
print(balanced("([)]"))                     #> False`,
    tests: [
      [['()'], true],
      [['()[]{}'], true],
      [['(]'], false],
      [['([)]'], false],
      [['{[]}'], true],
    ],
    gremlins: [
      ['an empty string', [''], true],
      ['only an opener', ['('], false],
      ['only a closer', [']'], false],
    ],
    setup: py`
def make_input(n):
    return "(" * (n // 2) + ")" * (n // 2)`,
    call: 'balanced(make_input(n))',
    target: 'O(n)',
    big: 10000,
    hints: [
      'Deeply nested brackets like `((((()))))` make the obvious way walk halfway along the string for every single pair it crosses out.',
      'The most recent unclosed opener is the one the next closer must match. “Most recent” is a stack.',
      'Push openers. On a closer, pop the top and check it’s the matching opener. At the end, the stack must be empty.',
    ],
    scale: {
      text:
        'Every code editor, compiler and browser does this to check your brackets as you type. Python’s own tokenizer keeps a stack of open brackets; that’s how it can tell you “' +
        "'('" +
        ' was never closed”.',
      real: {
        label: 'Python’s tokenizer (its bracket stack)',
        url: 'https://github.com/python/cpython/blob/main/Parser/lexer/lexer.c',
      },
    },
  },
  {
    id: 'warmer',
    st: 'stack',
    tier: 'boss',
    title: 'Days until warmer',
    lc: [739, 'daily-temperatures'],
    hook: 'For each day, how long until a warmer one?',
    md: 'For each day in `temps`, return how many days you’d wait for a warmer day (`0` if it never comes).',
    fn: 'wait_for_warmer',
    startWorks: true,
    start: py`
def wait_for_warmer(temps):                 #> take a temperature for each day
    answer = []                             #> days to wait, one per day
    for i in range(len(temps)):             #> for each day
        wait = 0                            #> assume no warmer day comes
        for j in range(i + 1, len(temps)):  #> look at the days after it
            if temps[j] > temps[i]:         #> warmer?
                wait = j - i                #> that's how long we'd wait
                break                       #> stop looking
        answer.append(wait)                 #> record it
    return answer                           #> one wait per day`,
    fast: py`
def wait_for_warmer(temps):                 #> take a temperature for each day
    answer = [0] * len(temps)               #> assume nobody gets a warmer day
    waiting = []                            #> days still waiting for a warmer one (a stack)
    for i, t in enumerate(temps):           #> walk through the days once
        while waiting and temps[waiting[-1]] < t:  #> today beats the most recent waiting day?
            j = waiting.pop()               #> that day's wait is over
            answer[j] = i - j               #> it waited this many days
        waiting.append(i)                   #> today starts waiting too
    return answer                           #> one wait per day`,
    demo: py`
temps = [73, 74, 75, 71, 69, 72, 76, 73]    #> a week of temperatures
show(temps, "temps")                        #> draw them
print(wait_for_warmer(temps))               #> [1, 1, 4, 2, 1, 1, 0, 0]`,
    tests: [
      [[[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]],
      [[[30, 40, 50, 60]], [1, 1, 1, 0]],
      [[[30, 60, 90]], [1, 1, 0]],
    ],
    gremlins: [
      ['just one day', [[50]], [0]],
      ['every day the same', [[70, 70, 70]], [0, 0, 0]],
      ['always colder', [[90, 80, 70]], [0, 0, 0]],
    ],
    setup: py`
def make_input(n):
    return list(range(n, 0, -1))`,
    call: 'wait_for_warmer(make_input(n))',
    target: 'O(n)',
    big: 100000,
    hints: [
      'When it keeps getting colder, every day is still waiting, and the obvious way rescans the whole future for each of them.',
      'Keep the days that are still waiting on a stack. A warm day can finish off several of them at once.',
      'For each day `i`: while the top waiting day is colder than today, pop it and set its answer to `i - j`. Then push `i`.',
    ],
    scale: {
      text: 'This “waiting line on a stack” is called a monotonic stack. Each day goes on the stack once and comes off once, so even 10 years of hourly readings take one quick pass.',
    },
  },
];
