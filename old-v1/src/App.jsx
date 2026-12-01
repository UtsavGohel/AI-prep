import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import Calendar, { monthIndexOf } from './components/Calendar';
import DayDetail from './components/DayDetail';
import Timelines from './components/Timelines';
import { useNow, useProgress } from './lib/hooks';
import { BY_DATE, DAYS, FIRST, LAST, stats, toIso } from './lib/plan';

const clamp = (iso) => (iso < FIRST ? FIRST : iso > LAST ? LAST : iso);

export default function App() {
  const now = useNow();
  const today = toIso(now);
  const { done, toggle } = useProgress();

  // Open the day from the URL (#2026-11-08) if there is one, otherwise today.
  const initial = () => {
    const h = window.location.hash.slice(1);
    return BY_DATE[h] !== undefined ? h : clamp(today);
  };
  const [selected, setSelected] = useState(initial);
  const [month, setMonth] = useState(() => monthIndexOf(initial()));

  const select = (iso) => {
    setSelected(iso);
    setMonth(monthIndexOf(iso));
    history.replaceState(null, '', iso === clamp(today) ? window.location.pathname : `#${iso}`);
  };
  const step = (n) => {
    const i = BY_DATE[selected] + n;
    if (i >= 0 && i < DAYS.length) select(DAYS[i].date);
  };

  // Keyboard: ← → move a day, T jumps to today.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key.toLowerCase() === 't') select(clamp(today));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const st = useMemo(() => stats(done, today), [done, today]);

  return (
    <div className="app">
      <Header today={today} st={st} />
      <main className="main">
        <DayDetail
          iso={selected}
          today={today}
          now={now}
          done={done}
          toggle={toggle}
          onStep={step}
          onToday={() => select(clamp(today))}
        />
        <Calendar month={month} setMonth={setMonth} selected={selected} onSelect={select} today={today} done={done} />
      </main>
      <Timelines
        today={today}
        done={done}
        onJump={(iso) => {
          select(iso);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <footer className="footer">
        ← → to move between days · T for today · progress is saved in this browser
      </footer>
    </div>
  );
}
