#!/usr/bin/env node
/**
 * PreToolUse on Bash, registered by the plugin's hooks.json: in a project where `/sugarfree setup`
 * ran (it has .claude/rules/sugarfree.md), block `git commit` that skips the hooks (`--no-verify`,
 * `-n`) and eslint's flags that add or move suppressions. Suppressions and skipped checks are a
 * human decision; `--prune-suppressions` only shrinks the file, so it stays allowed.
 * A speed bump, not a lock: CI stays the real gate.
 */

const fs = require('fs');
const path = require('path');

const SUPPRESSION_FLAGS = ['--suppress-all', '--suppress-rule', '--suppressions-location'];
// git global options that take a separate value: `git -C dir commit`.
const GIT_VALUE_OPTIONS = ['-C', '-c', '--git-dir', '--work-tree', '--namespace'];
// `git commit` short options whose value may follow in the same cluster or the next word.
const COMMIT_VALUE_SHORTS = 'mFCct';
// Short options with an optional value that is only ever attached (`-SKEYID`, `-uno`).
const COMMIT_ATTACHED_SHORTS = 'Su';
const COMMIT_VALUE_LONGS = [
  '--message',
  '--file',
  '--reuse-message',
  '--reedit-message',
  '--template',
  '--author',
];

/** Splits a command line into simple commands, each a list of words, honouring quotes. */
function commands(line) {
  const result = [[]];
  let word = null;
  let quote = null;
  const endWord = () => {
    if (word !== null) result[result.length - 1].push(word);
    word = null;
  };
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (quote) {
      if (char === quote) quote = null;
      else if (char === '\\' && quote === '"' && i + 1 < line.length) word += line[(i += 1)];
      else word += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      word = word ?? '';
    } else if (char === '\\' && i + 1 < line.length) {
      word = (word ?? '') + line[(i += 1)];
    } else if (/\s/.test(char) && char !== '\n') {
      endWord();
    } else if (';&|\n()'.includes(char)) {
      endWord();
      result.push([]);
    } else {
      word = (word ?? '') + char;
    }
  }
  endWord();
  return result.filter((words) => words.length > 0);
}

/** The words after `commit` when `words` is a `git commit` invocation, else null. */
function commitArgs(words) {
  const gitAt = words.findIndex((word) => word === 'git' || word.endsWith('/git'));
  if (gitAt === -1) return null;
  let i = gitAt + 1;
  while (i < words.length && words[i].startsWith('-')) {
    i += GIT_VALUE_OPTIONS.includes(words[i]) ? 2 : 1;
  }
  return words[i] === 'commit' ? words.slice(i + 1) : null;
}

/** Whether `git commit` arguments skip the hooks. */
function skipsVerify(args) {
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--') return false;
    if (arg.startsWith('--')) {
      if (arg.length > '--no-v'.length && '--no-verify'.startsWith(arg)) return true;
      if (COMMIT_VALUE_LONGS.includes(arg)) i += 1;
    } else if (arg.startsWith('-') && arg.length > 1) {
      for (let j = 1; j < arg.length; j += 1) {
        if (arg[j] === 'n') return true;
        if (COMMIT_VALUE_SHORTS.includes(arg[j])) {
          if (j === arg.length - 1) i += 1;
          break;
        }
        if (COMMIT_ATTACHED_SHORTS.includes(arg[j])) break;
      }
    }
  }
  return false;
}

function reason(command) {
  const parsed = commands(command);
  if (parsed.some((words) => skipsVerify(commitArgs(words) || []))) {
    return (
      'sugarfree: git commit with --no-verify or -n skips the project checks. ' +
      'Commit without it and fix what the checks report; skipping them is a human decision.'
    );
  }
  const suppressing = parsed.some((words) =>
    words.some((word) =>
      SUPPRESSION_FLAGS.some((flag) => word === flag || word.startsWith(`${flag}=`)),
    ),
  );
  if (suppressing) {
    return (
      'sugarfree: eslint suppression flags (--suppress-all, --suppress-rule, --suppressions-location) ' +
      'hide lint errors. Fix the cause each message names; suppressions are a human decision, so ask the user if a rule looks wrong.'
    );
  }
  return null;
}

/** Whether sugarfree is set up in the project the hook runs for. */
function isSetUp(input) {
  const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd;
  if (!dir) return false;
  for (let at = path.resolve(dir); ; at = path.dirname(at)) {
    if (fs.existsSync(path.join(at, '.claude/rules/sugarfree.md'))) return true;
    if (fs.existsSync(path.join(at, '.git')) || path.dirname(at) === at) return false;
  }
}

function main() {
  let input;
  try {
    input = JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    return 0;
  }
  const command = input.tool_input && input.tool_input.command;
  if (typeof command !== 'string' || !isSetUp(input)) return 0;
  const blocked = reason(command);
  if (!blocked) return 0;
  process.stderr.write(`${blocked}\n`);
  return 2;
}

if (require.main === module) {
  try {
    process.exitCode = main();
  } catch {
    process.exitCode = 0;
  }
}

module.exports = { reason };
