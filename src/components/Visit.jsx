const ways = [
  {
    icon: '🛵',
    title: 'Order for delivery',
    text: 'Add dishes to your cart and we’ll bring them hot to your door. Free delivery above ₹499.',
    cta: { href: '#menu', label: 'Start an order' },
  },
  {
    icon: '🥡',
    title: 'Order & pick up',
    text: 'Place your order, choose “Pick up” in the cart, and collect it fresh from the kitchen.',
    cta: { href: '#menu', label: 'Order for pickup' },
  },
  {
    icon: '🍽️',
    title: 'Come in person',
    text: 'Just walk in! Eat at the kitchen or order at the counter. No booking needed.',
    cta: { href: 'https://maps.google.com/?q=Hyderabad', label: 'Get directions', external: true },
  },
];

export default function Visit() {
  return (
    <section className="section section--alt" id="visit">
      <div className="container">
        <div className="section__head reveal">
          <span className="eyebrow">Order or Visit</span>
          <h2>Get your food the way you like</h2>
          <p className="muted">Order online for delivery or pickup, or just drop by the kitchen.</p>
        </div>

        <div className="ways">
          {ways.map((w) => (
            <div key={w.title} className="way glass reveal">
              <span className="way__icon">{w.icon}</span>
              <h3>{w.title}</h3>
              <p className="muted">{w.text}</p>
              <a
                href={w.cta.href}
                className="btn btn--ghost btn--sm"
                {...(w.cta.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                {w.cta.label} →
              </a>
            </div>
          ))}
        </div>

        <div className="visit-info glass reveal">
          <div>
            <span className="visit-info__label">📍 Address</span>
            <strong>12 Food Street, Hyderabad</strong>
          </div>
          <div>
            <span className="visit-info__label">🕒 Kitchen hours</span>
            <strong>Mon–Sun · 8:00 AM – 10:30 PM</strong>
          </div>
          <div>
            <span className="visit-info__label">📞 Call / WhatsApp to order</span>
            <a href="tel:+919876543210"><strong>+91 98765 43210</strong></a>
          </div>
        </div>
      </div>
    </section>
  );
}
