const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, execSync } = require('child_process');

const SETUP = path.join(__dirname, '..', 'scripts', 'setup.cjs');
const SKILL_DIR = path.join(__dirname, '..', 'skills', 'sugarfree');

function repo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sugarfree-'));
  execSync('git init -q', { cwd: dir });
  return fs.realpathSync(dir);
}

function setup(dir, word) {
  return spawnSync('node', [SETUP, word], { cwd: dir, env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });
}

const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');

test('setup writes the rules with the skill folder filled in', () => {
  const dir = repo();
  const result = setup(dir, 'setup');
  assert.strictEqual(result.status, 0, result.stdout.toString());
  const rules = read(dir, '.claude/rules/sugarfree.md');
  assert.ok(rules.includes(`\`${SKILL_DIR}/spec.md\``));
  assert.ok(!rules.includes('{{SKILL_DIR}}'));
});

test('setup turns the other workflows off, locally', () => {
  const dir = repo();
  setup(dir, 'setup');
  const settings = JSON.parse(read(dir, '.claude/settings.local.json'));
  assert.strictEqual(settings.enabledPlugins['superpowers@claude-plugins-official'], false);
  assert.ok(settings.permissions.deny.includes('Skill(brainstorming)'));
  assert.ok(settings.permissions.deny.includes('Skill(grill-me)'));
  assert.strictEqual(settings.hooks, undefined);
  assert.match(read(dir, '.git/info/exclude'), /# sugarfree \(local only\)\n\.claude\/rules\/sugarfree\.md\n/);
});

test('install is an alias of setup, an unknown word fails', () => {
  const dir = repo();
  assert.strictEqual(setup(dir, 'install').status, 0);
  assert.ok(fs.existsSync(path.join(dir, '.claude/rules/sugarfree.md')));
  const bad = setup(dir, 'bogus');
  assert.strictEqual(bad.status, 1);
  assert.match(bad.stdout.toString(), /^Usage:/);
});

test('remove undoes setup and keeps what was there before', () => {
  const dir = repo();
  fs.mkdirSync(path.join(dir, '.claude'));
  fs.writeFileSync(path.join(dir, '.claude/settings.local.json'), '{"permissions":{"deny":["Bash(rm *)"]}}\n');
  fs.writeFileSync(path.join(dir, '.git/info/exclude'), 'mine.txt\n.claude/settings.local.json\n');
  setup(dir, 'setup');
  setup(dir, 'remove');
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/sugarfree.md')));
  assert.deepStrictEqual(JSON.parse(read(dir, '.claude/settings.local.json')), {
    permissions: { deny: ['Bash(rm *)'] },
  });
  assert.strictEqual(read(dir, '.git/info/exclude'), 'mine.txt\n.claude/settings.local.json\n');
});

test('refresh rewrites an outdated rule file and leaves other projects alone', () => {
  const dir = repo();
  assert.strictEqual(setup(dir, 'refresh').status, 0);
  assert.ok(!fs.existsSync(path.join(dir, '.claude/rules/sugarfree.md')));
  setup(dir, 'setup');
  fs.writeFileSync(path.join(dir, '.claude/rules/sugarfree.md'), 'old');
  setup(dir, 'refresh');
  assert.ok(read(dir, '.claude/rules/sugarfree.md').includes(`\`${SKILL_DIR}/spec.md\``));
});

test('setup refuses next to another workflow rule file', () => {
  const dir = repo();
  fs.mkdirSync(path.join(dir, '.claude/rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude/rules/team-workflow.md'), 'x');
  const result = setup(dir, 'setup');
  assert.strictEqual(result.status, 1);
  assert.match(result.stdout.toString(), /^Refused: .*team-workflow\.md/);
});
