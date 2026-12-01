import Md from './Md';
import { AREAS, DAYS, PHASES, ROTATION, fmtShort, keyOf, phaseClass, projectSteps } from '../lib/plan';

function Phases({ today, onJump }) {
  return (
    <section className="panel">
      <h2 className="panel-title">Phases</h2>
      <ol className="tl">
        {PHASES.map((p) => {
          const state = today > p.range[1] ? 'past' : today >= p.range[0] ? 'now' : 'next';
          return (
            <li key={p.name} className={`tl-item ${state} ${phaseClass(p.name)}`}>
              <span className="tl-dot" aria-hidden="true" />
              <button className="tl-date" onClick={() => onJump(p.range[0])}>{fmtShort(p.range[0])} – {fmtShort(p.range[1])}</button>
              <div className="tl-body">
                <h4>
                  {p.name}
                  {state === 'now' && <span className="chip status live">Now</span>}
                </h4>
                <p><Md text={p.goal} /></p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// One square per step, grouped by AI area: the coverage fills up as you go.
function Project({ name, steps, today, onJump }) {
  const mine = steps.filter((s) => s.project === name);
  const doneN = mine.filter((s) => s.ok).length;
  const areas = AREAS.filter((a) => mine.some((s) => s.area === a));
  return (
    <div className="proj">
      <div className="proj-head">
        <h3>{name}</h3>
        <span className="chip">{doneN} of {mine.length} steps</span>
      </div>
      <div className="proj-bar" aria-hidden="true"><i style={{ width: `${(doneN / mine.length) * 100}%` }} /></div>
      <div className="proj-areas">
        {areas.map((a) => {
          const list = mine.filter((s) => s.area === a);
          return (
            <div key={a} className="proj-area">
              <span className={`proj-area-name a-${a.toLowerCase()}`}>{a}</span>
              <span className="proj-squares">
                {list.map((s) => {
                  const now = today >= s.first && today <= s.last;
                  const late = !s.ok && s.last < today;
                  return (
                    <button
                      key={s.n}
                      className={`sq ${s.ok ? 'ok' : ''} ${now ? 'now' : ''} ${late ? 'late' : ''}`}
                      onClick={() => onJump(s.first)}
                      title={`${name} ${s.n} · ${s.topic} · ${fmtShort(s.first)}`}
                    >
                      {s.n}
                    </button>
                  );
                })}
              </span>
              <span className="proj-count">{list.filter((s) => s.ok).length}/{list.length}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Rotation({ done }) {
  return (
    <section className="panel">
      <h2 className="panel-title">Interview prep · 15 min every weekday</h2>
      <ul className="rot">
        {ROTATION.map((r) => {
          const all = DAYS.flatMap((d) => d.sessions.filter((s) => s.kind === 'interview' && s.area === r.area).map((s) => keyOf(d.date, s.id)));
          const got = all.filter((k) => done[k]).length;
          return (
            <li key={r.day}>
              <span className="rot-day">{r.day}</span>
              <div className="rot-body">
                <div className="rot-top">
                  <strong>{r.area}</strong>
                  <span className="rot-count">{got}/{all.length}</span>
                </div>
                <div className="rot-topics"><Md text={r.topics} /></div>
                <span className="proj-bar small" aria-hidden="true"><i style={{ width: `${all.length ? (got / all.length) * 100 : 0}%` }} /></span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Timelines({ today, done, onJump }) {
  const steps = projectSteps(done);
  return (
    <div className="timelines">
      <section className="panel projects">
        <h2 className="panel-title">AI topic coverage</h2>
        <div className="proj-grid">
          <Project name="Scout" steps={steps} today={today} onJump={onJump} />
          <Project name="Cite" steps={steps} today={today} onJump={onJump} />
        </div>
      </section>
      <Phases today={today} onJump={onJump} />
      <Rotation done={done} />
    </div>
  );
}
