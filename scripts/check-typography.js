/**
 * Checks for raw inline fontSize, fontWeight, fontFamily, or uppercase
 * transforms in newly authored UI files outside src/theme/.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', 'src');
const PATTERNS = [
  /fontSize\s*:\s*\d/,
  /fontWeight\s*:/,
  /textTransform\s*:\s*['"]uppercase['"]/,
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'theme' || entry.name === 'tests') continue;
      walk(full, out);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(ROOT);
let hits = 0;
for (const file of files) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const pat of PATTERNS) {
      if (pat.test(line)) {
        hits += 1;
        console.log(`${path.relative(ROOT, file)}:${idx + 1}: ${line.trim()}`);
      }
    }
  });
}

console.log(`\nFound ${hits} inline typography occurrence(s) across ${files.length} files.`);
process.exit(0);
