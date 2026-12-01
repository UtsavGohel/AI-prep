// Checks every lesson in plan/lessons against plan/lessons/RULES.md.
// Usage: npm run check-lessons
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { validateLesson } from './lesson-rules.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'plan/lessons');
const files = readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'RULES.md');

let bad = 0;
for (const f of files) {
  const src = readFileSync(resolve(dir, f), 'utf8');
  const key = src.match(/^<!-- lesson: (.+) · (?:written|generated) /)?.[1];
  if (!key) { console.log(`✗ ${f}\n   - First line must be <!-- lesson: <session name> · ... -->`); bad++; continue; }
  const errors = validateLesson(src, key);
  if (errors.length) {
    bad++;
    console.log(`✗ ${f} (${key})`);
    for (const e of errors) console.log(`   - ${e}`);
  } else console.log(`✓ ${f}`);
}
console.log(`\n${files.length - bad} of ${files.length} lessons follow RULES.md.`);
process.exit(bad ? 1 : 0);
