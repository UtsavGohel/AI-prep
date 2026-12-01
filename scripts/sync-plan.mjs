// Reads plan/roadmap.md (and plan/interview-bank.md) and writes src/data/roadmap.json.
// Runs automatically before `npm run dev` and `npm run build`.
// The old plan format lives in old-v1/.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(resolve(root, 'plan/roadmap.md'), 'utf8');
const bankPath = resolve(root, 'plan/interview-bank.md');
const bankSrc = existsSync(bankPath) ? readFileSync(bankPath, 'utf8') : '';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

// The plan's first line says "from Thu, Nov 19, 2026": months from Nov on are that year, earlier ones the next.
const startYear = Number(src.match(/from \w{3}, \w{3} \d+, (\d{4})/)?.[1] ?? new Date().getFullYear());
const startMonth = MONTHS.indexOf(src.match(/from \w{3}, (\w{3}) \d+/)?.[1] ?? 'Jan');

const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function isoOf(token) {
  // "Thu, Nov 19" or "Nov 19"
  const m = token.trim().match(/(\w{3}) (\d+)$/);
  if (!m) throw new Error(`Bad date: "${token}"`);
  const mi = MONTHS.indexOf(m[1]);
  return `${mi >= startMonth ? startYear : startYear + 1}-${pad(mi + 1)}-${pad(Number(m[2]))}`;
}
const rangeOf = (s) => {
  const [a, b] = s.split('–').map((x) => x.trim());
  return [isoOf(a), isoOf(b ?? a)];
};
function eachDay([a, b]) {
  const out = [];
  const d = new Date(`${a}T12:00:00`);
  while (toIso(d) <= b) {
    out.push(toIso(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// First markdown table after a "## Heading"; returns body rows as arrays of cells.
function table(heading) {
  const start = src.indexOf(`## ${heading}\n`);
  if (start < 0) throw new Error(`Missing section: ## ${heading}`);
  const rows = [];
  for (const line of src.slice(start).split('\n').slice(1)) {
    if (line.startsWith('## ')) break;
    if (!line.startsWith('|')) {
      if (rows.length) break;
      continue;
    }
    if (line.startsWith('|---')) continue;
    rows.push(line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|')));
  }
  return rows.slice(1);
}

// Numbered list under a "## Heading" (in roadmap.md or the bank).
function list(text, heading) {
  const start = text.indexOf(`## ${heading}\n`);
  if (start < 0) return [];
  const out = [];
  for (const line of text.slice(start).split('\n').slice(1)) {
    if (line.startsWith('## ')) break;
    const m = line.match(/^\d+\.\s+(.*)$/);
    if (m) out.push(m[1].trim());
  }
  return out;
}

const phases = table('Phases').map(([name, dates, goal]) => ({ name, range: rangeOf(dates), dates, goal }));
const rotation = table('Interview rotation').map(([day, area, topics]) => ({ day, area, topics }));
const loop = list(src, 'Learning loop');
const review = list(src, 'Sunday review');
const bank = Object.fromEntries(rotation.map((r) => [r.area, list(bankSrc, r.area)]));
const interviewFrom = isoOf(src.match(/weekday morning from (\w{3}, \w{3} \d+)/)?.[1] ?? 'Mon, Nov 30');

const theory = table('Theory').map(([date, subject, watch, search, check]) => ({ date: isoOf(date), subject, watch, search, check }));

function steps(project) {
  return table(`${project} steps`).map(([n, dates, area, topic, build, done]) => {
    const kind = topic === 'Catch-up' ? 'catchup' : topic === 'Ship it' ? 'ship' : 'step';
    return { project, n, range: rangeOf(dates), dates, area, topic, build, done, kind };
  });
}
const projectSteps = [...steps('Scout'), ...steps('Cite')];
const areaVideo = list(src, 'Area video');
const areaAbout = Object.fromEntries(table('Areas').map(([area, about]) => [area, about]));

// Each project's areas: first and last date, and the steps in them in date order.
const areas = {};
for (const s of projectSteps.filter((x) => x.kind === 'step')) {
  const k = `${s.project}|${s.area}`;
  const a = (areas[k] ??= { project: s.project, area: s.area, about: areaAbout[s.area] ?? '', range: [...s.range], steps: [] });
  if (s.range[0] < a.range[0]) a.range[0] = s.range[0];
  if (s.range[1] > a.range[1]) a.range[1] = s.range[1];
  a.steps.push({ n: s.n, topic: s.topic, build: s.build, date: s.range[0] });
}
for (const a of Object.values(areas)) a.steps.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
const missingAbout = [...new Set(Object.values(areas).filter((a) => !a.about).map((a) => a.area))];
if (missingAbout.length) console.warn(`No "## Areas" row for: ${missingAbout.join(', ')}`);
const others = table('Other days').map(([dates, kind, title, detail]) => ({ range: rangeOf(dates), kind, title, detail }));

/* ---------- expand into days ---------- */
const first = phases[0].range[0];
const last = phases.at(-1).range[1];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const days = [];
const problems = [];

for (const date of eachDay([first, last])) {
  const dow = DOW[new Date(`${date}T12:00:00`).getDay()];
  const weekend = dow === 'Sat' || dow === 'Sun';
  const phase = phases.find((p) => date >= p.range[0] && date <= p.range[1])?.name;
  const sessions = [];

  const other = others.find((o) => date >= o.range[0] && date <= o.range[1]);
  const free = other?.kind === 'free';
  const rest = other?.kind === 'rest';

  if (!weekend && !free && !rest && date >= interviewFrom) {
    const r = rotation.find((x) => x.day === dow);
    if (r) sessions.push({ id: 'am', kind: 'interview', area: r.area, topics: r.topics });
  }

  const main = [];
  const th = theory.find((t) => t.date === date);
  if (th) main.push({ kind: 'theory', ...th, date: undefined });
  for (const s of projectSteps.filter((x) => date >= x.range[0] && date <= x.range[1])) {
    const span = eachDay(s.range);
    const part = span.length > 1 ? [span.indexOf(date) + 1, span.length] : null;
    const step = { kind: s.kind, project: s.project, n: s.n, area: s.area, topic: s.topic, build: s.build, done: s.done, part };
    if (s.kind === 'step') {
      const a = areas[`${s.project}|${s.area}`];
      step.areaKey = `${s.project}|${s.area}`;
      step.areaIndex = a.steps.findIndex((x) => x.n === s.n) + 1;
      step.areaCount = a.steps.length;
      step.areaStart = a.steps[0].n === s.n && date === s.range[0];
    }
    main.push(step);
  }
  if (other) {
    const span = eachDay(other.range);
    main.push({ kind: other.kind, title: other.title, detail: other.detail, part: span.length > 1 && other.kind !== 'interviews' ? [span.indexOf(date) + 1, span.length] : null });
  }
  if (!main.length) problems.push(date);
  main.forEach((m, i) => sessions.push({ id: i ? `main${i + 1}` : 'main', ...m, count: main.length, index: i + 1 }));

  // The day an area's last step finishes: record the area video.
  for (const a of Object.values(areas).filter((x) => x.range[1] === date)) {
    sessions.push({ id: `video-${a.area.toLowerCase()}`, kind: 'video', project: a.project, area: a.area, areaKey: `${a.project}|${a.area}` });
  }

  if (dow === 'Sun' && !free && (phase === 'Scout' || phase === 'Cite') && date >= '2026-12-06') {
    sessions.push({ id: 'review', kind: 'review' });
  }

  days.push({ date, dow, phase, sessions });
}

if (problems.length) {
  console.error(`No session planned on: ${problems.join(', ')}`);
  process.exit(1);
}

writeFileSync(
  resolve(root, 'src/data/roadmap.json'),
  JSON.stringify({ days, phases, rotation, loop, review, bank, areas, areaVideo }, null, 2),
);
const banked = Object.values(bank).reduce((n, q) => n + q.length, 0);
console.log(`roadmap: ${days.length} days (${first} → ${last}), ${projectSteps.filter((s) => s.kind === 'step').length} project steps, ${banked} interview questions`);
