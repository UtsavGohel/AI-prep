import plan from '../data/roadmap.json';
import { SESSIONS, WEEKEND_SESSIONS } from '../config';

/* ---------- dates ---------- */
const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const pad = (n) => String(n).padStart(2, '0');
export const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (iso, n) => {
  const d = fromIso(iso);
  d.setDate(d.getDate() + n);
  return toIso(d);
};
export const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5);
export const fmt = (iso, opts) => fromIso(iso).toLocaleDateString('en-US', opts);
export const todayIso = () => toIso(new Date());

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

const strip = (s) => s.replace(/\*\*/g, '');
function mdToIso(token) {
  const [m, d] = token.trim().split(/\s+/);
  const mi = MON[m];
  const year = mi >= plan.startMonth ? plan.startYear : plan.startYear + 1;
  return `${year}-${pad(mi + 1)}-${pad(Number(d))}`;
}
function parseRange(s) {
  s = strip(s);
  if (s.startsWith('After ')) return [addDays(mdToIso(s.slice(6)), 1), LAST];
  const [a, b] = s.split('–');
  return [mdToIso(a), mdToIso(b ?? a)];
}

export const SUBJECTS = plan.subjects.map((s) => ({ ...s, name: strip(s.name), range: parseRange(s.dates) }));
export const MILESTONES = plan.milestones.map((m) => ({ ...m, name: strip(m.name), range: parseRange(m.dates) }));

export const DESIGN_TOPICS = (plan.designTopics ?? []).map((t) => ({ ...t, range: parseRange(t.dates) }));

export const subjectOn =(iso) => SUBJECTS.find((s) => iso >= s.range[0] && iso <= s.range[1]);
export const nextSubject = (iso) => SUBJECTS.find((s) => s.range[0] > iso);
export const milestoneOn = (iso) => MILESTONES.find((m) => iso >= m.range[0] && iso <= m.range[1]);
export const nextMilestone = (iso) => MILESTONES.find((m) => m.range[0] > iso);

/* ---------- tasks ---------- */
const REST = /^(\*\*)?(Free( day)?|Rest|Done)(\*\*)?$/i;

function tagFor(title, slot, weekend, rest) {
  const t = title.toLowerCase();
  if (rest) return 'Rest';
  if (t.startsWith('project') || t.startsWith('mock and project')) return 'Project';
  if (t.includes('interview prep') || t.includes('final rounds')) return 'Interviews';
  if (t.includes('mock')) return 'Mock';
  if (t.includes('catch-up')) return 'Catch-up';
  if (t.includes('application') || t.includes('offers') || t.includes('resign')) return 'Job hunt';
  if (t.includes('weekly review') || t.startsWith('review')) return 'Review';
  if (t.includes('behavioral')) return 'Behavioral';
  if (t.includes('rebuild')) return 'Rebuild';
  if (t.includes('revise') || t.includes('skim')) return 'Revise';
  if (t.includes('deep dive')) return 'Deep dive';
  if (slot === 'am' && !weekend) return 'System design';
  return '';
}

export function sessionsFor(iso) {
  const dow = fromIso(iso).getDay();
  const weekend = dow === 0 || dow === 6;
  return weekend && WEEKEND_SESSIONS ? { ...SESSIONS, ...WEEKEND_SESSIONS } : SESSIONS;
}

const cache = new Map();
export function parseTask(raw, slot, iso) {
  const ck = `${iso}|${slot}`;
  if (cache.has(ck)) return cache.get(ck);
  const weekend = [0, 6].includes(fromIso(iso).getDay());
  const rest = REST.test(raw.trim());

  let title = strip(raw);
  let body = '';
  const m = raw.match(/^\*\*(.+?):\*\*\s*([\s\S]*)$/);
  if (m) {
    title = m[1];
    body = m[2].charAt(0).toUpperCase() + m[2].slice(1);
  }

  let poc = '';
  let pocLabel = 'POC';
  const pi = body.indexOf('**POC');
  if (pi >= 0) {
    poc = body.slice(pi);
    body = body.slice(0, pi).trim();
    const pm = poc.match(/^\*\*(POC[^*]*?):\*\*\s*/);
    if (pm) {
      pocLabel = pm[1];
      poc = poc.slice(pm[0].length);
    }
  }

  let tag = '';
  if (title.includes(' · ')) {
    [tag, title] = title.split(' · ');
    if (tag === 'AI' && slot === 'am') tag = 'AI system design';
  }
  if (!tag) tag = tagFor(title, slot, weekend, rest);

  let planned = '';
  const hm = title.match(/,?\s*(\d+(?:\.\d+)?) hours?/);
  if (hm) {
    planned = `${hm[1]} hr`;
    title = title.replace(hm[0], '');
  }

  const task = { raw, slot, title, body, poc, pocLabel, tag, planned, rest };
  cache.set(ck, task);
  return task;
}

