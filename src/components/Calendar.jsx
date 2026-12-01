import { useMemo } from 'react';
import { BY_DATE, DAYS, FIRST, LAST, PHASES, dayStatus, describe, isOff, keyOf, phaseClass, toIso } from '../lib/plan';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Every month the plan touches, e.g. Nov 2026 … Apr 2027.
const MONTHS = (() => {
  const out = [];
  const [fy, fm] = FIRST.split('-').map(Number);
  const [ly, lm] = LAST.split('-').map(Number);
  for (let y = fy, m = fm - 1; y < ly || (y === ly && m <= lm - 1); m++) {
    if (m === 12) { m = 0; y++; }
    out.push([y, m]);
  }
  return out;
})();

export const monthIndexOf = (iso) => {
  const [y, m] = iso.split('-').map(Number);
  const i = MONTHS.findIndex(([yy, mm]) => yy === y && mm === m - 1);
  return i < 0 ? (iso < FIRST ? 0 : MONTHS.length - 1) : i;
};

const slotOf = (s) => (s.id === 'am' ? 'am' : s.id === 'review' ? 'review' : s.kind === 'video' ? 'video' : 'pm');

export default function Calendar({ month, setMonth, selected, onSelect, today, done }) {
  const [y, m] = MONTHS[month];
  const label = new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const cells = useMemo(() => {
    const first = new Date(y, m, 1);
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const count = new Date(y, m + 1, 0).getDate();
    const arr = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= count; d++) arr.push(toIso(new Date(y, m, d)));
    while (arr.length % 7) arr.push(null);
    return arr;
  }, [y, m]);

  return (
    <section className="panel calendar" aria-label="Calendar">
      <div className="cal-head">
        <h2>{label}</h2>
        <div className="cal-nav">
          <button className="icon-btn" onClick={() => setMonth(month - 1)} disabled={month === 0} aria-label="Previous month">‹</button>
          <button className="icon-btn" onClick={() => setMonth(month + 1)} disabled={month === MONTHS.length - 1} aria-label="Next month">›</button>
        </div>
      </div>

      <div className="cal-grid" role="grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="cal-wd">{w}</div>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <div key={`e${i}`} className="cal-cell empty" />;
          const day = DAYS[BY_DATE[iso]];
          const n = Number(iso.slice(8));
          if (!day) {
            return (
              <div key={iso} className="cal-cell outside">
                <span className="cal-num">{n}</span>
              </div>
            );
          }
          const status = dayStatus(day, done);
          const starts = day.sessions.find((s) => s.areaStart);
          const cls = [
            'cal-cell',
            phaseClass(day.phase),
            `st-${status}`,
            iso === today && 'is-today',
            iso === selected && 'is-selected',
            iso < today && status !== 'full' && status !== 'rest' && 'is-missed',
          ].filter(Boolean).join(' ');
          return (
            <button key={iso} className={cls} onClick={() => onSelect(iso)} aria-label={iso} aria-pressed={iso === selected}>
              <span className="cal-phase" aria-hidden="true" />
              <span className="cal-top">
                <span className="cal-num">{n}</span>
                {starts && <span className={`cal-new a-${starts.area.toLowerCase()}`} title={`${starts.area} starts`}>{starts.area}</span>}
                {status === 'full' && <span className="cal-check" aria-hidden="true">✓</span>}
              </span>
              <span className="cal-items">
                {day.sessions.map((s) => (
                  <span
                    key={s.id}
                    className={`cal-item ${slotOf(s)} ${isOff(s) ? 'rest' : ''} ${done[keyOf(iso, s.id)] ? 'ok' : ''}`}
                    title={`${describe(s).short} · ${describe(s).title}`}
                  >
                    <span className="cal-dot" />
                    <span className="cal-label">{describe(s).short}</span>
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="legend">
        {PHASES.map((p) => (
          <span key={p.name}><i className={`lg phase ${phaseClass(p.name)}`} />{p.name}</span>
        ))}
        <span className="legend-gap" />
        <span><i className="lg am" />Interview prep</span>
        <span><i className="lg pm" />Main session</span>
        <span><i className="lg review" />Sunday review</span>
        <span><i className="lg video" />Area video</span>
        <span><i className="lg ok" />Done</span>
        <span><i className="lg missed" />Missed</span>
      </div>
    </section>
  );
}
