import { useEffect } from 'react';
import FoodImage from './FoodImage.jsx';
import { computeTotals, DELIVERY_FREE_ABOVE } from '../pricing.js';

export default function CartDrawer({
  open,
  onClose,
  cart,
  updateQty,
  clearCart,
  orderType,
  setOrderType,
  onCheckout,
}) {
  const { lines, subtotal, delivery, tax, total } = computeTotals(cart, orderType);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className={`overlay ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="drawer__head">
          <h3>Your order</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <span>🛍️</span>
            <p>Your cart is empty.</p>
            <a href="#menu" className="btn btn--primary" onClick={onClose}>
              Browse menu
            </a>
          </div>
        ) : (
          <>
            <ul className="drawer__list">
              {lines.map(({ item, qty }) => (
                <li key={item.id} className="line">
                  <FoodImage src={item.image} alt={item.name} emoji={item.emoji} className="line__thumb" />
                  <div className="line__info">
                    <strong>{item.name}</strong>
                    <small className="muted">₹{item.price} each</small>
                  </div>
                  <div className="qty">
                    <button onClick={() => updateQty(item.id, -1)} aria-label="Decrease">−</button>
                    <span>{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} aria-label="Increase">+</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="drawer__summary">
              <div className="segmented" role="radiogroup" aria-label="Order type">
                <button
                  role="radio"
                  aria-checked={orderType === 'delivery'}
                  className={orderType === 'delivery' ? 'is-active' : ''}
                  onClick={() => setOrderType('delivery')}
                >
                  🛵 Delivery
                </button>
                <button
                  role="radio"
                  aria-checked={orderType === 'pickup'}
                  className={orderType === 'pickup' ? 'is-active' : ''}
                  onClick={() => setOrderType('pickup')}
                >
                  🥡 Pick up
                </button>
              </div>
              {orderType === 'delivery' && subtotal < DELIVERY_FREE_ABOVE && (
                <p className="hint">
                  Add ₹{DELIVERY_FREE_ABOVE - subtotal} more for free delivery 🛵
                </p>
              )}
              {orderType === 'pickup' && (
                <p className="hint">Collect from 12 Food Street, Hyderabad 📍</p>
              )}
              <div className="row"><span>Subtotal</span><span>₹{subtotal}</span></div>
              {orderType === 'delivery' && (
                <div className="row"><span>Delivery</span><span>{delivery ? `₹${delivery}` : 'Free'}</span></div>
              )}
              <div className="row"><span>GST (5%)</span><span>₹{tax}</span></div>
              <div className="row row--total"><span>Total</span><span>₹{total}</span></div>
              <button className="btn btn--primary btn--block" onClick={onCheckout}>
                Proceed to payment · ₹{total}
              </button>
              <button className="link-btn" onClick={clearCart}>Clear cart</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
