#!/usr/bin/env node
// PreToolUse on Skill, registered by /sugarfree's frontmatter for the session it runs in: denies
// the skills in blocklist.cjs, from a plugin or as loose copies.

const { SKILLS, NAMESPACES } = require('./blocklist.cjs');

let skill = '';
try {
  const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
  skill = String(input.tool_input?.skill ?? '').replace(/^\//, '');
} catch {
  process.exit(0);
}
const [ns, bare] = skill.includes(':') ? skill.split(':', 2) : ['', skill];
if (NAMESPACES.includes(ns) || SKILLS.includes(bare)) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `sugarfree is on: "${skill}" is switched off. Follow the sugarfree process instead.`,
      },
    }),
  );
}
