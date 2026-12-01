import { useMemo, useState } from 'react';
import Md from './Md';
import { GLOSSARY, TERM_COUNT } from '../data/glossary';

const norm = (s) => s.toLowerCase();
const matches = (term, q) =>
  !q || [term.t, term.aka, term.d, term.ex].some((f) => f && norm(f).includes(q));

// The Glossary page: every AI term worth knowing, grouped by topic, searchable.
export default function Glossary() {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [coreOnly, setCoreOnly] = useState(false);

  const q = norm(query.trim());
  const groups = useMemo(
    () =>
      GLOSSARY.filter((g) => cat === 'all' || g.id === cat)
        .map((g) => ({ ...g, shown: g.terms.filter((t) => (!coreOnly || t.core) && matches(t, q)) }))
        .filter((g) => g.shown.length),
    [cat, coreOnly, q],
  );
  const shownCount = groups.reduce((n, g) => n + g.shown.length, 0);

  return (
    <>
      <section className="panel gl-head">
        <div>
          <h1 className="gl-title">AI Glossary</h1>
          <p className="muted">{TERM_COUNT} terms an AI engineer is expected to know. ★ marks the core ones to explain without hesitating.</p>
        </div>
        <div className="gl-controls">
          <input
            className="gl-search"
            type="search"
            placeholder="Search terms, e.g. embedding, LoRA, temperature…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search glossary"
          />
          <button className={`gl-chip ${coreOnly ? 'on' : ''}`} onClick={() => setCoreOnly(!coreOnly)} aria-pressed={coreOnly}>
            ★ Core only
          </button>
        </div>
        <div className="gl-cats" role="tablist" aria-label="Topics">
          <button className={`gl-chip ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>All</button>
          {GLOSSARY.map((g) => (
            <button key={g.id} className={`gl-chip ${cat === g.id ? 'on' : ''}`} onClick={() => setCat(g.id)}>
              {g.title} <span className="gl-count">{g.terms.length}</span>
            </button>
          ))}
        </div>
      </section>

      {groups.length === 0 && <p className="muted gl-empty">No terms match “{query}”.</p>}

      {groups.map((g) => (
        <section key={g.id} className="gl-group">
          <div className="gl-group-head">
            <h2>{g.title}</h2>
            <span className="muted">{g.blurb}</span>
          </div>
          <div className="gl-grid">
            {g.shown.map((t) => (
              <article key={t.t} className={`gl-card ${t.core ? 'core' : ''}`}>
                <h3>
                  {t.core && <span className="gl-star" title="Core term">★</span>}
                  {t.t}
                </h3>
                {t.aka && <div className="gl-aka">aka {t.aka}</div>}
                <p className="gl-def"><Md text={t.d} /></p>
                {t.ex && <p className="gl-ex"><Md text={t.ex} /></p>}
              </article>
            ))}
          </div>
        </section>
      ))}

      {groups.length > 0 && (q || coreOnly || cat !== 'all') && (
        <p className="muted gl-empty">Showing {shownCount} of {TERM_COUNT} terms</p>
      )}
    </>
  );
}
