#!/usr/bin/env node
// `node setup.cjs setup|remove|status|refresh` in a project: turns sugarfree on for it, locally only.
// setup: writes the rules to .claude/rules/sugarfree.md (Claude Code follows neither a symlink nor
// an @import there, so it is a copy, with {{SKILL_DIR}} filled in), turns the blocked plugins off
// and denies their skills in .claude/settings.local.json, and keeps all of it out of git through
// .git/info/exclude. The plugin's own Bash hook blocks `git commit --no-verify` wherever the rule
// file exists. remove undoes exactly that. refresh (run by the plugin at session start) rewrites
// an outdated rule file, e.g. after a plugin update moved the plugin folder. Nothing is committed.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { PLUGINS, SKILLS } = require('../hooks/blocklist.cjs');

const SKILL_DIR = path.join(__dirname, '..', 'skills', 'sugarfree');
const RULE = '.claude/rules/sugarfree.md';
const MARKER = '# sugarfree (local only)';
const EXCLUDES = [RULE, '.claude/settings.local.json', '.sugarfree/'];

function gitRoot(dir) {
  try {
    return execSync('git rev-parse --show-toplevel', { cwd: dir, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function rules() {
  return fs.readFileSync(path.join(SKILL_DIR, 'rules.md'), 'utf8').replaceAll('{{SKILL_DIR}}', SKILL_DIR);
}

function readJson(file) {
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function strip(settings) {
  const denies = new Set(SKILLS.map((s) => `Skill(${s})`));
  if (settings.permissions?.deny) {
    settings.permissions.deny = settings.permissions.deny.filter((d) => !denies.has(d));
    if (!settings.permissions.deny.length) delete settings.permissions.deny;
    if (!Object.keys(settings.permissions).length) delete settings.permissions;
  }
  if (settings.enabledPlugins) {
    for (const p of PLUGINS) if (settings.enabledPlugins[p] === false) delete settings.enabledPlugins[p];
    if (!Object.keys(settings.enabledPlugins).length) delete settings.enabledPlugins;
  }
  return settings;
}

function setup(root) {
  const other = otherWorkflow(root);
  if (other) {
    console.log(`Refused: this repo already has a workflow rule file (${other}).`);
    console.log('Two processes side by side fight each other; use that one here.');
    process.exitCode = 1;
    return;
  }
  const rule = path.join(root, RULE);
  fs.mkdirSync(path.dirname(rule), { recursive: true });
  if (fs.existsSync(rule) || isLink(rule)) fs.rmSync(rule);
  fs.writeFileSync(rule, rules());

  const file = path.join(root, '.claude/settings.local.json');
  const settings = strip(readJson(file));
  settings.enabledPlugins = { ...settings.enabledPlugins };
  for (const p of PLUGINS) settings.enabledPlugins[p] = false;
  settings.permissions = { ...settings.permissions };
  settings.permissions.deny = [...(settings.permissions.deny || []), ...SKILLS.map((s) => `Skill(${s})`)];
  fs.writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);

  const exclude = path.join(root, '.git/info/exclude');
  fs.mkdirSync(path.dirname(exclude), { recursive: true });
  const current = fs.existsSync(exclude) ? fs.readFileSync(exclude, 'utf8') : '';
  const lines = current.split('\n');
  const missing = EXCLUDES.filter((e) => !lines.includes(e));
  if (missing.length) {
    const sep = current && !current.endsWith('\n') ? '\n' : '';
    fs.writeFileSync(exclude, `${current}${sep}${MARKER}\n${missing.join('\n')}\n`);
  }
  console.log(`sugarfree is set up in ${root}:`);
  console.log(`  ${RULE}: the rules, loaded every session`);
  console.log(`  .claude/settings.local.json: ${PLUGINS.length} plugins off, ${SKILLS.length} skills denied`);
  console.log('  git commit --no-verify is blocked here while the plugin is installed');
  console.log('  .git/info/exclude: all of it stays out of git');
  console.log('Takes effect in the next session started here.');
}

function remove(root) {
  const rule = path.join(root, RULE);
  if (isLink(rule) || fs.existsSync(rule)) fs.rmSync(rule);
  const file = path.join(root, '.claude/settings.local.json');
  if (fs.existsSync(file)) {
    const settings = strip(readJson(file));
    if (Object.keys(settings).length) fs.writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
    else fs.rmSync(file);
  }
  const exclude = path.join(root, '.git/info/exclude');
  if (fs.existsSync(exclude)) {
    // Only the lines setup added: the marker and the excludes right after it.
    const lines = fs.readFileSync(exclude, 'utf8').split('\n');
    const kept = [];
    let ours = false;
    for (const line of lines) {
      if (line === MARKER) ours = true;
      else if (ours && EXCLUDES.includes(line)) continue;
      else {
        ours = false;
        kept.push(line);
      }
    }
    fs.writeFileSync(exclude, kept.join('\n'));
  }
  console.log(`sugarfree removed from ${root}. Files in .sugarfree/ (plans' progress, reviews) were kept.`);
}

function status(root) {
  const rule = path.join(root, RULE);
  const settings = readJson(path.join(root, '.claude/settings.local.json'));
  const denied = (settings.permissions?.deny || []).filter((d) => SKILLS.includes(d.slice(6, -1))).length;
  let state = 'missing';
  if (fs.existsSync(rule)) {
    state = fs.readFileSync(rule, 'utf8') === rules() ? 'up to date' : 'outdated, run /sugarfree setup to refresh';
  }
  console.log(`rule file: ${state}`);
  console.log(`skills denied: ${denied} of ${SKILLS.length}`);
  console.log(`commit hook: ${fs.existsSync(rule) ? 'on' : 'off'}`);
  console.log(`other workflow rule file: ${otherWorkflow(root) || 'none'}`);
}

// Silent: rewrites the rule file when it exists and differs, e.g. after a plugin update.
function refresh(root) {
  const rule = path.join(root, RULE);
  if (fs.existsSync(rule) && fs.readFileSync(rule, 'utf8') !== rules()) fs.writeFileSync(rule, rules());
}

// Another process's rule file in .claude/rules: any *workflow*.md that isn't ours.
function otherWorkflow(root) {
  const dir = path.join(root, '.claude/rules');
  if (!fs.existsSync(dir)) return null;
  const hit = fs.readdirSync(dir).find((f) => /workflow.*\.md$/i.test(f) && f !== 'sugarfree.md');
  return hit ? `.claude/rules/${hit}` : null;
}

function isLink(p) {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

const commands = { setup, install: setup, remove, status, refresh };
const name = process.argv[2];
const root = gitRoot(process.env.CLAUDE_PROJECT_DIR || process.cwd());
if (!commands[name]) {
  console.log('Usage: setup.cjs setup|remove|status');
  process.exitCode = 1;
} else if (!root) {
  if (name !== 'refresh') {
    console.log('Not a git repo: sugarfree setup needs one (branches, and .git/info/exclude keeps it local).');
    process.exitCode = 1;
  }
} else {
  commands[name](root);
}
