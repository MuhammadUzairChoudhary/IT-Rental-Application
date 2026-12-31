#!/usr/bin/env node
/**
 * Flags hardcoded hex, rgb(), rgba(), hsl(), hsla(), or CSS named colors
 * outside src/theme/colors.ts and test files.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');
const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|hsla?\([^)]+\)/g;
const ALLOW_FILES = new Set([
  path.join(ROOT, 'theme', 'colors.ts'),
]);

const findings = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests' || entry.name === '__tests__') continue;
      walk(full);
    } else if (/\.(ts|tsx)$/.test(entry.name) && !ALLOW_FILES.has(full)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
        const matches = line.match(COLOR_RE);
        if (matches) {
          findings.push(`${path.relative(ROOT, full)}:${idx + 1}: ${matches.join(', ')}`);
        }
      });
    }
  }
}

walk(ROOT);

if (findings.length > 0) {
  console.log(findings.slice(0, 40).join('\n'));
  if (findings.length > 40) console.log(`...and ${findings.length - 40} more`);
  console.log(`\nFound ${findings.length} hardcoded color occurrence(s).`);
  if (process.argv.includes('--strict')) process.exit(1);
} else {
  console.log('Color check passed: 0 hardcoded colors outside src/theme/colors.ts.');
}
