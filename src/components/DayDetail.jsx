import { useState } from 'react';
import Md from './Md';
import LessonViewer from './LessonViewer';
import {
  AREA_INFO, BY_DATE, DAYS, checklistFor, fmtShort, daysBetween, describe, fmt, fmtMinutes, fmtTime, isOff, keyOf, lessonLoader,
  parseStep, phaseClass, questionFor, timeOf, totalMinutes,
} from '../lib/plan';

function Checklist({ items, baseKey, done, toggle, defaultOpen, title }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!items.length) return null;
  const keys = items.map((_, i) => `${baseKey}_s${i}`);
  const count = keys.filter((k) => done[k]).length;
  const total = totalMinutes(items);
  const onItem = (k) => {
    toggle(k);
    // Ticking the last open item also marks the whole session done.
    if (!done[k] && count + 1 === items.length && !done[baseKey]) toggle(baseKey);
  };
  return (
    <div className={`steps ${open ? 'is-open' : ''}`}>
      <button className="steps-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <svg className="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" /></svg>
        <span className="steps-title">{title}</span>
        <span className="steps-meta">
          {count}/{items.length} done{total ? ` · ~${fmtMinutes(total)}` : ''}
        </span>
        <span className="steps-bar" aria-hidden="true"><i style={{ width: `${(count / items.length) * 100}%` }} /></span>
      </button>
      {open && (
        <ol>
          {items.map((s, i) => {
            const p = parseStep(s);
            const ok = !!done[keys[i]];
            return (
              <li key={i} className={ok ? 'ok' : ''}>
                <button className="step-n" onClick={() => onItem(keys[i])} aria-pressed={ok} aria-label={`Item ${i + 1}: ${ok ? 'done' : 'mark done'}`}>
                  {ok ? '✓' : i + 1}
                </button>
                <div className="step-body">
                  <div className="step-lead">
                    <button className="step-lead-text" onClick={() => onItem(keys[i])}>
                      <Md text={p.lead} />
                    </button>
                    {p.label && <span className="step-time">{p.label}</span>}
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

function timeStatus(isToday, time, now, quiet) {
  if (!isToday || quiet) return null;
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = time.start[0] * 60 + time.start[1];
  const end = time.end[0] * 60 + time.end[1];
  if (mins >= start && mins < end) return { kind: 'live', text: `Now · ${end - mins} min left` };
  if (mins < start) {
    const d = start - mins;
    const h = Math.floor(d / 60);
    return { kind: 'soon', text: `Starts in ${h ? `${h}h ` : ''}${d % 60}m` };
  }
  return { kind: 'late', text: 'Time passed, still to do' };
}

// Card body: what this session asks for, by kind.
function Body({ s, iso }) {
  if (s.kind === 'step' || s.kind === 'ship' || s.kind === 'catchup') {
    if (s.kind === 'catchup') return <p className="session-body">Finish anything that slipped this phase. Nothing new today.</p>;
    return (
      <dl className="facts">
        <dt>{s.kind === 'ship' ? 'Ship' : 'How you implement it'}</dt>
        <dd><Md text={s.build} /></dd>
        <dt>Done when</dt>
        <dd><Md text={s.done} /></dd>
      </dl>
    );
  }
  if (s.kind === 'interview') {
    const q = questionFor(iso, s.area);
    return (
      <>
        <p className="session-body"><strong>Topics:</strong> <Md text={s.topics} /></p>
        <div className="poc">
          <div className="poc-label">{q ? `Today's question · ${q.n} of ${q.of}` : "Today's question"}</div>
          <p>{q ? <Md text={q.text} /> : <span className="muted">Question bank coming soon. Until then, pick any topic above and explain it out loud.</span>}</p>
        </div>
      </>
    );
  }
  if (s.kind === 'video') {
    const a = AREA_INFO[s.areaKey];
    return (
      <div className="poc">
        <div className="poc-label">You just finished {a?.steps.length ?? ''} {s.area} topics</div>
        <p>Explain the whole area in one video: {a?.steps.map((x) => x.topic).join(', ')}. Use what you built in {s.project} as the example.</p>
      </div>
    );
  }
  if (s.detail) return <p className="session-body"><Md text={s.detail} /></p>;
  return null;
}

function Session({ s, day, isToday, now, done, toggle }) {
  const k = keyOf(day.date, s.id);
  const isDone = !!done[k];
  const off = isOff(s);
  const time = timeOf(s, day);
  const status = timeStatus(isToday, time, now, isDone || off);
  const d = describe(s);
  const items = checklistFor(s);
  const loader = lessonLoader(s);
  const [lessonOpen, setLessonOpen] = useState(false);
  const slot = s.id === 'am' ? 'am' : s.id === 'review' ? 'review' : s.kind === 'video' ? 'video' : 'pm';

  return (
    <div className={`session ${slot} ${off ? 'rest' : ''} ${isDone ? 'done' : ''}`}>
      <div className="session-time">
        <span className="t-start">{fmtTime(time.start)}</span>
        <span className="t-line" />
        <span className="t-end">{fmtTime(time.end)}</span>
      </div>

      <article className="session-card">
        <div className="session-meta">
          <span className="session-slot">{time.label}{s.count > 1 ? ` · ${s.index} of ${s.count}` : ''}</span>
          {d.tag && <span className="chip">{d.tag}</span>}
          {s.area && (s.kind === 'step' || s.kind === 'video') && (
            <span className={`chip area a-${s.area.toLowerCase()}`}>
              {s.area}{s.kind === 'step' ? ` · ${s.areaIndex} of ${s.areaCount}` : ''}
            </span>
          )}
          {s.part && <span className="chip chip-quiet">day {s.part[0]} of {s.part[1]}</span>}
          {status && <span className={`chip status ${status.kind}`}>{status.text}</span>}
        </div>

        {s.kind === 'step' && <div className="today-learn">Today you learn</div>}
        <h3 className="session-title">{d.title}</h3>
        <Body s={s} iso={day.date} />

        <Checklist
          key={`${day.date}-${s.id}`}
          title={s.kind === 'step' ? 'Learning loop' : 'Checklist'}
          items={items}
          baseKey={k}
          done={done}
          toggle={toggle}
          defaultOpen={isToday && !isDone && s.kind !== 'interview'}
        />

        {!off && (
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
      </article>
      {lessonOpen && loader && (
        <LessonViewer title={d.title} slot="pm" load={loader} onClose={() => setLessonOpen(false)} />
      )}
    </div>
  );
}

// Shown on the first day of an area: what it is, every topic in it, and how each one gets built.
function AreaBanner({ s, iso }) {
  const a = AREA_INFO[s.areaKey];
  if (!a) return null;
  return (
    <div className={`area-banner a-${a.area.toLowerCase()}`} role="note">
      <div className="ab-kicker">New topic starts today · {a.project}</div>
      <h3 className="ab-title">Now learning: {a.area}</h3>
      <p className="ab-about">{a.about}</p>
      <div className="ab-meta">{a.steps.length} topics · {fmtShort(a.range[0])} – {fmtShort(a.range[1])} · ends with a video explaining it</div>
      <ol className="ab-list">
        {a.steps.map((x) => (
          <li key={x.n} className={x.date === iso ? 'is-today' : ''}>
            <span className="ab-n">{x.n}</span>
            <div>
              <div className="ab-topic">{x.topic}{x.date === iso && <span className="chip status live">Today</span>}<span className="ab-date">{fmtShort(x.date)}</span></div>
              <div className="ab-build"><Md text={x.build} /></div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function DayDetail({ iso, today, now, done, toggle, onStep, onToday }) {
  const idx = BY_DATE[iso];
  const day = DAYS[idx];
  const isToday = iso === today;
  const diff = daysBetween(today, iso);
  const rel = isToday ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : diff > 0 ? `In ${diff} days` : `${-diff} days ago`;
  const inPhase = DAYS.filter((d) => d.phase === day.phase);
  const phaseDay = inPhase.findIndex((d) => d.date === iso) + 1;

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
            <span className={`phase-pill ${phaseClass(day.phase)}`}>{day.phase}</span>
            Day {phaseDay} of {inPhase.length} · day {idx + 1} of {DAYS.length} overall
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

      {day.sessions.filter((s) => s.areaStart).map((s) => (
        <AreaBanner key={`ab-${s.areaKey}`} s={s} iso={iso} />
      ))}

      <div className="sessions">
        {day.sessions.map((s) => (
          <Session key={s.id} s={s} day={day} isToday={isToday} now={now} done={done} toggle={toggle} />
        ))}
      </div>
    </section>
  );
}
