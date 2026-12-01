import { siteImages } from '../data.js';
import FoodImage from './FoodImage.jsx';

const features = [
  { icon: '🌶️', title: 'Fresh-ground masalas', text: 'Spices roasted and ground in the kitchen, never from a packet.' },
  { icon: '🔥', title: 'Cooked to order', text: 'Every dish is made fresh when you order, just like at home.' },
  { icon: '🥘', title: 'Authentic recipes', text: 'Family recipes from Hyderabad, Punjab and South India.' },
  { icon: '❤️', title: 'Made with heart', text: 'A small home kitchen that genuinely loves feeding people.' },
];

export default function About() {
  return (
    <section className="section section--alt" id="about">
      <div className="container about">
        <div className="about__visual reveal">
          <FoodImage
            src={siteImages.about1}
            alt="Cooking fresh in the Claude Kitchen"
            emoji="👩‍🍳"
            className="about__tile about__tile--big"
          />
          <FoodImage src={siteImages.about2} alt="Fresh Indian spices" emoji="🌶️" className="about__tile" />
          <FoodImage src={siteImages.about3} alt="Fresh tandoori naan" emoji="🫓" className="about__tile" />
          <div className="about__badge glass">
            <strong>100% homemade</strong>
            <small>Pure Indian flavours</small>
          </div>
        </div>

        <div className="about__copy reveal">
          <span className="eyebrow">Our Story</span>
          <h2>My kitchen, your home-cooked meal</h2>
          <p className="muted">
            Claude Kitchen started with a simple idea: share the Indian food I grew up eating.
            Biryani on dum, butter chicken simmered slowly, crispy dosas and soft naans. Everything
            is cooked fresh in my own kitchen. Order it to your door, pick it up, or come over and
            eat it hot.
          </p>
          <div className="features">
            {features.map((f) => (
              <div key={f.title} className="feature">
                <span className="feature__icon">{f.icon}</span>
                <div>
                  <h4>{f.title}</h4>
                  <p className="muted">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
