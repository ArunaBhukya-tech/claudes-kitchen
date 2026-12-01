import { stats, siteImages, menu } from '../data.js';
import { DELIVERY_FREE_ABOVE } from '../pricing.js';
import FoodImage from './FoodImage.jsx';

const pick = (id) => menu.find((m) => m.id === id);

export default function Hero() {
  const dosa = pick(12);
  const butterChicken = pick(8);

  return (
    <section className="hero" id="top">
      <div className="hero__mesh" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="pill">
            <span className="live-dot" /> Kitchen open now · Delivery in ~30 min
          </span>
          <h1>
            Ghar ka khana,
            <br />
            made with <span className="gradient-text">love.</span>
          </h1>
          <p className="lead">
            Claude Kitchen is my own kitchen, cooking authentic Indian food every day: biryanis,
            curries, dosas and fresh tandoori breads. Order online for delivery or pickup, or
            come in person and eat it hot.
          </p>
          <div className="hero__cta">
            <a href="#menu" className="btn btn--primary btn--lg">
              Order now <span className="btn__arrow">→</span>
            </a>
            <a href="#visit" className="btn btn--ghost btn--lg">
              Visit the kitchen
            </a>
          </div>

          <div className="stats">
            {stats.map((s) => (
              <div key={s.label} className="stat">
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bento">
          <FoodImage
            src={siteImages.hero}
            alt="A spread of Indian dishes from Claude Kitchen"
            emoji="🍛"
            className="bento__tile bento__tile--big"
            eager
          />
          <FoodImage
            src={dosa.image}
            alt={dosa.name}
            emoji={dosa.emoji}
            className="bento__tile"
            eager
          />
          <FoodImage
            src={butterChicken.image}
            alt={butterChicken.name}
            emoji={butterChicken.emoji}
            className="bento__tile"
            eager
          />

          <div className="chip-float chip-float--a glass">
            <span className="chip-float__icon">⭐</span>
            <div>
              <strong>4.9 rating</strong>
              <small>Loved by our regulars</small>
            </div>
          </div>
          <div className="chip-float chip-float--b glass">
            <span className="chip-float__icon">🛵</span>
            <div>
              <strong>Free delivery</strong>
              <small>On orders above ₹{DELIVERY_FREE_ABOVE}</small>
            </div>
          </div>
          <div className="chip-float chip-float--c glass">
            <span className="chip-float__icon">🔥</span>
            <div>
              <strong>Today's special</strong>
              <small>Hyderabadi Dum Biryani</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
