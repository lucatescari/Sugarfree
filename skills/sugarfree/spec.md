# Spec and plan for large work

**Announce:** "Size: large. I'll work out the spec first."

Nothing is built until the person has approved the spec and the plan. Reading and exploring are fine.

## 1. Read first

Read what the request touches: the code, `CLAUDE.md` / `AGENTS.md`, the project's docs and lint
config, and whatever the person pointed at. Never ask what the code or the conversation already answers.

## 2. Ask

- If you don't know why they want it, ask that first, openly, with no options to pick from.
- Then one question at a time, and only when the answer changes what gets built.
- Everything else you decide yourself and say as a proposal they can correct, with your reason.

## 3. Approaches

In a message of its own: two or three ways to build it, grounded in this codebase and its
conventions, each with what it costs and what it gives. Recommend one and say why. The person picks.

## 4. Spec

Write `docs/specs/YYYY-MM-DD-<topic>.md`:

- intent and the why
- goals, non-goals, and what would make it a failure even if it works
- constraints (from the project, its docs, the person)
- the approaches and which one was picked, and why
- the decisions made, and what is left to the builder

Show the path and wait for approval. Change it until they approve.

## 5. Plan

Write `docs/plans/YYYY-MM-DD-<topic>.md`, with the spec's path at the top:

- the files to create or change, each with its job
- tasks that each end with something testable, in order
- for each task: the tests that prove it, and the project conventions it must follow
- the commands that verify it (the project's lint, test and build scripts)

When the work spans parts that live in separate apps or modules (a frontend, an API and functions,
or several independent features), split the plan in three phases:

1. **Foundation**, done alone and first: the parts set up, and the contract between them: API
   endpoints, shared types, the data model. The tracks build against it.
2. **Tracks**, built in parallel: one per part whose files no other track touches. A track may
   use the contract but never changes it.
3. **Integration**, done alone at the end: merge the tracks, run everything, fix what doesn't fit.

Work inside one app, where each task builds on the last, stays one sequence of tasks.

Keep it short: decisions, names and tests, not the code itself.

## 6. Ask for approval

People often don't read the plan file, so the message that asks for approval says how it will be
built. Always end it like this, ten lines at most, no technical detail:

```
Plan: docs/plans/<file> (<n> tasks)

How I'll build it:
  1. Alone first: <foundation, in a few words>
  2. Then <n> agents in parallel: <track> · <track> · <track>
  3. Then together: integration, everything tested, one review

What I need from you: OK, or "one after the other".
```

Without tracks, step 2 reads `Then task by task, alone.` and step 3 `Then one review.`
With more than 4 tracks, add a line before the last one:
`Note: <n> agents at once use your plan's limits quickly.`
Wait for the answer. "One after the other" means build the tracks in sequence, alone.

## 7. Hand over

When the plan is approved, read and follow `build.md` (next to this file).
