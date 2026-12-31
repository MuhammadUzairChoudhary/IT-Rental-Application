#!/usr/bin/env node
/**
 * Flags inline touch targets (Pressable, TouchableOpacity, Tap, AlpinePressable)
 * that specify a fixed height/minHeight under 48 without hitSlop/hitSlopSize.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');
const findings = [];
const SMALL_HEIGHT_RE = /\b(?:minHeight|height):\s*(?:z\()?([0-3]?\d|4[0-7])(?![\d.])\)?/g;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests' || entry.name === '__tests__') continue;
      walk(full);
    } else if (/\.tsx$/.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      if (!/(Pressable|TouchableOpacity|Tap)\b/.test(content)) continue;
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        const m = line.match(SMALL_HEIGHT_RE);
        if (m && !/hitSlop/.test(lines.slice(Math.max(0, idx - 4), idx + 5).join(' '))) {
          findings.push(`${path.relative(ROOT, full)}:${idx + 1}: ${m.join(', ')}`);
        }
      });
    }
  }
}

walk(ROOT);

if (findings.length > 0) {
  console.log(findings.slice(0, 40).join('\n'));
  if (findings.length > 40) console.log(`...and ${findings.length - 40} more`);
  console.log(`\nFound ${findings.length} potential small touch target(s) (< 48px without nearby hitSlop).`);
  if (process.argv.includes('--strict')) process.exit(1);
} else {
  console.log('Touch target check passed: 0 small inline touch targets.');
}
