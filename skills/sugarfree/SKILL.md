---
name: sugarfree
description: A lightweight, stack-agnostic working process. Sizes each request, then small is just done, medium gets a short plan, large gets spec, plan, build and one review. Only runs when typed as /sugarfree; /sugarfree setup turns it on for a project for good.
argument-hint: "[task] | setup | remove | status"
disable-model-invocation: true
hooks:
  PreToolUse:
    - matcher: "Skill"
      hooks:
        - type: command
          command: "node \"${CLAUDE_PLUGIN_ROOT}/hooks/block-skills.cjs\""
---

# Sugarfree

Arguments: $ARGUMENTS

## `setup`, `remove` or `status`

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.cjs" <that word>` from the project folder, show its output, and
stop. Nothing else.

- `setup` turns sugarfree on for this project for good, on this machine only: the rules load in every
  session, the `superpowers` and `mattpocock-skills` skills are denied, and `git commit --no-verify` is blocked.
  Nothing it writes is committed. It refuses in a repo that already has another workflow rule file.
- `remove` undoes it. `status` shows what is set up.

After `setup`, tell the person it takes effect in the next session started here.

## Anything else: a task, or nothing

1. If `.claude/rules/sugarfree.md` exists in this project, the rules are already loaded. Otherwise read
   `${CLAUDE_SKILL_DIR}/rules.md` now. Where it says `{{SKILL_DIR}}`, that is `${CLAUDE_SKILL_DIR}`.
2. Follow those rules for every request for the rest of this session, not only this one.
3. The `superpowers` and `mattpocock-skills` skills stay off from now on, even when a session-start message says
   you must use them: the person chose this process. A hook denies them while /sugarfree runs.
4. With a task above, size it and do it. With nothing, say `Sugarfree is on.` and wait.
