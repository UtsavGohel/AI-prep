import { subjectOn, nextSubject, milestoneOn, nextMilestone, daysBetween, fmt, BY_DATE, DAYS, LAST } from '../lib/plan';

function Ring({ value }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r={r} className="ring-track" />
      <circle cx="28" cy="28" r={r} className="ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
    </svg>
  );
}

export default function Header({ today, st }) {
  const idx = BY_DATE[today];
  const subj = subjectOn(today);
  const nextSubj = nextSubject(today);
  const mile = milestoneOn(today);
  const nextMile = nextMilestone(today);
  const pct = st.total ? st.got / st.total : 0;

  return (
    <header className="header">
      <div className="brand">
        <span className="logo" aria-hidden="true" />
        <div>
          <div className="brand-name">AI Engineer Switch</div>
          <div className="brand-sub">
            {idx !== undefined
              ? `Week ${DAYS[idx].week} of 20 · day ${idx + 1} of ${DAYS.length} · ${daysBetween(today, LAST)} days to go`
              : today < DAYS[0].date
                ? `Starts ${fmt(DAYS[0].date, { weekday: 'short', month: 'short', day: 'numeric' })}`
                : 'Plan complete'}
          </div>
        </div>
      </div>

      <div className="stats">
        <div className="stat stat-ring">
          <Ring value={pct} />
          <div>
            <div className="stat-value">{Math.round(pct * 100)}%</div>
            <div className="stat-label">{st.got} of {st.total} sessions</div>
          </div>
        </div>
        <div className="stat">
          <div className="stat-value">{st.gotDue}<span>/{st.due}</span></div>
          <div className="stat-label">done so far</div>
        </div>
        <div className="stat">
          <div className="stat-value">{st.streak}<span> {st.streak === 1 ? 'day' : 'days'}</span></div>
          <div className="stat-label">streak</div>
        </div>
        <div className="stat stat-wide">
          <div className="stat-label">AI subject</div>
          <div className="stat-text">
            {subj ? subj.name : nextSubj ? `Next: ${nextSubj.name}` : 'Interview phase'}
          </div>
          <div className="stat-label">
            {subj
              ? `until ${fmt(subj.range[1], { month: 'short', day: 'numeric' })}`
              : nextSubj
                ? `from ${fmt(nextSubj.range[0], { month: 'short', day: 'numeric' })}`
                : 'mocks and final rounds'}
          </div>
        </div>
        <div className="stat stat-wide">
          <div className="stat-label">Project</div>
          <div className="stat-text">{mile ? mile.name : nextMile ? `Next: ${nextMile.name}` : 'All shipped'}</div>
          <div className="stat-label">
            {mile
              ? `due ${fmt(mile.range[1], { month: 'short', day: 'numeric' })} · ${daysBetween(today, mile.range[1])} days left`
              : nextMile
                ? `from ${fmt(nextMile.range[0], { month: 'short', day: 'numeric' })}`
                : ''}
          </div>
        </div>
      </div>
    </header>
  );
}
