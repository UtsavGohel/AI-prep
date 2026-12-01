// Checks a lesson file against plan/lessons/RULES.md. Used by check-lessons and generate-lessons.

export function lessonType(key) {
  if (/^Design #\d+$/.test(key)) return 'design';
  if (/^Weekend \d+ · (Sat|Sun)$/.test(key)) return 'project';
  if (/^Job hunt · /.test(key)) return 'career';
  if (/^(Python|LLM|RAG|Evals|Agents|MCP|Production|Safety|Fine-tuning) · /.test(key)) return 'ai';
  return null;
}

// Splits on lines that are exactly --- (outside code fences). Same logic as the app's viewer.
export function splitSlides(src) {
  const body = src.replace(/^<!--[\s\S]*?-->\s*/, '');
  const slides = [];
  let cur = [];
  let fence = false;
  for (const line of body.split('\n')) {
    if (/^\s*```/.test(line)) fence = !fence;
    if (!fence && /^---\s*$/.test(line)) {
      if (cur.join('').trim()) slides.push(cur.join('\n').trim());
      cur = [];
    } else cur.push(line);
  }
  if (cur.join('').trim()) slides.push(cur.join('\n').trim());
  return slides;
}

const titleOf = (slide) => (slide.match(/^# (.+)$/m) || [])[1]?.trim() ?? '';
const is = (title, name) => title === name || title.startsWith(`${name}:`);

function proseWords(slide) {
  const noCode = slide.replace(/```[\s\S]*?```/g, '');
  const noTables = noCode.split('\n').filter((l) => !l.trim().startsWith('|')).join('\n');
  const noHeading = noTables.replace(/^# .+$/m, '');
  return noHeading.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
}

export function parseFlashcards(slide) {
  const cards = [];
  const lines = slide.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const q = lines[i].match(/^\s*-\s*Q:\s*(.+)$/);
    const a = lines[i + 1]?.match(/^\s+A:\s*(.+)$/);
    if (q && a) { cards.push({ q: q[1].trim(), a: a[1].trim() }); i++; }
  }
  return cards;
}

const COMMON_ORDER = ['Today', 'Before you start'];
const COMMON_END = ['Common mistakes', 'Check yourself', 'Answers', 'Recap', 'Sources', 'Flashcards'];
const EXTRA = {
  ai: ['Step', 'Break it', 'Say it in 2 minutes'],
  design: ['Architecture', 'Estimate', 'Tradeoffs', 'AI angle', 'Interview questions', 'Present it in 5 minutes'],
  project: ["What we're adding", 'Step', 'AWS services and permissions', 'Cost', 'Debugging', 'Done when'],
  career: ['Example', 'Done when'],
};

export function validateLesson(src, key) {
  const errors = [];
  const type = lessonType(key);
  if (!type) return [`"${key}" is not a session type that has lessons`];

  const pre = src.replace(/^<!--[\s\S]*?-->\s*/, '');
  if (!pre.startsWith('# ')) errors.push('The file must start with a slide heading (after an optional HTML comment).');

  const slides = splitSlides(src);
  const titles = slides.map(titleOf);
  if (slides.length < 14 || slides.length > 24) errors.push(`Has ${slides.length} slides; must have 14 to 24.`);

  slides.forEach((s, i) => {
    const h1 = s.replace(/```[\s\S]*?```/g, '').split('\n').filter((l) => /^# /.test(l));
    if (!s.startsWith('# ')) errors.push(`Slide ${i + 1} does not start with a "# " heading.`);
    if (h1.length !== 1) errors.push(`Slide ${i + 1} ("${titles[i]}") has ${h1.length} level-1 headings; must have exactly 1.`);
    const w = proseWords(s);
    if (w > 150) errors.push(`Slide ${i + 1} ("${titles[i]}") has ${w} words of prose; the limit is 150.`);
    for (const block of s.match(/```[\s\S]*?```/g) || []) {
      if (/^```\s*$/m.test(block.split('\n')[0])) errors.push(`Slide ${i + 1} ("${titles[i]}") has a code block without a language tag.`);
      if (/^\s*(#|\/\/)?\s*\.\.\.\s*$/m.test(block) || /:\s*\.\.\.\s*$/m.test(block) || /rest of (the )?code/i.test(block)) {
        errors.push(`Slide ${i + 1} ("${titles[i]}") has a "..." placeholder in code; code must be complete.`);
      }
    }
    if (/<[a-z][^>]*>/i.test(s.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, ''))) errors.push(`Slide ${i + 1} ("${titles[i]}") contains HTML.`);
    const callouts = (s.match(/^> \*\*(Tip|Watch out|Interview):\*\*/gm) || []).length;
    if (callouts > 1) errors.push(`Slide ${i + 1} ("${titles[i]}") has ${callouts} callouts; at most 1.`);
  });

  // Order: Today first, Before you start second, Flashcards last; the common end sections in order.
  if (!is(titles[0] ?? '', 'Today')) errors.push('The first slide must be "# Today".');
  if (!is(titles[1] ?? '', 'Before you start')) errors.push('The second slide must be "# Before you start".');
  if (!is(titles.at(-1) ?? '', 'Flashcards')) errors.push('The last slide must be "# Flashcards".');

  const find = (name) => titles.findIndex((t) => is(t, name));
  let last = -1;
  for (const name of COMMON_END) {
    const at = find(name);
    if (at < 0) errors.push(`Missing required slide "# ${name}".`);
    else if (at < last) errors.push(`"# ${name}" is out of order; required order: ${COMMON_END.join(', ')}.`);
    else last = at;
  }
  for (const name of EXTRA[type]) {
    if (name === 'Step') {
      if (!titles.some((t) => /^Step \d+:/.test(t))) errors.push('Missing at least one "# Step N: ..." walkthrough slide.');
    } else if (find(name) < 0) errors.push(`Missing required slide "# ${name}" for ${type} lessons.`);
  }
  for (const name of [...COMMON_ORDER, ...COMMON_END]) {
    if (titles.filter((t) => is(t, name)).length > 1) errors.push(`"# ${name}" appears more than once.`);
  }

  // Section contents.
  const slideFor = (name) => slides[find(name)] ?? '';
  const numbered = (s) => (s.match(/^\s*\d+\.\s+/gm) || []).length;
  const bullets = (s) => (s.match(/^\s*[-*]\s+/gm) || []).length;
  if (find('Before you start') >= 0 && bullets(slideFor('Before you start')) < 3) errors.push('"# Before you start" needs 3 bullets.');
  if (find('Common mistakes') >= 0 && bullets(slideFor('Common mistakes')) < 4) errors.push('"# Common mistakes" needs 4 or 5 bullets.');
  const cq = numbered(slideFor('Check yourself'));
  const ca = numbered(slideFor('Answers'));
  if (find('Check yourself') >= 0 && (cq < 4 || cq > 5)) errors.push(`"# Check yourself" has ${cq} numbered questions; needs 4 or 5.`);
  if (find('Answers') >= 0 && ca !== cq) errors.push(`"# Answers" has ${ca} numbered answers but "# Check yourself" has ${cq} questions.`);
  if (find('Recap') >= 0 && bullets(slideFor('Recap')) !== 5) errors.push(`"# Recap" has ${bullets(slideFor('Recap'))} bullets; needs exactly 5.`);
  const src_n = bullets(slideFor('Sources'));
  if (find('Sources') >= 0 && (src_n < 2 || src_n > 4)) errors.push(`"# Sources" has ${src_n} bullets; needs 2 to 4.`);
  const cards = parseFlashcards(slideFor('Flashcards'));
  if (find('Flashcards') >= 0 && (cards.length < 5 || cards.length > 8)) errors.push(`"# Flashcards" has ${cards.length} cards in "- Q: / A:" form; needs 5 to 8.`);

  if (type === 'design') {
    if (!/```text/.test(slideFor('Architecture'))) errors.push('"# Architecture" needs a ```text diagram.');
    if (numbered(slideFor('Interview questions')) < 4) errors.push('"# Interview questions" needs 4 numbered questions with answers.');
    if (numbered(slideFor('Present it in 5 minutes')) < 3) errors.push('"# Present it in 5 minutes" needs numbered points.');
    if (!/\d/.test(slideFor('Estimate'))) errors.push('"# Estimate" needs real numbers.');
  }
  if (type === 'project' && !/```text/.test(slideFor("What we're adding"))) errors.push(`"# What we're adding" needs a \`\`\`text diagram.`);
  return errors;
}
