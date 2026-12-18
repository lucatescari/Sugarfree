const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { reason } = require('../hooks/no-skip-checks.cjs');

const HOOK = path.join(__dirname, '..', 'hooks', 'no-skip-checks.cjs');

test('blocks commits that skip the hooks', () => {
  for (const command of [
    'git commit --no-verify -m "x"',
    'git commit -n -m x',
    'git commit -nm x',
    'git commit -am x --no-verify',
    'git -C repo commit --no-ver -m x',
    'npm test && git commit -n',
  ]) {
    assert.match(reason(command) || '', /--no-verify/, command);
  }
});

test('allows normal commits, even with -n or --no-verify inside the message', () => {
  for (const command of [
    'git commit -m "add -n flag"',
    'git commit -m "--no-verify is banned"',
    'git commit -F notes.txt',
    'git commit -Sabc -m x',
    'git status -n',
    'git commit -m x -- -n',
  ]) {
    assert.strictEqual(reason(command), null, command);
  }
});

test('blocks eslint suppression flags but not pruning', () => {
  assert.match(reason('npx eslint . --suppress-all'), /suppression/);
  assert.match(reason('eslint --suppress-rule=no-console src'), /suppression/);
  assert.strictEqual(reason('eslint --prune-suppressions'), null);
});

function run(dir, command) {
  return spawnSync('node', [HOOK], {
    input: JSON.stringify({ cwd: dir, tool_input: { command } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: '' },
  });
}

test('only acts in a project where sugarfree is set up', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sugarfree-'));
  fs.mkdirSync(path.join(dir, '.git'));
  assert.strictEqual(run(dir, 'git commit -n').status, 0);

  fs.mkdirSync(path.join(dir, '.claude/rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude/rules/sugarfree.md'), 'rules');
  const blocked = run(dir, 'git commit -n');
  assert.strictEqual(blocked.status, 2);
  assert.match(blocked.stderr.toString(), /^sugarfree: git commit with --no-verify/);
  assert.strictEqual(run(dir, 'git commit -m ok').status, 0);
});
