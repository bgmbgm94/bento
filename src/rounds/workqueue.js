// The “Fault-Tolerant Work Queue” round (see src/rounds.js for the format; scripts/check-rounds.mjs runs it in real Python).
const py = String.raw;

export default {
  id: 'workqueue',
  title: 'Fault-Tolerant Work Queue',
  loop: 'openai',
  where:
    'Reported in OpenAI coding rounds (Dec 2026): reserve, complete, fail and a dead-letter queue, then task dependencies; one candidate had 7 given unit tests that all had to pass. This version is written fresh in the same style.',
  mins: 60,
  hook: 'Hand tasks to workers that can fail, crash or go silent, and never lose one.',
  basics: [
    {
      t: 'First in, first out',
      md: 'A queue hands out the oldest item first. `collections.deque` takes from the front in one step.',
    },
    {
      t: 'One dict of task → state',
      md: 'Every move changes a task’s state. Keep it in one place and `status()` is a single lookup.',
    },
    {
      t: 'Safe to repeat',
      md: 'Messages arrive twice or late. A system that refuses a repeat calmly stays correct.',
      idea: 'idem',
    },
    {
      t: 'Leases',
      md: 'You can’t tell a dead worker from a slow one, so a reservation runs out by itself, and whoever held it has to ask again.',
    },
    {
      t: 'Dependencies are a graph',
      md: 'Tasks that need other tasks form a graph. Failure spreads along it, like the infection.',
    },
  ],
  start: py`from collections import deque                #> a line you take from the front of, fast


class WorkQueue:                             #> hands tasks out to workers
    def __init__(self):                      #> a new, empty queue
        pass  # your code here               #> your code goes here

    def add(self, task):                     #> put a task in line
        pass  # your code here               #> your code goes here

    def reserve(self, worker):               #> give a worker the task that waited longest
        pass  # your code here               #> your code goes here

    def complete(self, task):                #> the worker finished it
        pass  # your code here               #> your code goes here

    def status(self, task):                  #> waiting, reserved or done?
        pass  # your code here               #> your code goes here`,
  parts: [
    {
      t: 'Reserve and complete',
      skills: ['class', 'dict'],
      goal: 'Hand tasks to workers, oldest first, and mark them done.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'A line of tasks (`deque`, oldest at the front) and a dict from each task to its state.',
        },
        {
          who: 'bento',
          m: 'add',
          note: 'Puts the task at the back of the line and marks it `"waiting"`.',
        },
        {
          who: 'you',
          m: 'reserve',
          skill: 'list',
          note: 'Give the worker the task that waited longest, and mark it `"reserved"`. If nothing is waiting, give back `None`.',
          nudge:
            'Look at `add()`: new tasks go to the **back** of `self.waiting`. So the oldest is at the front: `self.waiting.popleft()`.',
        },
        {
          who: 'bento',
          m: 'complete',
          note: 'Only a reserved task can be completed. Anything else gets `False`, so a repeated message can’t break the queue.',
        },
        {
          who: 'you',
          m: 'status',
          skill: 'dict',
          note: 'Say what state a task is in, or `None` for a task it’s never seen.',
          nudge: '`self.state` already knows. `.get(task)` gives `None` when the task isn’t there.',
        },
      ],
      md: 'Build `WorkQueue()` to hand tasks to workers. `add(task)` puts a task in line. `reserve(worker)` hands out the task that has waited longest, or `None` if there’s nothing to hand out; a reserved task isn’t handed out again. `complete(task)` marks it done and returns `True`, or returns `False` if the task isn’t reserved right now. `status(task)` returns `"waiting"`, `"reserved"` or `"done"` (`None` for a task it’s never seen).',
      api: ['add(task)', 'reserve(worker)', 'complete(task)', 'status(task)'],
      think: [
        {
          q: 'What gives you “the one that waited longest” quickly?',
          a: ['A list, taking from the front with pop(0)', 'A deque, with popleft()', 'A set'],
          ok: 1,
          why: 'First in, first out is a queue. `list.pop(0)` works but shifts every other item each time; `deque.popleft()` takes from the front in one step. A set has no order at all.',
        },
        {
          q: 'How do you know whether a task is waiting, reserved or done?',
          a: ['Search the queue each time', 'Keep a dict from task to its state'],
          ok: 1,
          why: 'One dict of task → state, updated on every move, makes `status()` and “is it reserved?” one lookup each. Most of these rounds come down to two questions: what state does each thing have, and what changes it?',
        },
        {
          q: 'Why does `complete()` return `False` instead of crashing?',
          a: [
            'It’s less code',
            'Workers send repeated or out-of-date messages, and the queue must stay correct',
          ],
          ok: 1,
          why: 'A real worker can say “done” twice (it retried) or for a task it no longer owns. Refusing calmly keeps the queue consistent. That’s the first step into failures, which the next three parts are all about.',
        },
      ],
      hints: [
        'In `__init__`: `self.waiting = deque()` and `self.state = {}`.',
        '`reserve`: if `self.waiting` is empty return `None`; otherwise `popleft()`, set its state to `"reserved"` and return it.',
        '`complete`: only if `self.state.get(task) == "reserved"`; set `"done"` and return `True`.',
      ],
      solution: py`from collections import deque


class WorkQueue:
    def __init__(self):
        self.waiting = deque()
        self.state = {}

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"

    def reserve(self, worker):
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        return task

    def complete(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.state[task] = "done"
        return True

    def status(self, task):
        return self.state.get(task)`,
      checks: [
        [
          'tasks come out oldest first',
          py`q = WorkQueue()
q.add("a"); q.add("b")
assert q.reserve("w1") == "a", "the first task added is reserved first"
assert q.reserve("w2") == "b"`,
        ],
        [
          'an empty queue gives None',
          py`q = WorkQueue()
assert q.reserve("w1") is None`,
        ],
        [
          'a reserved task isn’t handed out twice',
          py`q = WorkQueue()
q.add("a")
assert q.reserve("w1") == "a"
assert q.reserve("w2") is None, "a is already being worked on"`,
        ],
        [
          'complete marks it done',
          py`q = WorkQueue()
q.add("a")
q.reserve("w1")
assert q.complete("a") is True
assert q.status("a") == "done", f"status: {q.status('a')}"`,
        ],
        [
          'you can only complete a reserved task',
          py`q = WorkQueue()
q.add("a")
assert q.complete("a") is False, "a was never reserved"
q.reserve("w1"); q.complete("a")
assert q.complete("a") is False, "a is already done"
assert q.complete("nope") is False, "an unknown task"`,
        ],
        [
          'status follows the task',
          py`q = WorkQueue()
q.add("a")
assert q.status("a") == "waiting"
q.reserve("w1")
assert q.status("a") == "reserved"`,
        ],
      ],
    },
    {
      t: 'Failures and dead letters',
      skills: ['condition', 'dict'],
      goal: 'Failed tasks are retried, and after too many failures they’re set aside.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'Adds `max_attempts`, a failure count per task, and the dead-letter list.',
        },
        { who: 'bento', m: 'add', note: 'Also starts the task’s failure count at 0.' },
        {
          who: 'you',
          m: 'fail',
          skill: 'condition',
          note: 'Only a reserved task can fail. Count the failure. At `max_attempts` it goes to the dead letters; otherwise to the back of the line.',
          nudge:
            'Add 1 to `self.attempts[task]`. If it reached `self.max_attempts`: state `"dead"` and `self.dead_letters.append(task)`. Otherwise: `"waiting"` and `self.waiting.append(task)`.',
        },
        {
          who: 'you',
          m: 'dead',
          skill: 'list',
          note: 'The dead tasks, in the order they died.',
          nudge: 'Hand back a copy, so nobody can change yours: `list(self.dead_letters)`.',
        },
      ],
      md: 'Add `fail(task)`: the worker couldn’t finish, so the task goes to the **back** of the line to be tried again. `WorkQueue(max_attempts=3)`: once a task has failed `max_attempts` times it isn’t retried any more and goes to the **dead-letter queue**. `dead()` returns the dead tasks in the order they died, and their status is `"dead"`. `fail()` returns `False` for a task that isn’t reserved.',
      api: ['WorkQueue(max_attempts=3)', 'fail(task)', 'dead()'],
      think: [
        {
          q: 'Why not retry a failing task forever?',
          a: ['Retries are free', 'One broken task would keep coming back and crowd out the rest'],
          ok: 1,
          why: 'A task that crashes every time never succeeds, and every retry ties up a worker (it’s called a *poison message*). After a few tries, park it in a dead-letter queue for a person to look at. Real queues (SQS, Kafka consumers, Celery) all do this.',
        },
        {
          q: 'What do you need to remember about each task now?',
          a: ['Its state', 'Its state and how many times it failed'],
          ok: 1,
          why: 'One more piece of state per task: an attempt count. Same pattern as Part 1; the dict just grows a field.',
        },
        {
          q: 'Why the back of the line and not the front?',
          a: ['So a failing task can’t block the healthy ones', 'It makes no difference'],
          ok: 0,
          why: 'At the front, a failed task is handed out again at once, fails again, and blocks the line. At the back, everything else gets a turn first. Real systems also wait a little longer between each retry (*retry jitter*).',
        },
      ],
      hints: [
        'Keep `self.attempts = {}` (0 when added) and `self.dead_letters = []`.',
        '`fail`: add 1 to the attempts; at `max_attempts` set `"dead"` and append to `dead_letters`, otherwise set `"waiting"` and `append` it to the back of `waiting`.',
        '`dead()` returns a copy: `list(self.dead_letters)`.',
      ],
      solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3):
        self.max_attempts = max_attempts
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.dead_letters = []

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0

    def reserve(self, worker):
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        return task

    def complete(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.state[task] = "done"
        return True

    def fail(self, task):
        if self.state.get(task) != "reserved":
            return False
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "dead"
            self.dead_letters.append(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task):
        return self.state.get(task)`,
      checks: [
        [
          'a failed task goes to the back of the line',
          py`q = WorkQueue()
q.add("a"); q.add("b")
q.reserve("w1")
assert q.fail("a") is True
assert q.status("a") == "waiting"
assert q.reserve("w1") == "b", "b was waiting longer"
assert q.reserve("w1") == "a", "a is retried after b"`,
        ],
        [
          'after max_attempts failures it’s dead',
          py`q = WorkQueue(max_attempts=2)
q.add("a")
q.reserve("w"); q.fail("a")
q.reserve("w"); q.fail("a")
assert q.status("a") == "dead", f"status: {q.status('a')}"
assert q.dead() == ["a"]
assert q.reserve("w") is None, "dead tasks never come back"`,
        ],
        [
          'dead letters keep the order they died in',
          py`q = WorkQueue(max_attempts=1)
q.add("a"); q.add("b")
q.reserve("w"); q.reserve("w")
q.fail("b"); q.fail("a")
assert q.dead() == ["b", "a"], f"{q.dead()}"`,
        ],
        [
          'the default is 3 attempts',
          py`q = WorkQueue()
q.add("a")
for k in range(2):
    q.reserve("w"); q.fail("a")
assert q.status("a") == "waiting", "2 failures: still retried"
q.reserve("w"); q.fail("a")
assert q.status("a") == "dead", "the 3rd failure kills it"`,
        ],
        [
          'you can only fail a reserved task',
          py`q = WorkQueue()
q.add("a")
assert q.fail("a") is False
assert q.dead() == []`,
        ],
      ],
    },
    {
      t: 'Workers that die mid-job',
      skills: ['dist', 'sort'],
      goal: 'A worker that goes silent loses its task when its lease runs out.',
      turns: [
        {
          who: 'bento',
          m: '__init__',
          note: 'Adds the lease length and a deadline for each reserved task.',
        },
        {
          who: 'bento',
          m: '_failed',
          note: 'Part 2’s failure rules, moved into one helper, so a lease that runs out can use them too.',
        },
        {
          who: 'you',
          m: '_expire',
          skill: 'dist',
          note: 'Every reservation whose deadline has passed (`deadline <= now`) counts as a failure, in the order the deadlines passed.',
          nudge:
            'Find the late ones: `[t for t, d in self.deadline.items() if d <= now]`, sort them by deadline, and call `self._failed(t)` for each. Do nothing without a lease.',
        },
        {
          who: 'you',
          m: 'reserve',
          skill: 'dist',
          note: 'Expire late leases first, then hand out a task as before. With a lease, its deadline is `now + self.lease`.',
          nudge:
            'First line: `self._expire(now)`. After taking the task: `if self.lease is not None: self.deadline[task] = now + self.lease`.',
        },
        {
          who: 'bento',
          m: 'complete',
          note: 'Expires late leases first; a completed task no longer has a deadline.',
        },
        { who: 'bento', m: 'fail', note: 'Expires late leases first, then uses `_failed`.' },
        {
          who: 'you',
          m: 'status',
          skill: 'dist',
          note: 'Expire late leases first, then answer as before.',
          nudge: 'Two lines: `self._expire(now)`, then `return self.state.get(task)`.',
        },
      ],
      md: 'A worker can crash while holding a task and never call `complete()` or `fail()`. Add `WorkQueue(max_attempts=3, lease=None)` and a `now` argument (seconds, default 0) to `reserve`, `complete`, `fail` and `status`. With a lease, a reservation made at time `t` runs out at `t + lease`. Whenever the queue is called with a `now` at or past a deadline, that reservation has run out: it counts as a failed attempt (back of the line, or dead). Tasks whose leases ran out go back in the order their deadlines passed. `complete()` after your lease ran out returns `False`. Without a lease, nothing runs out.',
      api: [
        'WorkQueue(max_attempts=3, lease=None)',
        'reserve(worker, now=0)',
        'complete(task, now=0)',
        'fail(task, now=0)',
        'status(task, now=0)',
      ],
      think: [
        {
          q: 'A worker took a task and went silent. How can the queue tell whether it crashed or is just slow?',
          a: ['Ask it', 'It can’t, so each reservation gets a deadline'],
          ok: 1,
          why: 'From outside, a dead worker and a slow one look the same: silence. You can’t know, so you decide: a reservation is a **lease** that runs out by itself. Everything that hands out work or locks across machines does this. “Commands that never get acknowledged” in the system design round is the same problem.',
        },
        {
          q: 'Do you need a timer running in the background to expire leases?',
          a: ['Yes', 'No: check deadlines whenever the queue is called, using now'],
          ok: 1,
          why: 'Expire lazily: every call knows the time, so check deadlines first, then do the work. No threads, and tests control time exactly. Passing `now` in instead of reading the clock is what makes time-based code testable.',
        },
        {
          q: 'The old worker wakes up and calls `complete()` after its lease ran out and someone else took the task. What should happen?',
          a: ['Accept it, the work is done', 'Refuse it: the task belongs to the new worker now'],
          ok: 1,
          why: 'Accepting it could mean the task runs twice, or the new worker’s result is thrown away. The safe answer is “your lease ran out, it isn’t yours any more”. Real systems number each lease (a *fencing token*) for exactly this.',
        },
      ],
      hints: [
        'Keep `self.deadline = {}`: task → when its lease runs out. Set it in `reserve` when there’s a lease.',
        'Write `_expire(now)`: find tasks with `deadline <= now`, sort them by deadline, and treat each like a failure (pull the failure code from Part 2 into a helper).',
        'Call `_expire(now)` first in `reserve`, `complete`, `fail` and `status`. Remove the deadline when a task completes or fails.',
      ],
      solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3, lease=None):
        self.max_attempts = max_attempts
        self.lease = lease
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.deadline = {}
        self.dead_letters = []

    def add(self, task):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0

    def _expire(self, now):
        if self.lease is None:
            return
        late = [t for t, d in self.deadline.items() if d <= now]
        late.sort(key=lambda t: self.deadline[t])
        for task in late:
            self._failed(task)

    def _failed(self, task):
        self.deadline.pop(task, None)
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "dead"
            self.dead_letters.append(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)

    def reserve(self, worker, now=0):
        self._expire(now)
        if not self.waiting:
            return None
        task = self.waiting.popleft()
        self.state[task] = "reserved"
        if self.lease is not None:
            self.deadline[task] = now + self.lease
        return task

    def complete(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self.deadline.pop(task, None)
        self.state[task] = "done"
        return True

    def fail(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self._failed(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task, now=0):
        self._expire(now)
        return self.state.get(task)`,
      checks: [
        [
          'without a lease nothing expires',
          py`q = WorkQueue()
q.add("a")
q.reserve("w", now=0)
assert q.status("a", now=10**9) == "reserved"`,
        ],
        [
          'a lease that runs out puts the task back',
          py`q = WorkQueue(lease=30)
q.add("a")
q.reserve("w1", now=0)
assert q.reserve("w2", now=29) is None, "w1 still has it at 29s"
assert q.reserve("w2", now=30) == "a", "the lease ran out at 30s: w2 gets it"`,
        ],
        [
          'a worker that comes back too late can’t complete',
          py`q = WorkQueue(lease=30)
q.add("a")
q.reserve("w1", now=0)
q.reserve("w2", now=31)
assert q.complete("a", now=40) is True, "w2 holds the current reservation"
q2 = WorkQueue(lease=30)
q2.add("b")
q2.reserve("w1", now=0)
assert q2.complete("b", now=45) is False, "w1's lease ran out at 30s"
assert q2.status("b", now=45) == "waiting"`,
        ],
        [
          'an expired lease counts as a failed attempt',
          py`q = WorkQueue(max_attempts=2, lease=10)
q.add("a")
q.reserve("w", now=0)
q.reserve("w", now=10)
assert q.status("a", now=20) == "dead", "two leases ran out: two attempts"
assert q.dead() == ["a"]`,
        ],
        [
          'tasks whose leases ran out go back in the order they ran out',
          py`q = WorkQueue(lease=10)
q.add("a"); q.add("b")
q.reserve("w1", now=5)
q.reserve("w2", now=0)
assert q.reserve("w3", now=100) == "b", "b ran out at 10s, before a at 15s"
assert q.reserve("w3", now=100) == "a"`,
        ],
      ],
    },
    {
      t: 'Dependencies',
      skills: ['graph', 'recursion'],
      goal: 'Some tasks have to wait for others, and when one dies, the ones that need it die too.',
      turns: [
        { who: 'bento', m: '__init__', note: 'Adds what each task needs (`self.needs`).' },
        {
          who: 'bento',
          m: 'add',
          note: 'Remembers what the task needs. If one of those already died, this one is dead straight away.',
        },
        {
          who: 'you',
          m: '_ready',
          skill: 'graph',
          note: 'A task is ready when every task it needs is done.',
          nudge:
            '`all(...)` is `True` when every item is: `all(self.state.get(d) == "done" for d in self.needs[task])`.',
        },
        {
          who: 'you',
          m: '_bury',
          skill: 'recursion',
          note: 'Mark the task dead and add it to the dead letters, then bury every waiting task that needs it.',
          nudge:
            'Stop if it’s already dead. Remove it from `self.waiting` if it’s there. Then loop over `self.needs.items()` and call `self._bury(other)` for each waiting task that needs this one.',
        },
        {
          who: 'bento',
          m: '_failed',
          note: 'At `max_attempts` it now calls `_bury`, so the tasks that need it die too.',
        },
        {
          who: 'you',
          m: 'reserve',
          skill: 'loop',
          note: 'Hand out the first task in line that’s ready, skipping blocked ones.',
          nudge:
            'Loop over `self.waiting` and take the first one where `self._ready(task)`. Remove it with `self.waiting.remove(task)`.',
        },
        { who: 'bento', m: 'status', note: 'A waiting task that isn’t ready says `"blocked"`.' },
      ],
      md: '`add(task, after=[...])`: the task can’t be reserved until every task in `after` is done, and while it waits for them its status is `"blocked"`. `reserve()` hands out the longest-waiting task that’s **ready**, skipping blocked ones. If a task dies, every task that needs it (directly or through others) dies too, in that order; a task added after something it needs has died is dead straight away. Leases still work.',
      api: ['add(task, after=[...])', 'status → "blocked"'],
      think: [
        {
          q: 'A blocked task is at the front of the line. What should `reserve()` do?',
          a: ['Wait until it’s ready', 'Skip it and hand out the next ready task'],
          ok: 1,
          why: 'Waiting would stall every worker behind one task. Skip the blocked ones; everything that’s ready keeps its place in line.',
        },
        {
          q: 'Task a dies. b needs a, and c needs b. What happens to c?',
          a: ['Nothing, it only needs b', 'It dies too, because b can never finish'],
          ok: 1,
          why: 'Dependencies form a graph, and death spreads along it, like the infection in the other round. Walk from the dead task to everything that needs it, directly or not: a depth-first walk. Build systems and course prerequisites are the same graph read the other way (*topological order*).',
        },
        {
          q: 'How do you know a task is ready?',
          a: ['Every task in after is done', 'It’s at the front of the line'],
          ok: 0,
          why: 'Ready means all its needs are done. Checking that on every `reserve` is simple and fine at this size. If they ask you to scale it, keep a count of unmet needs per task and lower it as each one finishes (*Kahn’s algorithm*).',
        },
      ],
      hints: [
        'Keep `self.needs = {}`: task → list of tasks it needs. A task is ready when `all(self.state.get(d) == "done" for d in self.needs[task])`.',
        '`reserve`: loop over `self.waiting` and take the first ready task (`self.waiting.remove(task)`).',
        'Write `_bury(task)`: mark it dead, add it to `dead_letters`, then `_bury` every waiting task whose needs include it. Call it where Part 2 marked a task dead, and in `add` when a need is already dead.',
      ],
      solution: py`from collections import deque


class WorkQueue:
    def __init__(self, max_attempts=3, lease=None):
        self.max_attempts = max_attempts
        self.lease = lease
        self.waiting = deque()
        self.state = {}
        self.attempts = {}
        self.deadline = {}
        self.needs = {}
        self.dead_letters = []

    def add(self, task, after=()):
        self.waiting.append(task)
        self.state[task] = "waiting"
        self.attempts[task] = 0
        self.needs[task] = list(after)
        if any(self.state.get(d) == "dead" for d in after):
            self._bury(task)

    def _ready(self, task):
        return all(self.state.get(d) == "done" for d in self.needs[task])

    def _expire(self, now):
        if self.lease is None:
            return
        late = [t for t, d in self.deadline.items() if d <= now]
        late.sort(key=lambda t: self.deadline[t])
        for task in late:
            self._failed(task)

    def _bury(self, task):
        if self.state.get(task) == "dead":
            return
        if task in self.waiting:
            self.waiting.remove(task)
        self.state[task] = "dead"
        self.dead_letters.append(task)
        for other, needs in self.needs.items():
            if task in needs and self.state.get(other) == "waiting":
                self._bury(other)

    def _failed(self, task):
        self.deadline.pop(task, None)
        self.attempts[task] += 1
        if self.attempts[task] >= self.max_attempts:
            self.state[task] = "reserved"
            self._bury(task)
        else:
            self.state[task] = "waiting"
            self.waiting.append(task)

    def reserve(self, worker, now=0):
        self._expire(now)
        for task in self.waiting:
            if self._ready(task):
                self.waiting.remove(task)
                self.state[task] = "reserved"
                if self.lease is not None:
                    self.deadline[task] = now + self.lease
                return task
        return None

    def complete(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self.deadline.pop(task, None)
        self.state[task] = "done"
        return True

    def fail(self, task, now=0):
        self._expire(now)
        if self.state.get(task) != "reserved":
            return False
        self._failed(task)
        return True

    def dead(self):
        return list(self.dead_letters)

    def status(self, task, now=0):
        self._expire(now)
        s = self.state.get(task)
        if s == "waiting" and not self._ready(task):
            return "blocked"
        return s`,
      checks: [
        [
          'a task waits for the tasks it needs',
          py`q = WorkQueue()
q.add("build"); q.add("deploy", after=["build"])
assert q.status("deploy") == "blocked"
assert q.reserve("w") == "build"
assert q.reserve("w") is None, "deploy needs build to be done first"
q.complete("build")
assert q.reserve("w") == "deploy"`,
        ],
        [
          'a ready task can jump ahead of a blocked one',
          py`q = WorkQueue()
q.add("a"); q.add("b", after=["a"]); q.add("c")
assert q.reserve("w") == "a"
assert q.reserve("w") == "c", "b is blocked, so c goes first"`,
        ],
        [
          'it needs all of them',
          py`q = WorkQueue()
q.add("x"); q.add("y"); q.add("z", after=["x", "y"])
q.reserve("w"); q.complete("x")
assert q.status("z") == "blocked", "y isn't done yet"
q.reserve("w"); q.complete("y")
assert q.status("z") == "waiting"`,
        ],
        [
          'when a task dies, the tasks that need it die too',
          py`q = WorkQueue(max_attempts=1)
q.add("a"); q.add("b", after=["a"]); q.add("c", after=["b"]); q.add("d")
q.reserve("w"); q.fail("a")
assert q.dead() == ["a", "b", "c"], f"{q.dead()}"
assert q.reserve("w") == "d"`,
        ],
        [
          'adding a task that needs a dead one: dead straight away',
          py`q = WorkQueue(max_attempts=1)
q.add("a"); q.reserve("w"); q.fail("a")
q.add("b", after=["a"])
assert q.status("b") == "dead"
assert q.dead() == ["a", "b"]`,
        ],
        [
          'leases still work with dependencies',
          py`q = WorkQueue(lease=10)
q.add("a"); q.add("b", after=["a"])
q.reserve("w1", now=0)
assert q.reserve("w2", now=10) == "a", "a's lease ran out, so a is handed out again"
q.complete("a", now=12)
assert q.reserve("w2", now=12) == "b"`,
        ],
      ],
    },
  ],
};
