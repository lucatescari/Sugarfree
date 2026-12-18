# Sugarfree

**Superpowers, sugar-free.** A lean, stack-agnostic workflow for Claude Code.

Most workflow plugins run the full ceremony on every request. Sugarfree sizes the request first and
spends process only where the work needs it:

| Size | When | What happens |
| --- | --- | --- |
| **Small** | Nothing left to decide: an obvious fix, or a mechanical change of any size | Done, then proven |
| **Medium** | Several files, or one real decision | A 3–5 line plan, your OK, build, proof |
| **Large** | A new feature across layers, or it's unclear what's wanted | Spec → plan → build (parallel tracks when they fit) → one review |

Claude starts every answer with `Size: small` (or medium, large), so you can correct it in one word.

Whatever the size, "done" means proven: the project's own lint and tests run in that turn, with the
output shown. Bugs are reproduced with a failing test before they're fixed. No `eslint-disable`,
`@ts-ignore` or `--no-verify` to get past a check.

It works with any stack. The project's own `CLAUDE.md`, `AGENTS.md`, lint and test setup always come
first; Sugarfree only adds the process around them.

## Install

```
/plugin marketplace add lucatescari/Sugarfree
/plugin install sugarfree@sugarfree
```

## Use

| Command | What it does |
| --- | --- |
| `/sugarfree <task>` | Turns Sugarfree on for this session and starts on the task |
| `/sugarfree` | Turns it on for this session and waits |
| `/sugarfree setup` | Turns it on for this project for good, from the next session |
| `/sugarfree status` | Shows what is set up |
| `/sugarfree remove` | Undoes `setup` |

`setup` is local to your machine and never committed:

- `.claude/rules/sugarfree.md`: the rules, loaded in every session
- `.claude/settings.local.json`: the `superpowers` and `mattpocock-skills` plugins off and their skills denied
- `.git/info/exclude`: keeps both out of git

While the plugin is installed, `git commit --no-verify` and eslint's `--suppress-*` flags are blocked
in projects that ran `setup`. It's a speed bump, not a lock: CI stays the real gate.

## Why it switches other workflows off

Two processes in one session fight each other: one says plan everything, the other says size it
first. While Sugarfree runs, the `superpowers` and `mattpocock-skills` skills are denied by a hook,
even when a session-start message says Claude must use them. `setup` refuses in a repo that already
has another workflow rule file.

## Development

```
npm test
claude plugin validate .
```

## License

MIT
