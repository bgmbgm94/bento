# "Lessons remember you": A/B, 3 Dec 2026

Does adding what Bento knows about the learner (`src/learner.js` → `buildPrompt`'s `learner`) to lesson prompts change
lesson quality? Same day, same models, same graders; the only difference is the note.

- **A**: no note (a fresh learner).
- **B**: `--learner`: a learner shaky on recursion and distributed systems (from the Work Queue round); later lessons
  also carry "recently asked".
- Six lessons per model (`scripts/bench-ai.mjs`), graded blind by Claude Sonnet and Codex. Gemini Flash, the usual
  second grader, wasn't available on the account that day, so this isn't compared with `baseline.json` (graded by
  Sonnet and Gemini Flash).

| Model | Structure A → B | Quality A → B |
|---|---|---|
| `claude:sonnet` | 100 → 99 | 82 → 83 |
| `codex:default` | 100 → 99 | 84 → 85 |
| `copilot:auto` | 100 → 98 | 76 → 76 |
| `claude:haiku` | 90 → 93 | 68 → 66 |

Per lesson the swings run both ways (about ±5, Haiku −7 to +11), which is one-sample noise. On the recursion lesson,
written for a learner shaky on recursion, the graders' issues were about the pictures, not anything the note changed.
None of the 48 lessons mentions the note (no "shaky", "_bury", "Work Queue", "you struggled", "recently asked").

Verdict: no model got worse beyond the 8-point margin. Shipped.

Run again: `node scripts/bench-ai.mjs --models … --no-judge --out <A>` then the same with `--learner --out <B>`, then
`--judge <dir>/ai-<day>.json --judges claude:sonnet,codex:default --out <dir>` for each.
