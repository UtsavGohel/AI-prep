import Md from './Md';
import { DESIGN_TOPICS, MILESTONES, SUBJECTS, keyOf } from '../lib/plan';

const GROUPS = [
  { from: 1, to: 18, name: 'Foundations' },
  { from: 19, to: 34, name: 'AI components' },
  { from: 35, to: 42, name: 'Product designs' },
  { from: 43, to: 50, name: 'Timed mocks' },
];

function DesignTopics({ today, done, onJump }) {
  if (!DESIGN_TOPICS.length) return null;
  const finished = DESIGN_TOPICS.filter((t) => done[keyOf(t.range[1], 'am')]).length;
  return (
    <section className="panel design">
      <div className="design-head">
        <h2 className="panel-title">System design · 50 topics</h2>
        <span className="chip">{finished} of {DESIGN_TOPICS.length} · Mon, Wed, Fri</span>
      </div>
      <div className="design-groups">
        {GROUPS.map((g) => (
          <div key={g.name} className="design-group">
            <h3>{g.name}</h3>
            <ol>
              {DESIGN_TOPICS.filter((t) => t.n >= g.from && t.n <= g.to).map((t) => {
                const isDone = !!done[keyOf(t.range[1], 'am')];
                const isNow = today >= t.range[0] && today <= t.range[1];
                return (
                  <li key={t.n} className={`dt ${isDone ? 'ok' : ''} ${isNow ? 'now' : ''}`}>
                    <button onClick={() => onJump(t.range[0])} title={t.covers.replace(/\*\*/g, '')}>
                      <span className="dt-n">{t.n}</span>
                      <span className="dt-name">{t.name}</span>
                      <span className="dt-date">{t.dates}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function Item({ dates, range, name, detail, today, onJump }) {
  const state = today > range[1] ? 'past' : today >= range[0] ? 'now' : 'next';
  return (
    <li className={`tl-item ${state}`}>
      <span className="tl-dot" aria-hidden="true" />
      <button className="tl-date" onClick={() => onJump(range[0])}>{dates.replace(/\*\*/g, '')}</button>
      <div className="tl-body">
        <h4>
          {name}
          {state === 'now' && <span className="chip status live">Now</span>}
        </h4>
        <p><Md text={detail} /></p>
      </div>
    </li>
  );
}

export default function Timelines({ today, done, onJump }) {
  return (
    <div className="timelines">
      <DesignTopics today={today} done={done} onJump={onJump} />
      <section className="panel">
        <h2 className="panel-title">AI subjects</h2>
        <ol className="tl">
          {SUBJECTS.map((s) => (
            <Item key={s.name} {...s} detail={s.outcome} today={today} onJump={onJump} />
          ))}
        </ol>
      </section>
      <section className="panel">
        <h2 className="panel-title">Projects</h2>
        <ol className="tl">
          {MILESTONES.map((m) => (
            <Item key={m.name} {...m} detail={m.doneWhen} today={today} onJump={onJump} />
          ))}
        </ol>
      </section>
    </div>
  );
}
