#!/usr/bin/env node
/**
 * Flags raw shadow*, elevation, boxShadow, or BlurView outside src/theme/ and Glass.tsx.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');
const RAW_RE = /\b(shadowColor|shadowOffset|shadowOpacity|shadowRadius|boxShadow|BlurView|backdropFilter)\b|\belevation\s*:/g;
const ALLOW = new Set([
  path.join(ROOT, 'theme', 'elevation.ts'),
  path.join(ROOT, 'theme', 'figma.ts'),
  path.join(ROOT, 'theme', 'scale.ts'),
  path.join(ROOT, 'components', 'ui', 'Glass.tsx'),
]);
const findings = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests' || entry.name === '__tests__') continue;
      walk(full);
    } else if (/\.(ts|tsx)$/.test(entry.name) && !ALLOW.has(full)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
        const m = line.match(RAW_RE);
        if (m) findings.push(`${path.relative(ROOT, full)}:${idx + 1}: ${m.join(', ')}`);
      });
    }
  }
}

walk(ROOT);

if (findings.length > 0) {
  console.log(findings.slice(0, 40).join('\n'));
  if (findings.length > 40) console.log(`...and ${findings.length - 40} more`);
  console.log(`\nFound ${findings.length} raw shadow/elevation/blur occurrence(s).`);
  if (process.argv.includes('--strict')) process.exit(1);
} else {
  console.log('Surface check passed: 0 raw shadow/elevation/blur occurrences.');
}
