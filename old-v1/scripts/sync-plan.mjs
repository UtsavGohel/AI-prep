// Reads plan/roadmap.md and writes src/data/roadmap.json.
// Runs automatically before `npm run dev` and `npm run build`.
// Usage: node scripts/sync-plan.mjs [path/to/roadmap.md]
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(process.argv[2] ?? resolve(root, 'plan/roadmap.md'), 'utf8');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

// Find the plan's start year from the "Day by day from Wed, Oct 28, 2026" line.
const startYear = Number(src.match(/from \w{3}, \w{3} \d+, (\d{4})/)?.[1] ?? new Date().getFullYear());
const startMonth = MONTHS.indexOf(src.match(/from \w{3}, (\w{3}) \d+/)?.[1] ?? 'Jan');

const days = [];
let week = null;
let weekRange = '';
for (const line of src.split('\n')) {
  const w = line.match(/^## Week (\d+) · (.+)$/);
  if (w) {
    week = Number(w[1]);
    weekRange = w[2].trim();
    continue;
  }
  const d = line.match(/^\| (Mon|Tue|Wed|Thu|Fri|Sat|Sun), (\w{3}) (\d+) \| (.*) \| (.*) \|\s*$/);
  if (d && week) {
    const m = MONTHS.indexOf(d[2]);
    const year = m >= startMonth ? startYear : startYear + 1;
    days.push({
      date: `${year}-${pad(m + 1)}-${pad(Number(d[3]))}`,
      week,
      weekRange,
      am: d[4].trim(),
      pm: d[5].trim(),
    });
  }
}

function table(heading) {
  const start = src.indexOf(heading);
  if (start < 0) return [];
  const rows = [];
  for (const line of src.slice(start).split('\n').slice(1)) {
    if (line.startsWith('| ---')) continue;
    if (!line.startsWith('|')) {
      if (rows.length) break;
      continue;
    }
    rows.push(line.trim().replace(/^\||\|$/g, '').split(' | ').map((c) => c.trim()));
  }
  return rows.slice(1);
}

const subjects = table('## AI subjects in order').map(([name, dates, topics, outcome]) => ({ name, dates, topics, outcome }));
const milestones = table('## Project timeline').map(([dates, name, doneWhen]) => ({ dates, name, doneWhen }));
const designTopics = table('## System design topics').map(([n, dates, name, covers]) => ({ n: Number(n), dates, name, covers }));

// Step-by-step instructions: plan/steps/*.md, each "## Key" followed by a numbered list.
const steps = {};
const stepsDir = resolve(root, 'plan/steps');
if (existsSync(stepsDir)) {
  for (const f of readdirSync(stepsDir).filter((x) => x.endsWith('.md')).sort()) {
    let key = null;
    for (const line of readFileSync(resolve(stepsDir, f), 'utf8').split('\n')) {
      const h = line.match(/^## (.+?)\s*$/);
      if (h) { key = h[1]; steps[key] = []; continue; }
      const s = line.match(/^\d+\.\s+(.*)$/);
      if (s && key) steps[key].push(s[1].trim());
    }
  }
}

writeFileSync(
  resolve(root, 'src/data/roadmap.json'),
  JSON.stringify({ startYear, startMonth, days, subjects, milestones, designTopics, steps }, null, 2),
);
console.log(`steps: ${Object.keys(steps).length} step lists`);
console.log(`roadmap: ${days.length} days (${days[0]?.date} → ${days.at(-1)?.date}), ${subjects.length} subjects, ${milestones.length} milestones`);
