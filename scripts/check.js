#!/usr/bin/env node
// Pre-PR check for vibestuck. Zero dependencies. Run: node scripts/check.js
// 1. every tracked .js file parses
// 2. no episode is tracked except the public demo
// 3. no em/en dashes used as punctuation in tracked copy
const { execSync } = require('child_process');
const fs = require('fs');
const vm = require('vm');

const tracked = execSync('git ls-files -z', { encoding: 'utf8' }).split('\0').filter(Boolean);
const ALLOWED_EPISODES = new Set(['episodes/000-boot.js', 'episodes/manifest.example.js']);
const problems = [];

for (const f of tracked) {
  if (!fs.existsSync(f)) continue;
  const src = fs.readFileSync(f, 'utf8');

  if (f.endsWith('.js')) {
    try { new vm.Script(src, { filename: f }); }
    catch (e) { problems.push(`${f}: does not parse (${e.message})`); }
  }

  if (f.startsWith('episodes/') && !ALLOWED_EPISODES.has(f)) {
    problems.push(`${f}: episodes are private and must not be committed (git rm --cached ${f})`);
  }

  if (/\.(js|md|html|css|yml)$/.test(f)) {
    src.split('\n').forEach((line, i) => {
      if (/[\u2013\u2014]/.test(line)) problems.push(`${f}:${i + 1}: em/en dash, rewrite with a period, comma or colon`);
    });
  }
}

if (problems.length) {
  console.error(`check failed (${problems.length}):\n` + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`check ok: ${tracked.length} tracked files`);