/* ---------- step-by-step instructions ---------- */
const STEPS = plan.steps ?? {};
const STEP_KEYS = Object.keys(STEPS);
// Weekend days are numbered in order: "Weekend 1 · Sat", "Weekend 1 · Sun", ...
const WEEKEND_KEY = {};
{
  let n = 0;
  for (const d of DAYS) {
    const dow = fromIso(d.date).getDay();
    if (dow === 6) n++;
    if (dow === 6 || dow === 0) WEEKEND_KEY[d.date] = `Weekend ${Math.max(n, 1)} · ${dow === 6 ? 'Sat' : 'Sun'}`;
  }
}
const startsWithWord = (s, k) => s.startsWith(k) && !/[A-Za-z0-9#]/.test(s.charAt(k.length));

// Returns the matching "## Key" from plan/steps and its steps.
export function stepsInfo(task, iso) {
  if (task.rest) return { key: null, steps: [] };
  const full = task.tag ? `${task.tag} · ${task.title}` : task.title;
  const exact = [task.slot === 'am' && WEEKEND_KEY[iso], full, task.tag, task.title].filter(Boolean);
  for (const k of exact) if (STEPS[k]) return { key: k, steps: STEPS[k] };
  for (const cand of [full, task.title]) {
    const k = STEP_KEYS.find((key) => startsWithWord(cand, key));
    if (k) return { key: k, steps: STEPS[k] };
  }
  return { key: null, steps: [] };
}
export const stepsFor = (task, iso) => stepsInfo(task, iso).steps;

/* ---------- step formatting ---------- */
// "(30 min) Install uv: `curl …`, then …" -> { mins: 30, label: '30 min', lead: 'Install uv', detail: '`curl …`, then …', after }
export function parseStep(raw) {
  let text = raw.trim();
  let mins = 0, label = '', after = false;
  const t = text.match(/^\((\d+)\s*min(?:,\s*after)?\)\s*/);
  if (t) {
    mins = Number(t[1]);
    after = /after/.test(t[0]);
    label = `${mins} min`;
    text = text.slice(t[0].length);
  }
  // Split at the first ": " or ". " that is outside backticks and early enough to be a heading.
  let inCode = false, cut = -1;
  for (let i = 0; i < text.length - 1; i++) {
    if (text[i] === '`') inCode = !inCode;
    if (!inCode && (text[i] === ':' || text[i] === '.') && text[i + 1] === ' ') { cut = i; break; }
  }
  let lead = text, detail = '';
  if (cut > 0 && cut <= 90) {
    lead = text.slice(0, cut);
    detail = text.slice(cut + 2);
    detail = detail.charAt(0).toUpperCase() + detail.slice(1);
  }
  return { mins, label, after, lead, detail };
}

export const totalMinutes = (steps) => steps.reduce((sum, s) => sum + parseStep(s).mins, 0);
export const fmtMinutes = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m} min`);

/* ---------- lessons ---------- */
// plan/lessons/<slug>.md, loaded only when opened.
const LESSON_FILES = import.meta.glob(['../../plan/lessons/*.md', '!../../plan/lessons/RULES.md'], { query: '?raw', import: 'default' });
export const slugOf = (key) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function lessonLoader(key) {
  if (!key) return null;
  return LESSON_FILES[`../../plan/lessons/${slugOf(key)}.md`] ?? null;
}

export const tasksOf = (day) => ({ am: parseTask(day.am, 'am', day.date), pm: parseTask(day.pm, 'pm', day.date) });
export const keyOf = (iso, slot) => `${iso}_${slot}`;

/* ---------- progress ---------- */
export function dayStatus(day, done) {
  const t = tasksOf(day);
  const slots = ['am', 'pm'].filter((s) => !t[s].rest);
  const n = slots.filter((s) => done[keyOf(day.date, s)]).length;
  if (!slots.length) return 'rest';
  if (n === slots.length) return 'full';
  return n ? 'partial' : 'none';
}

export function stats(done, today) {
  let total = 0, got = 0, due = 0, gotDue = 0;
  for (const d of DAYS) {
    const t = tasksOf(d);
    for (const s of ['am', 'pm']) {
      if (t[s].rest) continue;
      total++;
      const ok = !!done[keyOf(d.date, s)];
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
  if (i >= 0 && dayStatus(DAYS[i], done) !== 'full' && dayStatus(DAYS[i], done) !== 'rest') i--;
  while (i >= 0) {
    const st = dayStatus(DAYS[i], done);
    if (st === 'full') streak++;
    else if (st !== 'rest') break;
    i--;
  }
  return { total, got, due, gotDue, streak };
}

/* ---------- inline markdown ---------- */
// Splits "**bold** text" into React-safe parts: [{bold:true,text}, ...]
export function mdParts(s) {
  return s.split(/(\*\*.+?\*\*|`[^`]+`)/g).filter(Boolean).map((p) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return { bold: true, text: p.slice(2, -2) };
    if (p.startsWith('`') && p.endsWith('`') && p.length > 2) return { code: true, text: p.slice(1, -1) };
    return { text: p };
  });
}
