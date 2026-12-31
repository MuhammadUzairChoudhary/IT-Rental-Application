#!/usr/bin/env node
/**
 * Flags raw numeric padding, margin, and gap values outside the 7-token scale
 * (4, 8, 12, 16, 24, 32, 48) in src/.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'src');
const ALLOWED = new Set([0, 4, 8, 12, 16, 24, 32, 48]);
const SP_RE = /\b(?:padding(?:Horizontal|Vertical|Top|Bottom|Left|Right|Start|End)?|margin(?:Horizontal|Vertical|Top|Bottom|Left|Right|Start|End)?|gap|rowGap|columnGap):\s*(?:z\()?(\d+(?:\.\d+)?)(?![\d.])\)?/g;
const findings = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests' || entry.name === '__tests__') continue;
      walk(full);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      if (full.endsWith(path.join('theme', 'spacing.ts'))) continue;
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (line.trim().startsWith('//') || line.trim().startsWith('*')) return;
        for (const m of line.matchAll(SP_RE)) {
          const val = Number(m[1]);
          if (!ALLOWED.has(val)) {
            findings.push(`${path.relative(ROOT, full)}:${idx + 1}: ${m[0]}`);
          }
        }
      });
    }
  }
}

walk(ROOT);

if (findings.length > 0) {
  console.log(findings.slice(0, 40).join('\n'));
  if (findings.length > 40) console.log(`...and ${findings.length - 40} more`);
  console.log(`\nFound ${findings.length} off-scale spacing occurrence(s).`);
  if (process.argv.includes('--strict')) process.exit(1);
} else {
  console.log('Spacing check passed: 0 off-scale numeric paddings/margins/gaps.');
}
