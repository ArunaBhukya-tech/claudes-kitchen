import { useEffect, useMemo, useRef, useState } from 'react';
import { menu } from '../data.js';
import FoodImage from './FoodImage.jsx';

const POPULAR = ['Biryani', 'Butter Chicken', 'Dosa', 'Paneer', 'Naan', 'Chai'];
const RECENT_KEY = 'ck-recent-searches';

const loadRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch {
    return [];
  }
};
const saveRecent = (list) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
};

/* Rank: name starts with > name contains > category/tag > description.
   Every word typed must match somewhere. */
function search(q, vegOnly) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const pool = vegOnly ? menu.filter((m) => m.veg) : menu;
  if (!words.length) return [];
  return pool
    .map((m) => {
      const name = m.name.toLowerCase();
      const meta = `${m.category} ${m.tag} ${m.veg ? 'veg vegetarian' : 'non-veg nonveg chicken mutton'}`.toLowerCase();
      const desc = m.desc.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (name.startsWith(w)) score += 6;
        else if (name.includes(w)) score += 4;
        else if (meta.includes(w)) score += 2;
        else if (desc.includes(w)) score += 1;
        else return null; // a word didn't match anywhere
      }
      return { m, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.m);
}

function Highlight({ text, q }) {
  const words = q.trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!words.length) return text;
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'));
  return parts.map((p, i) =>
    words.some((w) => new RegExp(`^${w}$`, 'i').test(p)) ? <mark key={i}>{p}</mark> : p
  );
}

export default function SearchModal({ open, onClose, cart, onAdd, updateQty }) {
  const [q, setQ] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState(loadRecent);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const results = useMemo(() => search(q, vegOnly), [q, vegOnly]);
  const bestsellers = useMemo(
    () => menu.filter((m) => m.tag === 'Bestseller' || m.tag === 'Signature').filter((m) => !vegOnly || m.veg),
    [vegOnly]
  );
  const shown = q.trim() ? results : bestsellers;

  // focus input + lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => setActive(0), [q, vegOnly]);

  // keep the highlighted row in view
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const remember = (term) => {
    const t = term.trim();
    if (t.length < 2) return;
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 5);
    setRecent(next);
    saveRecent(next);
  };

  const add = (m) => {
    if (q.trim()) remember(q);
    onAdd(m);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      add(shown[active]);
    }
  };

  if (!open) return null;

  return (
    <div className="search-modal" role="dialog" aria-modal="true" aria-label="Search dishes" onClick={onClose}>
      <div className="search-modal__panel" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal__bar">
          <span className="search-modal__icon">🔍</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search dishes, e.g. biryani, paneer, spicy…"
            aria-label="Search dishes"
            autoComplete="off"
          />
          {q && (
            <button className="search-modal__clear" onClick={() => { setQ(''); inputRef.current?.focus(); }} aria-label="Clear search">
              ✕
            </button>
          )}
          <button className="search-modal__esc" onClick={onClose}>Esc</button>
        </div>

        <div className="search-modal__filters">
          <button
            className={`veg-toggle ${vegOnly ? 'is-on' : ''}`}
            onClick={() => setVegOnly((v) => !v)}
            aria-pressed={vegOnly}
          >
            <span className="diet diet--veg" /> Veg only
          </button>
          {!q &&
            (recent.length ? recent : POPULAR).map((t) => (
              <button key={t} className="suggest" onClick={() => setQ(t)}>
                {recent.length ? '🕘' : '🔥'} {t}
              </button>
            ))}
          {!q && recent.length > 0 && (
            <button className="suggest suggest--clear" onClick={() => { setRecent([]); saveRecent([]); }}>
              Clear history
            </button>
          )}
        </div>

        <div className="search-modal__results" ref={listRef}>
          <p className="search-modal__label">
            {q.trim()
              ? `${results.length} ${results.length === 1 ? 'dish' : 'dishes'} found`
              : 'Bestsellers'}
          </p>

          {q.trim() && results.length === 0 && (
            <div className="search-empty">
              <span>🤔</span>
              <p>No dishes match “{q}”.</p>
              <small className="muted">Try one of these:</small>
              <div className="search-empty__chips">
                {POPULAR.map((t) => (
                  <button key={t} className="suggest" onClick={() => setQ(t)}>{t}</button>
                ))}
              </div>
            </div>
          )}

          {shown.map((m, i) => {
            const qty = cart[m.id]?.qty || 0;
            return (
              <div
                key={m.id}
                data-index={i}
                className={`result ${i === active ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(i)}
              >
                <FoodImage src={m.image} alt={m.name} emoji={m.emoji} className="result__img" />
                <div className="result__info">
                  <strong>
                    <span className={`diet ${m.veg ? 'diet--veg' : 'diet--nonveg'}`} />
                    <Highlight text={m.name} q={q} />
                  </strong>
                  <small className="muted">
                    {m.category} · {m.tag}
                  </small>
                </div>
                <span className="result__price">₹{m.price}</span>
                {qty === 0 ? (
                  <button className="add-btn add-btn--sm" onClick={() => add(m)}>
                    ADD <span>+</span>
                  </button>
                ) : (
                  <div className="stepper stepper--sm">
                    <button onClick={() => updateQty(m.id, -1)} aria-label="Remove one">−</button>
                    <span>{qty}</span>
                    <button onClick={() => add(m)} aria-label="Add one">+</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="search-modal__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>Enter</kbd> add to cart</span>
          <span><kbd>Esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
