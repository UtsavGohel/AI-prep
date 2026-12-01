import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEY } from '../config';

// Ticked sessions, kept in this browser's localStorage.
export function useProgress() {
  const [done, setDone] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* storage blocked: progress lasts for this visit only */
    }
  }, [done]);

  const toggle = useCallback((key) => {
    setDone((d) => {
      const next = { ...d };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  }, []);

  return { done, toggle, setDone };
}

// Current time, refreshed every 30 seconds, so "now" badges stay right.
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
