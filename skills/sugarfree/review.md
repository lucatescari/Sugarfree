# Review the branch

**Announce:** "Reviewing the branch before the pull request."

## 1. Dispatch one fresh reviewer

Start one subagent on the most capable model, named explicitly (`opus`). Tell it not to use any
`superpowers` or `mattpocock-skills` skill. Give it file paths, not pasted text:

- the range: `git merge-base <base branch> HEAD`..`HEAD`
- the spec and the plan
- the review sources: `CLAUDE.md`, `AGENTS.md`, the project's docs and lint config, where they exist

Ask it to check the tests on the branch too, as an important finding each time: a test that
passes whether the code is right or wrong protects nothing.

- an expected value that recomputes the result the way the code does, instead of a literal or a
  value from the spec
- an assertion that only restates an exported constant or the code's structure
- the unit under test mocked, so the assertion checks the mock
- a test weakened, skipped or deleted on the branch without a reason in the spec or the commit

Ask it for findings ranked by severity (critical, important, minor), each with file, line, what goes
wrong for someone using the software, and why. It changes nothing.

## 2. Sort and fix

- Judge each finding by what a user would get if it shipped, not by the reviewer's label.
- Fix the critical and important ones. Each fix gets a test that failed first where the stack allows it.
- Don't fix minors unasked: list them for the person.

## 3. Prove and hand over

Run the project's full lint, test and build and show the result. Then report:

- what was built, with the spec and plan paths
- what was fixed after the review
- the minors you left, and any decision you made that the person should check

Commit. Push or open a pull request only when asked, and never merge it.
