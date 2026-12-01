import { useState } from 'react';
import Md from './Md';
import LessonViewer from './LessonViewer';
import {
  BY_DATE, DAYS, daysBetween, fmt, fmtMinutes, fmtTime, keyOf, lessonLoader, parseStep,
  sessionsFor, stepsInfo, subjectOn, tasksOf, totalMinutes,
} from '../lib/plan';

function Steps({ steps, baseKey, done, toggle, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!steps.length) return null;
  const keys = steps.map((_, i) => `${baseKey}_s${i}`);
  const count = keys.filter((k) => done[k]).length;
  const total = totalMinutes(steps);
  const onStep = (k) => {
    toggle(k);
    // Ticking the last open step also marks the whole session done.
    if (!done[k] && count + 1 === steps.length && !done[baseKey]) toggle(baseKey);
  };
  return (
    <div className={`steps ${open ? 'is-open' : ''}`}>
      <button className="steps-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <svg className="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
        <span className="steps-title">Steps</span>
        <span className="steps-meta">
          {count}/{steps.length} done{total ? ` · ~${fmtMinutes(total)}` : ''}
        </span>
        <span className="steps-bar" aria-hidden="true"><i style={{ width: `${(count / steps.length) * 100}%` }} /></span>
      </button>
      {open && (
        <ol>
          {steps.map((s, i) => {
            const p = parseStep(s);
            const ok = !!done[keys[i]];
            return (
              <li key={i} className={ok ? 'ok' : ''}>
                <button className="step-n" onClick={() => onStep(keys[i])} aria-pressed={ok} aria-label={`Step ${i + 1}: ${ok ? 'done' : 'mark done'}`}>
                  {ok ? '✓' : i + 1}
                </button>
                <div className="step-body">
                  <div className="step-lead">
                    <button className="step-lead-text" onClick={() => onStep(keys[i])}>
                      <Md text={p.lead} />
                    </button>
                    {p.label && <span className={`step-time ${p.after ? 'after' : ''}`}>{p.after ? `after · ${p.label}` : p.label}</span>}
                  </div>
                  {p.detail && (
                    <div className="step-detail">
                      <Md text={p.detail} copyable />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function timeStatus(isToday, session, now, isDone) {
  if (!isToday) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = session.start[0] * 60 + session.start[1];
  const end = session.end[0] * 60 + session.end[1];
  if (isDone) return null;
  if (mins >= start && mins < end) return { kind: 'live', text: `Now · ${end - mins} min left` };
  if (mins < start) {
    const d = start - mins;
    const h = Math.floor(d / 60);
    return { kind: 'soon', text: `Starts in ${h ? `${h}h ` : ''}${d % 60}m` };
  }
  return { kind: 'late', text: 'Time passed, still to do' };
}

function Session({ task, session, iso, isToday, now, done, toggle }) {
  const k = keyOf(iso, task.slot);
  const isDone = !!done[k];
  const status = timeStatus(isToday, session, now, isDone || task.rest);
  const info = stepsInfo(task, iso);
  const loader = lessonLoader(info.key);
  const [lessonOpen, setLessonOpen] = useState(false);

  return (
    <div className={`session ${task.slot} ${task.rest ? 'rest' : ''} ${isDone ? 'done' : ''}`}>
      <div className="session-time">
        <span className="t-start">{fmtTime(session.start)}</span>
        <span className="t-line" />
        <span className="t-end">{fmtTime(session.end)}</span>
      </div>

      <article className="session-card">
        <div className="session-meta">
          <span className="session-slot">{session.label}</span>
          {task.tag && <span className="chip">{task.tag}</span>}
          {task.planned && <span className="chip chip-quiet">{task.planned} planned</span>}
          {status && <span className={`chip status ${status.kind}`}>{status.text}</span>}
        </div>

        <h3 className="session-title">{task.rest ? 'Free time' : task.title}</h3>
        {task.body && (
          <p className="session-body">
            <Md text={task.body} />
          </p>
        )}
        {task.poc && (
          <div className="poc">
            <div className="poc-label">{task.pocLabel}</div>
            <p>
              <Md text={task.poc} />
            </p>
          </div>
        )}

        <Steps key={`${iso}-${task.slot}`} steps={info.steps} baseKey={k} done={done} toggle={toggle} defaultOpen={isToday && !isDone} />

        {!task.rest && (
          <div className="session-actions">
            {loader && (
              <button className="lesson-btn" onClick={() => setLessonOpen(true)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="4" width="14" height="10" rx="2" /><path d="M8 7.5v4l3.5-2z" /></svg>
                Open lesson
              </button>
            )}
            <button className="done-btn" onClick={() => toggle(k)} aria-pressed={isDone}>
              <span className="done-box" aria-hidden="true">
                <svg viewBox="0 0 20 20"><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
              </span>
              {isDone ? 'Done' : 'Mark as done'}
            </button>
          </div>
        )}
        {!task.rest && !loader && info.key && /^(Design|Weekend|Python|LLM|RAG|Evals|Agents|MCP|Production|Safety|Fine-tuning|Job hunt)/.test(info.key) && (
          <div className="lesson-missing">
            No lesson yet. Run <code>npm run lessons -- --only "{info.key}"</code>
          </div>
        )}
      </article>
      {lessonOpen && loader && (
        <LessonViewer
          title={task.title}
          slot={task.slot}
          load={loader}
          onClose={() => setLessonOpen(false)}
        />
      )}
    </div>
  );
}

export default function DayDetail({ iso, today, now, done, toggle, onStep, onToday }) {
  const idx = BY_DATE[iso];
  const day = DAYS[idx];
  const t = tasksOf(day);
  const sessions = sessionsFor(iso);
  const isToday = iso === today;
  const subj = subjectOn(iso);
  const diff = daysBetween(today, iso);
  const rel = isToday ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : diff > 0 ? `In ${diff} days` : `${-diff} days ago`;

  return (
    <section className="panel day" aria-label="Selected day">
      <div className="day-head">
        <div>
          <div className={`rel ${isToday ? 'is-today' : ''}`}>{rel}</div>
          <h2 className="day-title">
            {fmt(iso, { weekday: 'long' })}
            <span>{fmt(iso, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </h2>
          <div className="day-sub">
            Week {day.week} · Day {idx + 1} of {DAYS.length}
            {subj && <> · {subj.name}</>}
          </div>
        </div>
        <div className="day-nav">
          <button className="icon-btn" onClick={() => onStep(-1)} disabled={idx === 0} aria-label="Previous day">‹</button>
          {!isToday && today >= DAYS[0].date && today <= DAYS[DAYS.length - 1].date && (
            <button className="today-btn" onClick={onToday}>Today</button>
          )}
          <button className="icon-btn" onClick={() => onStep(1)} disabled={idx === DAYS.length - 1} aria-label="Next day">›</button>
        </div>
      </div>

      <div className="sessions">
        <Session task={t.am} session={sessions.am} iso={iso} isToday={isToday} now={now} done={done} toggle={toggle} />
        <Session task={t.pm} session={sessions.pm} iso={iso} isToday={isToday} now={now} done={done} toggle={toggle} />
      </div>
    </section>
  );
}
