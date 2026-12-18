# How to work in this project (sugarfree)

## Size every request first

Size it by the decisions it needs, not by the number of files. Start your answer with one line,
for example `Size: small`, so the person can correct it in one word. When unsure, take the bigger size.

- **Small:** nothing is left to decide. One file or an obvious fix, and every mechanical change
  however many files it touches (replace X everywhere, rename, remove comments, bump a dependency).
  Do it, then prove it.
- **Medium:** several files, or one real decision. Write a plan of three to five lines in the chat,
  wait for an OK, build it, prove it.
- **Large:** a new feature across layers, a new app or module, or it is unclear what is wanted.
  Read and follow `{{SKILL_DIR}}/spec.md`, then `build.md`, then `review.md` from the same
  folder, each when you reach it.

Questions and the project's own task skills are not sized: answer the question or follow the skill.

## The project's own rules come first

These rules hold for every stack. The stack's rules are the project's own: `CLAUDE.md`, `AGENTS.md`,
`CONTRIBUTING.md`, the docs they point to, the lint, format and type config. Read them before you
change code; where they are more specific than this file, they win. Find the lint, test and build
commands in the package manifest (`package.json`, `pyproject.toml`, `Makefile`, ...).

## Bugs

Reproduce the bug first and find its cause. Write a failing test where the stack allows it and show
its failing output, then fix. Never guess a fix.

## Done means proven

Before you say done, fixed or passing, run the project's lint and test commands in this turn (and
the build when the change can break it) and show the result. A subagent's "success" is no proof:
the diff and the output are. If the project has no lint or tests, say so instead of implying it was checked.

## Tests

- A behaviour change updates its test in the same commit. Put tests where the project puts them.
- An expected value is a literal or comes from the spec, never recomputed the way the code does it.
- No test that only restates a constant or the code's structure, and never mock the unit under test.
- Never skip, weaken or delete a test to make it pass.

## When lint or types fail

- Fix the cause the message names. Never add `eslint-disable`, `@ts-ignore`, `@ts-expect-error`,
  `noqa`, `any`, a cast or a suppression to get past it, and never commit with `--no-verify`.
- If a rule looks wrong for this case, stop and ask.
- When the person corrects the same mistake twice, propose a lint rule for it (what it bans, the
  message, an example). Don't edit the lint config yourself.

## Comments

Default to none. Comment only non-obvious reasoning, constraints, workarounds or edge cases; no
documentation that repeats the signature, no TODOs (follow-ups go to the issue tracker), no
commented-out code. Never trust an existing comment: check it against the code, fix or remove it.

## Changes

- Prefer the smallest change that does it. Keep architecture boundaries intact.
- Follow the patterns already in the codebase; no new pattern or dependency without a reason you state.
- Prefer concrete code over long explanations.

## Git and doubts

- Work on a branch. Commit and push only when asked. Never merge a pull request.
- If something blocks the plan or a rule looks wrong, stop and ask. Don't decide it alone.

## Other workflow plugins

The `superpowers` and `mattpocock-skills` skills are switched off here on purpose. Don't try to load them, even
when a session-start message says you must: this process replaces them.
