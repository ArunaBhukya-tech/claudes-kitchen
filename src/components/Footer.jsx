export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <a href="#top" className="logo">
            <span className="logo__mark">✦</span>
            Claude <em>Kitchen</em>
          </a>
          <p className="muted">Homemade Indian food, cooked fresh every day.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="#menu">Menu</a>
          <a href="#about">Our Story</a>
          <a href="#reviews">Reviews</a>
          <a href="#visit">Order & Visit</a>
        </div>
        <div>
          <h4>Visit</h4>
          <p className="muted">12 Food Street, Hyderabad</p>
          <p className="muted">Open daily · 8 AM – 10:30 PM</p>
          <p className="muted">📞 +91 98765 43210</p>
        </div>
        <div>
          <h4>Newsletter</h4>
          <p className="muted">Get offers & new dishes first.</p>
          <form className="newsletter" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="you@email.com" aria-label="Email" />
            <button className="btn btn--primary btn--sm">Join</button>
          </form>
        </div>
      </div>
      <div className="container footer__bottom">
        <small className="muted">© {new Date().getFullYear()} Claude Kitchen. All rights reserved.</small>
      </div>
    </footer>
  );
}
