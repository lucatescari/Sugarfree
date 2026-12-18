// The skills and plugins sugarfree switches off. To refresh, list the skill folders of the two plugins'
// source repos. Never add a generic name (tdd, pr, research, ...): the deny would block any skill
// with that name, your own included.

const PLUGINS = [
  'superpowers@claude-plugins-official',
  'superpowers@superpowers-marketplace',
  'mattpocock-skills@claude-plugins-official',
  'mattpocock-skills@mattpocock',
];
const SUPERPOWERS = [
  'brainstorming', 'diagnosing-superpowers', 'dispatching-parallel-agents', 'executing-plans',
  'finishing-a-development-branch', 'receiving-code-review', 'requesting-code-review',
  'subagent-driven-development', 'systematic-debugging', 'test-driven-development',
  'using-git-worktrees', 'using-superpowers', 'verification-before-completion', 'writing-plans',
  'writing-skills',
];
const MATTPOCOCK_SKILLS = [
  'ask-matt', 'claude-handoff', 'git-guardrails-claude-code', 'grill-me', 'grill-with-docs',
  'grilling', 'implement-spec', 'improve-codebase-architecture', 'loop-me', 'migrate-to-shoehorn',
  'perfect-docs', 'scaffold-exercises', 'setup-matt-pocock-skills', 'setup-ts-deep-modules',
  'software-factory', 'to-questionnaire', 'to-spec', 'to-tickets', 'wait-what', 'wayfinder',
  'writing-beats', 'writing-for-agents', 'writing-fragments', 'writing-shape',
];
const NAMESPACES = ['superpowers', 'mattpocock', 'mattpocock-skills'];

module.exports = { PLUGINS, SKILLS: [...SUPERPOWERS, ...MATTPOCOCK_SKILLS], NAMESPACES };
