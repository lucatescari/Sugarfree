# Build an approved plan

**Announce:** "Building the plan <path>."

## Before the first task

- Read the plan and the spec it names.
- Work on a branch, never on `main` or `dev` directly. Create one if needed.
- The ledger is `.sugarfree/work/<plan file name>/progress.md`. Keep it out of git without touching the
  project's `.gitignore`: add `.sugarfree/` to `.git/info/exclude` if it isn't there. If the ledger
  exists, read it: tasks marked done are done, their commits are in `git log`. Continue with the
  first open task. If not, create it with the plan's path on the first line.

## Each task

1. Read the task again from the plan, not from memory.
2. Bug fixes and logic (state, domain code, services): write the test first, run it and show its
   failing output before you change the code. A test that passes before the change tests nothing.
   Expected values are literals or come from the spec, never recomputed the way the code does it.
   UI components get their test file beside them, written with the component.
3. Build it, following the project conventions the task names.
4. Run the project's lint and tests (and the build when the task can break it) and read the output.
5. Commit, then add one line to the ledger: `Task N: done (<commit>, <command> passed)`.

## Tracks

When the plan has tracks and the person didn't ask for one after the other:

1. Build the foundation yourself, task by task, and commit it.
2. Start one subagent per track at the same time, each in its own git worktree (the Agent tool's
   worktree isolation), branched from the foundation commit. Give it the plan's path, its track's
   tasks, the conventions and the rules of "Each task" above. Tell it not to use any `superpowers` or
   `mattpocock-skills` skill. It commits per task in its worktree and must not touch the contract or another
   track's files.
3. When they are back, check each track yourself: its diff, and its lint and test output run again
   by you. Then merge the track branches one by one; root files (`package.json`, the lock file)
   are merged by hand and installed once.
4. Do the integration tasks, then go on as below.

Record each track in the ledger: `Track <name>: <branch>, started` and `merged (<commit>)`.

## Subagents and models

Without tracks, work through the tasks yourself; hand a task to a subagent only when it is clearly
independent of the others. Every subagent gets its model named explicitly, by kind of work:

- `haiku`: mechanical work with a given pattern: renames, bulk edits, gathering information
- `sonnet`: normal building with tests: a page, a service, an endpoint, a track
- `opus`: judgement: the final review, an architecture question, a bug without a clear cause

A subagent's "done" is no proof: check its diff and its test output yourself.

## Stop and ask

Stop and ask before anything destructive, any push, or when the plan no longer fits what you find.
Don't make the call alone.

## When all tasks are done

Run the full lint, test and build once more, then read and follow `review.md` (next to this file).
