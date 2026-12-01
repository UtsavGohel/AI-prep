import { useEffect, useMemo, useState } from 'react';
import Header, { Stats } from './components/Header';
import Calendar, { monthIndexOf } from './components/Calendar';
import DayDetail from './components/DayDetail';
import Timelines from './components/Timelines';
import Glossary from './components/Glossary';
import { useNow, useProgress } from './lib/hooks';
import { BY_DATE, DAYS, FIRST, LAST, stats, toIso } from './lib/plan';

const clamp = (iso) => (iso < FIRST ? FIRST : iso > LAST ? LAST : iso);
const PAGES = ['today', 'calendar', 'progress', 'glossary'];

// The URL hash picks the page: "" or "#2026-12-16" = Today (on that day), "#calendar", "#progress", "#glossary".
function readHash(fallbackDay) {
  const h = window.location.hash.slice(1);
  if (BY_DATE[h] !== undefined) return { page: 'today', day: h };
  if (PAGES.includes(h)) return { page: h, day: fallbackDay };
  return { page: 'today', day: fallbackDay };
}

export default function App() {
  const now = useNow();
  const today = toIso(now);
  const { done, toggle } = useProgress();

  const start = readHash(clamp(today));
  const [page, setPage] = useState(start.page);
  const [selected, setSelected] = useState(start.day);
  const [month, setMonth] = useState(() => monthIndexOf(start.day));

  const writeHash = (p, iso) => {
    const hash = p === 'today' ? (iso === clamp(today) ? '' : `#${iso}`) : `#${p}`;
    history.replaceState(null, '', hash || window.location.pathname);
  };
  const go = (p) => {
    setPage(p);
    writeHash(p, selected);
    window.scrollTo({ top: 0 });
  };
  // Pick a day and show it on the Today page.
  const openDay = (iso) => {
    setSelected(iso);
    setMonth(monthIndexOf(iso));
    setPage('today');
    writeHash('today', iso);
    window.scrollTo({ top: 0 });
  };
  const step = (n) => {
    const i = BY_DATE[selected] + n;
    if (i >= 0 && i < DAYS.length) openDay(DAYS[i].date);
  };

  // A hash typed or linked into the URL switches page or day.
  useEffect(() => {
    const onHash = () => {
      const r = readHash(selected);
      setPage(r.page);
      setSelected(r.day);
      setMonth(monthIndexOf(r.day));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  });

  // Keyboard: ← → move a day (Today page), T jumps to today.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea')) return;
      if (page === 'today' && e.key === 'ArrowLeft') step(-1);
      else if (page === 'today' && e.key === 'ArrowRight') step(1);
      else if (e.key.toLowerCase() === 't') openDay(clamp(today));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const st = useMemo(() => stats(done, today), [done, today]);

  return (
    <div className="app">
      <Header today={today} page={page} onPage={go} st={st} done={done} />

      {page === 'today' && (
        <main className="page page-today">
          <DayDetail
            iso={selected}
            today={today}
            now={now}
            done={done}
            toggle={toggle}
            onStep={step}
            onToday={() => openDay(clamp(today))}
          />
        </main>
      )}

      {page === 'calendar' && (
        <main className="page page-calendar">
          <Calendar month={month} setMonth={setMonth} selected={selected} onSelect={openDay} today={today} done={done} />
        </main>
      )}

      {page === 'progress' && (
        <main className="page page-progress">
          <Stats today={today} st={st} done={done} />
          <Timelines today={today} done={done} onJump={openDay} />
        </main>
      )}

      {page === 'glossary' && (
        <main className="page page-glossary">
          <Glossary />
        </main>
      )}

      <footer className="footer">
        {page === 'today' ? '← → to move between days · ' : ''}T for today · progress is saved in this browser
      </footer>
    </div>
  );
}
