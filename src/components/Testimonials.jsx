import { testimonials } from '../data.js';

export default function Testimonials() {
  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="section__head reveal">
          <span className="eyebrow">Reviews</span>
          <h2>Loved by food lovers</h2>
        </div>
        <div className="reviews">
          {testimonials.map((t) => (
            <figure key={t.name} className="review glass reveal">
              <div className="stars">{'★'.repeat(t.rating)}</div>
              <blockquote>“{t.text}”</blockquote>
              <figcaption>
                <span className="avatar">{t.name[0]}</span>
                <div>
                  <strong>{t.name}</strong>
                  <small className="muted">{t.role}</small>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
