export default function CartBar({ count, subtotal, onOpen, hidden }) {
  const visible = count > 0 && !hidden;
  return (
    <button
      className={`cartbar ${visible ? 'is-visible' : ''}`}
      onClick={onOpen}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <span className="cartbar__count">{count}</span>
      <span className="cartbar__text">
        {count === 1 ? 'item' : 'items'} · <strong>₹{subtotal}</strong>
      </span>
      <span className="cartbar__cta">View cart →</span>
    </button>
  );
}
