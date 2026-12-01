import plan from '../data/roadmap.json';
import { TIMES } from '../config';

/* ---------- dates ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
export const fmt = (iso, opts) => fromIso(iso).toLocaleDateString('en-US', opts);
export const fmtShort = (iso) => fmt(iso, { month: 'short', day: 'numeric' });
export const fmtTime = ([h, m]) => {
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return m ? `${h12}:${pad(m)} ${suffix}` : `${h12} ${suffix}`;
};

/* ---------- plan data ---------- */
export const DAYS = plan.days;
export const FIRST = DAYS[0].date;
export const LAST = DAYS[DAYS.length - 1].date;
export const BY_DATE = Object.fromEntries(DAYS.map((d, i) => [d.date, i]));
export const PHASES = plan.phases;
export const ROTATION = plan.rotation;
export const LOOP = plan.loop;
export const REVIEW = plan.review;
export const BANK = plan.bank;
export const AREA_INFO = plan.areas ?? {};
export const AREA_VIDEO = plan.areaVideo ?? [];

export const phaseOn = (iso) => PHASES.find((p) => iso >= p.range[0] && iso <= p.range[1]);
export const phaseClass = (name) => `ph-${(name || '').toLowerCase()}`;

// Area names as chips, and the order they're shown in.
export const AREAS = ['Python', 'Foundation', 'LLM', 'RAG', 'Evals', 'Agents', 'MCP', 'Production', 'Safety', 'Fine-tuning'];

/* ---------- sessions ---------- */
export const keyOf = (iso, id) => `${iso}_${id}`;
const OFF = new Set(['free', 'rest']);
export const isOff = (s) => OFF.has(s.kind);

export function timeOf(s, day) {
  if (s.id === 'am') return TIMES.am;
  if (s.id === 'review') return TIMES.review;
  const main = TIMES.main[day.dow] ?? TIMES.main.weekday;
  if (s.kind === 'video') {
    // Right after the main session, 20 minutes.
    const [h, m] = main.end;
    const t = h * 60 + m + 20;
    return { label: 'Video', start: main.end, end: [Math.floor(t / 60), t % 60] };
  }
  return main;
}

const SHORT_AREA = { JavaScript: 'JS', TypeScript: 'TS', 'Node.js': 'Node', 'System design': 'Design' };

// Title, tag and short label for any session.
export function describe(s) {
  switch (s.kind) {
    case 'interview':
      return { tag: 'Interview prep', title: s.area, short: SHORT_AREA[s.area] ?? s.area };
    case 'theory':
      return { tag: 'Theory', title: s.subject, short: s.subject };
    case 'step':
      return { tag: `${s.project} · step ${s.n}`, title: s.topic, short: `${s.project} ${s.n}` };
    case 'catchup':
      return { tag: s.project ? `${s.project} · catch-up` : 'Catch-up', title: s.title ?? 'Catch-up', short: 'Catch-up' };
    case 'ship':
      return { tag: `${s.project} · ship`, title: `Ship ${s.project} v1.0`, short: `Ship ${s.project}` };
    case 'review':
      return { tag: 'Weekly', title: 'Sunday review', short: 'Review' };
    case 'video':
      return { tag: `${s.project} · ${s.area} complete`, title: `Explain ${s.area} on video`, short: `${s.area} video` };
    case 'free':
      return { tag: 'Free', title: s.title, short: 'Free day' };
    case 'rest':
      return { tag: 'Rest', title: s.title, short: 'Rest' };
    case 'prep':
      return { tag: 'Prep', title: s.title, short: s.title };
    case 'interviews':
      return { tag: 'Interviews', title: s.title, short: 'Mock interview' };
    default:
      return { tag: '', title: s.title ?? '', short: s.title ?? '' };
  }
}

// How many times this weekday's area has come up before `iso`: picks the next question in the bank.
const AREA_COUNT = {};
{
  const seen = {};
  for (const d of DAYS) {
    for (const s of d.sessions) {
      if (s.kind !== 'interview') continue;
      AREA_COUNT[d.date] = seen[s.area] ?? 0;
      seen[s.area] = (seen[s.area] ?? 0) + 1;
    }
  }
}
export function questionFor(iso, area) {
  const qs = BANK[area] ?? [];
  if (!qs.length) return null;
  const i = AREA_COUNT[iso] % qs.length;
  return { text: qs[i], n: i + 1, of: qs.length };
}

