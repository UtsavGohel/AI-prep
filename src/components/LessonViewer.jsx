import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import { splitSlides, parseFlashcards } from '../../scripts/lesson-rules.mjs';

marked.setOptions({ gfm: true, breaks: false });

function Flashcards({ slide }) {
  const cards = parseFlashcards(slide);
  const [flipped, setFlipped] = useState({});
  const allOpen = cards.length > 0 && cards.every((_, n) => flipped[n]);
  return (
    <article className="slide">
      <h1>Flashcards</h1>
      <p className="muted">Answer each one out loud, then tap the card to check. Copy them into your deck.</p>
      <div className="cards">
        {cards.map((c, n) => (
          <button key={n} className={`card ${flipped[n] ? 'flipped' : ''}`} onClick={() => setFlipped({ ...flipped, [n]: !flipped[n] })} aria-pressed={!!flipped[n]}>
            <span className="card-label">{flipped[n] ? 'Answer' : `Card ${n + 1}`}</span>
            <span className="card-text" dangerouslySetInnerHTML={{ __html: marked.parseInline(flipped[n] ? c.a : c.q) }} />
            {!flipped[n] && <span className="card-hint">Tap to reveal</span>}
          </button>
        ))}
      </div>
      <button className="nav-btn" onClick={() => setFlipped(allOpen ? {} : Object.fromEntries(cards.map((_, n) => [n, true])))}>
        {allOpen ? 'Hide all answers' : 'Show all answers'}
      </button>
    </article>
  );
}

export default function LessonViewer({ title, slot, load, onClose }) {
  const [src, setSrc] = useState(null);
  const [error, setError] = useState(null);
  const [i, setI] = useState(0);
  const stageRef = useRef(null);

  useEffect(() => {
    let alive = true;
    load().then((s) => alive && setSrc(s)).catch((e) => alive && setError(String(e)));
    return () => { alive = false; };
  }, [load]);

  const slides = useMemo(() => (src ? splitSlides(src) : []), [src]);
  const html = useMemo(() => (slides[i] ? marked.parse(slides[i]) : ''), [slides, i]);
  const last = slides.length - 1;

  useEffect(() => {
    const onKey = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); setI((x) => Math.max(0, Math.min(x + 1, last))); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
    };
    // Capture so the page's own ← → day navigation doesn't fire underneath.
    window.addEventListener('keydown', onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey, true); document.body.style.overflow = prevOverflow; };
  }, [last, onClose]);

  useEffect(() => { stageRef.current?.scrollTo(0, 0); }, [i]);

  return (
    <div className={`lesson ${slot}`} role="dialog" aria-modal="true" aria-label={`Lesson: ${title}`}>
      <div className="lesson-top">
        <div className="lesson-title">
          <span className="lesson-kicker">Lesson</span>
          <span>{title}</span>
        </div>
        <div className="lesson-count">{slides.length ? `${i + 1} / ${slides.length}` : ''}</div>
        <button className="icon-btn" onClick={onClose} aria-label="Close lesson">✕</button>
      </div>
      <div className="lesson-progress"><i style={{ width: slides.length ? `${((i + 1) / slides.length) * 100}%` : 0 }} /></div>

      <div className="lesson-stage" ref={stageRef}>
        {error && <div className="slide"><p>Could not load this lesson: {error}</p></div>}
        {!src && !error && <div className="slide"><p className="muted">Loading…</p></div>}
        {src && slides[i] && /^# Flashcards\s*$/m.test(slides[i]) ? (
          <Flashcards key={i} slide={slides[i]} />
        ) : (
          src && <article key={i} className="slide" dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>

      <div className="lesson-nav">
        <button className="nav-btn" onClick={() => setI(Math.max(i - 1, 0))} disabled={i === 0}>← Back</button>
        <div className="dots" aria-hidden="true">
          {slides.map((_, n) => (
            <button key={n} className={`dot ${n === i ? 'on' : ''} ${n < i ? 'seen' : ''}`} onClick={() => setI(n)} tabIndex={-1} />
          ))}
        </div>
        {i < last ? (
          <button className="nav-btn primary" onClick={() => setI(i + 1)}>Next →</button>
        ) : (
          <button className="nav-btn primary" onClick={onClose}>Finish</button>
        )}
      </div>
    </div>
  );
}
