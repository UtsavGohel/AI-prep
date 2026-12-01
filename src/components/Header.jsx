import { BY_DATE, DAYS, LAST, daysBetween, fmt, fmtShort, nextStep, phaseClass, phaseOn, PHASES } from '../lib/plan';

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

const NAV = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'progress', label: 'Progress' },
  { id: 'glossary', label: 'Glossary' },
];

// Top bar on every page: brand, a one-line status, and the page menu.
export default function Header({ today, page, onPage, st, done }) {
  const idx = BY_DATE[today];
  const phase = phaseOn(today);
  const step = nextStep(done);

  return (
    <header className="topbar">
      <div className="brand">
        <span className="logo" aria-hidden="true" />
        <div>
          <div className="brand-name">AI Engineer Switch</div>
          <div className="brand-sub">
            {phase && <span className={`phase-pill ${phaseClass(phase.name)}`}>{phase.name}</span>}
            {idx !== undefined
              ? `Day ${idx + 1} of ${DAYS.length} · 🔥 ${st.streak} day streak${step ? ` · next: ${step.project} ${step.n}` : ''}`
              : today < DAYS[0].date
                ? `Starts ${fmt(DAYS[0].date, { weekday: 'short', month: 'short', day: 'numeric' })}`
                : 'Plan complete'}
          </div>
        </div>
      </div>
      <nav className="nav" aria-label="Pages">
        {NAV.map((n) => (
          <button key={n.id} className={`nav-tab ${page === n.id ? 'on' : ''}`} onClick={() => onPage(n.id)} aria-current={page === n.id ? 'page' : undefined}>
            {n.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

// The numbers, shown on the Progress page.
export function Stats({ today, st, done }) {
  const phase = phaseOn(today);
  const nextPhase = PHASES.find((p) => p.range[0] > today);
  const step = nextStep(done);
  const pct = st.total ? st.got / st.total : 0;

  return (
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
        <div className="stat-label">streak · {daysBetween(today, LAST)} days to go</div>
      </div>
      <div className="stat stat-wide">
        <div className="stat-label">Phase</div>
        <div className="stat-text">{phase ? phase.name : nextPhase ? `Next: ${nextPhase.name}` : 'Done'}</div>
        <div className="stat-label">
          {phase
            ? `until ${fmtShort(phase.range[1])} · ${daysBetween(today, phase.range[1])} days left`
            : nextPhase ? `from ${fmtShort(nextPhase.range[0])}` : ''}
        </div>
      </div>
      <div className="stat stat-wide">
        <div className="stat-label">Next project step</div>
        <div className="stat-text">{step ? `${step.project} ${step.n} · ${step.topic}` : 'All steps done'}</div>
        <div className="stat-label">
          {step ? `${step.area} · planned ${fmtShort(step.first)}${step.first < today ? ' · behind' : ''}` : ''}
        </div>
      </div>
    </div>
  );
}