// Checklist shown inside a session card.
export function checklistFor(s) {
  switch (s.kind) {
    case 'step':
      return LOOP;
    case 'review':
      return REVIEW;
    case 'video':
      return AREA_VIDEO;
    case 'theory':
      return [
        `Watch or read: ${s.watch}`,
        `Search for it if a title doesn't come up: \`${s.search}\``,
        `Check yourself out loud, without notes: ${s.check}`,
      ];
    case 'interview':
      return [
        '(5 min) Pick one question: take today\'s question, or one topic from the list.',
        '(5 min) Answer out loud: explain it as you would to an interviewer, with an example from your work.',
        '(5 min) Check with Claude: ask what you missed, and note only what you got wrong.',
      ];
    default:
      return [];
  }
}

/* ---------- step formatting ---------- */
// "(30 min) Install uv: `curl …`, then …" -> { mins: 30, label: '30 min', lead: 'Install uv', detail: '`curl …`, then …' }
export function parseStep(raw) {
  let text = raw.trim();
  let mins = 0, label = '';
  const t = text.match(/^\((\d+)\s*min\)\s*/);
  if (t) {
    mins = Number(t[1]);
    label = `${mins} min`;
    text = text.slice(t[0].length);
  }
  let inCode = false, cut = -1;
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === '`') inCode = !inCode;
    if (!inCode && text[i] === ':' && text[i + 1] === ' ') { cut = i; break; }
  }
  let lead = text, detail = '';
  if (cut > 0 && cut <= 90) {
    lead = text.slice(0, cut);
    detail = text.slice(cut + 2);
    detail = detail.charAt(0).toUpperCase() + detail.slice(1);
  }
  return { mins, label, lead, detail };
}
export const totalMinutes = (steps) => steps.reduce((sum, s) => sum + parseStep(s).mins, 0);
export const fmtMinutes = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m} min`);

/* ---------- lessons ---------- */
// plan/lessons/<slug>.md, loaded only when opened. A step's lesson is "<area> <topic>", e.g. python-setup-and-core-language.
const LESSON_FILES = import.meta.glob(['../../plan/lessons/*.md', '!../../plan/lessons/RULES.md'], { query: '?raw', import: 'default' });
export const slugOf = (key) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function lessonLoader(s) {
  if (s.kind !== 'step') return null;
  return LESSON_FILES[`../../plan/lessons/${slugOf(`${s.area} ${s.topic}`)}.md`] ?? null;
}

/* ---------- progress ---------- */
export function dayStatus(day, done) {
  const work = day.sessions.filter((s) => !isOff(s));
  if (!work.length) return 'rest';
  const n = work.filter((s) => done[keyOf(day.date, s.id)]).length;
  if (n === work.length) return 'full';
  return n ? 'partial' : 'none';
}

export function stats(done, today) {
  let total = 0, got = 0, due = 0, gotDue = 0;
  for (const d of DAYS) {
    for (const s of d.sessions) {
      if (isOff(s)) continue;
      total++;
      const ok = !!done[keyOf(d.date, s.id)];
      if (ok) got++;
      if (d.date <= today) {
        due++;
        if (ok) gotDue++;
      }
    }
  }
  // Streak: consecutive days with every session done, ending today (or yesterday if today isn't finished yet).
  let streak = 0;
  let i = BY_DATE[today] ?? (today > LAST ? DAYS.length - 1 : -1);
  if (i >= 0 && !['full', 'rest'].includes(dayStatus(DAYS[i], done))) i--;
  while (i >= 0) {
    const st = dayStatus(DAYS[i], done);
    if (st === 'full') streak++;
    else if (st !== 'rest') break;
    i--;
  }
  return { total, got, due, gotDue, streak };
}

// Every project step (not catch-ups), once, with the first date it's planned and whether it's done.
// A two-day step counts as done when its last day is ticked.
export function projectSteps(done) {
  const map = new Map();
  for (const d of DAYS) {
    for (const s of d.sessions) {
      if (s.kind !== 'step') continue;
      const k = `${s.project}-${s.n}`;
      const entry = map.get(k) ?? { ...s, first: d.date, last: d.date, keys: [] };
      entry.last = d.date;
      entry.keys.push(keyOf(d.date, s.id));
      map.set(k, entry);
    }
  }
  return [...map.values()].map((e) => ({ ...e, ok: e.keys.every((k) => done[k]) }));
}

// The first project step that isn't done yet, on or after the given day's phase start.
export function nextStep(done) {
  return projectSteps(done).find((s) => !s.ok);
}

/* ---------- inline markdown ---------- */
export function mdParts(s) {
  return s.split(/(\*\*.+?\*\*|`[^`]+`)/g).filter(Boolean).map((p) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return { bold: true, text: p.slice(2, -2) };
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return { code: true, text: p.slice(1, -1) };
    return { text: p };
  });
}
