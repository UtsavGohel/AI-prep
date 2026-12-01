// Writes a slide-deck lesson for every learning session into plan/lessons/<slug>.md.
//
// Usage:
//   export ANTHROPIC_API_KEY=...            (or `ant auth login`)
//   npm run lessons                          # every missing lesson
//   npm run lessons -- --only "Design #7"    # one lesson (key = the "## " heading in plan/steps)
//   npm run lessons -- --limit 5             # the next 5 missing lessons
//   npm run lessons -- --force --only "..."  # regenerate one that already exists
//
// Lessons that already exist are skipped, so you can stop and re-run at any time.
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { execSync } from 'node:child_process';
import { lessonType, validateLesson } from './lesson-rules.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
execSync('node scripts/sync-plan.mjs', { cwd: root, stdio: 'ignore' });
const plan = JSON.parse(readFileSync(resolve(root, 'src/data/roadmap.json'), 'utf8'));
const outDir = resolve(root, 'plan/lessons');
mkdirSync(outDir, { recursive: true });

const MODEL = process.env.LESSON_MODEL || 'claude-opus-5-5';
const CONCURRENCY = Number(process.env.LESSON_CONCURRENCY || 3);
const args = process.argv.slice(2);
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const only = arg('--only');
const limit = Number(arg('--limit') || Infinity);
const force = args.includes('--force');

export const slugOf = (key) => key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Sessions that get a lesson: design topics, AI subjects, job-hunt evenings and project weekends.

// Find the roadmap text for a key, so the lesson matches exactly what the plan says.
const weekendDates = [];
{
  let n = 0;
  for (const d of plan.days) {
    const dow = new Date(d.date + 'T12:00:00').getDay();
    if (dow === 6) n++;
    if (dow === 6 || dow === 0) weekendDates.push([`Weekend ${Math.max(n, 1)} · ${dow === 6 ? 'Sat' : 'Sun'}`, d]);
  }
}
function taskText(key) {
  const wk = weekendDates.find(([k]) => k === key);
  if (wk) return { date: wk[1].date, text: wk[1].am };
  for (const d of plan.days) {
    for (const t of [d.am, d.pm]) {
      if (t.startsWith(`**${key}:**`) || t.startsWith(`**${key} · `)) return { date: d.date, text: t };
    }
  }
  return { date: '', text: '' };
}

const RULES = readFileSync(resolve(outDir, 'RULES.md'), 'utf8');
const EXAMPLE = existsSync(resolve(outDir, 'design-1.md')) ? readFileSync(resolve(outDir, 'design-1.md'), 'utf8') : '';

const SYSTEM = `You write daily study lessons for one learner: a working TypeScript/Node backend engineer (AWS, serverless) who is switching to an AI Engineer role at a remote US company. They study 2 hours in the morning (system design, Mon/Wed/Fri), about 1 hour in the evening (AI engineering with Python), and build projects on weekends.

Each lesson is a slide deck they read from start to finish instead of hunting for material. It must teach the topic itself, not point elsewhere. After reading it, they should be able to do the session's steps without other resources.

Follow these rules exactly. A program checks every rule and rejects lessons that break any of them.

<rules>
${RULES}
</rules>

${EXAMPLE ? `Here is an approved lesson that passes every rule. Match its depth, tone and structure (its content is for a different session):\n\n<example>\n${EXAMPLE}\n</example>\n\n` : ''}Output only the lesson markdown: start with the "# Today" slide. Do not add the HTML comment; it is added for you. Write plainly and specifically. No filler, no hype.`;

function userPrompt(key, steps, task) {
  return `Session: ${key}
Lesson type: ${lessonType(key)}
${task.date ? `Date in the plan: ${task.date}\n` : ''}What the roadmap says for this session:
${task.text || '(see steps)'}

The session's steps, in order:
${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Write the lesson deck for this session now.`;
}

const client = new Anthropic();

async function ask(messages) {
  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'high' },
    system: SYSTEM,
    messages,
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') throw new Error(`refused (${msg.stop_details?.category ?? 'no category'})`);
  if (msg.stop_reason === 'max_tokens') throw new Error('hit max_tokens; lesson was cut off');
  return msg;
}

async function generate(key) {
  const steps = plan.steps[key];
  const task = taskText(key);
  const messages = [{ role: 'user', content: userPrompt(key, steps, task) }];
  const usage = { input_tokens: 0, output_tokens: 0 };
  let text = '', model = MODEL, errors = [];
  // Write, check against RULES.md, and send back the problems up to 2 times.
  for (let round = 0; round < 3; round++) {
    const msg = await ask(messages);
    usage.input_tokens += msg.usage.input_tokens;
    usage.output_tokens += msg.usage.output_tokens;
    model = msg.model;
    text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    errors = validateLesson(text, key);
    if (!errors.length) break;
    messages.push({ role: 'assistant', content: msg.content });
    messages.push({ role: 'user', content: `The lesson breaks these rules:\n${errors.map((e) => `- ${e}`).join('\n')}\n\nRewrite the whole lesson so it follows every rule. Output only the lesson markdown.` });
  }
  if (errors.length) throw new Error(`still breaks RULES.md after 3 tries:\n   - ${errors.join('\n   - ')}`);
  const header = `<!-- lesson: ${key} · generated by ${model} on ${new Date().toISOString().slice(0, 10)} -->\n\n`;
  writeFileSync(resolve(outDir, `${slugOf(key)}.md`), header + text + '\n');
  return usage;
}

const keys = Object.keys(plan.steps)
  .filter((k) => lessonType(k) && plan.steps[k].length >= 2)
  .filter((k) => (only ? k === only : true))
  .filter((k) => force || !existsSync(resolve(outDir, `${slugOf(k)}.md`)))
  .slice(0, limit);

if (only && !keys.length) {
  console.log(`Nothing to do for "${only}". Check the key matches a "## " heading in plan/steps, or pass --force to regenerate.`);
  process.exit(0);
}
console.log(`${keys.length} lessons to write with ${MODEL} (${CONCURRENCY} at a time)…`);

let done = 0, failed = 0, inTok = 0, outTok = 0;
const queue = [...keys];
async function worker() {
  while (queue.length) {
    const key = queue.shift();
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const usage = await generate(key);
        inTok += usage.input_tokens; outTok += usage.output_tokens;
        console.log(`✓ ${++done}/${keys.length}  ${key}`);
        break;
      } catch (err) {
        const retryable = err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError || err instanceof Anthropic.APIConnectionError;
        if (err instanceof Anthropic.AuthenticationError) {
          console.error('Authentication failed. Set ANTHROPIC_API_KEY or run `ant auth login`, then try again.');
          process.exit(1);
        }
        if (retryable && attempt < 3) { await new Promise((r) => setTimeout(r, 5000 * attempt)); continue; }
        failed++;
        console.error(`✗ ${key}: ${err.message}`);
        break;
      }
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, keys.length) }, worker));
console.log(`\nDone: ${done} written, ${failed} failed. Tokens: ${inTok.toLocaleString()} in, ${outTok.toLocaleString()} out.`);
if (failed) console.log('Run the same command again to retry the failed ones.');
