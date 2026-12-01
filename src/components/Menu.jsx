import { useMemo, useState } from 'react';
import { categories, menu } from '../data.js';
import { searchMenu, Highlight } from '../search.jsx';
import FoodImage from './FoodImage.jsx';

const categoryIcons = {
  All: '🍽️',
  Starters: '🥟',
  Biryani: '🍛',
  Curries: '🍲',
  'South Indian': '🥞',
  Breads: '🫓',
  Drinks: '☕',
};

const SUGGESTIONS = ['Biryani', 'Paneer', 'Dosa', 'Naan', 'Spicy', 'Chai'];

// Placeholder ratings until real reviews are stored in a database
const ratingFor = (id) => (4.3 + (id % 7) / 10).toFixed(1);

// The search box lives in the header (Navbar); this component shows the results.
export default function Menu({ onAdd, cart, updateQty, query, setQuery }) {
  const [active, setActive] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);

  const searching = query.trim().length > 0;

  const items = useMemo(() => {
    let list = vegOnly ? menu.filter((m) => m.veg) : menu;
    // While searching, look across the whole menu; otherwise use the selected category
    if (!searching && active !== 'All') list = list.filter((m) => m.category === active);
    return searchMenu(list, query);
  }, [active, query, vegOnly, searching]);

  const clear = () => setQuery('');
  const pickCategory = (c) => {
    setActive(c);
    setQuery('');
  };

  return (
    <section className="section" id="menu">
      <div className="container">
        <div className="section__head reveal">
          <span className="eyebrow">Our Menu</span>
          <h2>Something for every craving</h2>
          <p className="muted">Authentic Indian dishes, cooked fresh for every order.</p>
        </div>

        <div className="menu__toolbar">
          <button
            className={`veg-toggle ${vegOnly ? 'is-on' : ''}`}
            onClick={() => setVegOnly((v) => !v)}
            aria-pressed={vegOnly}
          >
            <span className="diet diet--veg" /> Veg only
          </button>

          <div className="chips" role="tablist" aria-label="Categories">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={!searching && active === c}
                className={`chip ${!searching && active === c ? 'chip--active' : ''}`}
                onClick={() => pickCategory(c)}
              >
                <span className="chip__icon">{categoryIcons[c]}</span>
                {c}
              </button>
            ))}
          </div>
        </div>

        {searching && items.length > 0 && (
          <p className="search-status">
            {items.length} {items.length === 1 ? 'dish' : 'dishes'} for “{query.trim()}”
            {vegOnly && ' · veg only'}
            <button className="link-btn link-btn--inline" onClick={clear}>
              Clear search
            </button>
          </p>
        )}

        {items.length === 0 ? (
          <div className="search-empty">
            <span>🤔</span>
            <p>
              {searching ? `No dishes match “${query.trim()}”` : 'No dishes here'}
              {vegOnly && ' in veg'}.
            </p>
            <small className="muted">Try one of these:</small>
            <div className="search-empty__chips">
              {SUGGESTIONS.map((t) => (
                <button key={t} className="suggest" onClick={() => setQuery(t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="menu__grid">
            {items.map((m) => {
              const qty = cart[m.id]?.qty || 0;
              return (
                <article key={m.id} className="card">
                  <div className="card__media">
                    <FoodImage src={m.image} alt={m.name} emoji={m.emoji} />
                    <span className="card__tag">{m.tag}</span>
                    <span className="card__rating">★ {ratingFor(m.id)}</span>
                  </div>
                  <div className="card__body">
                    <h3 className="card__name">
                      <span
                        className={`diet ${m.veg ? 'diet--veg' : 'diet--nonveg'}`}
                        title={m.veg ? 'Vegetarian' : 'Non-vegetarian'}
                        aria-label={m.veg ? 'Vegetarian' : 'Non-vegetarian'}
                      />
                      <span>
                        <Highlight text={m.name} q={query} />
                      </span>
                    </h3>
                    <p className="card__desc muted">{m.desc}</p>
                    <div className="card__foot">
                      <span className="price">₹{m.price}</span>
                      {qty === 0 ? (
                        <button className="add-btn" onClick={() => onAdd(m)}>
                          ADD <span>+</span>
                        </button>
                      ) : (
                        <div className="stepper" aria-label={`${m.name} quantity`}>
                          <button onClick={() => updateQty(m.id, -1)} aria-label="Remove one">−</button>
                          <span>{qty}</span>
                          <button onClick={() => onAdd(m)} aria-label="Add one">+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
