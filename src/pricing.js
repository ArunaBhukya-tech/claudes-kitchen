export const DELIVERY_FREE_ABOVE = 499;
export const DELIVERY_FEE = 49;
export const GST_RATE = 0.05;

export function computeTotals(cart, orderType) {
  const lines = Object.values(cart);
  const subtotal = lines.reduce((s, l) => s + l.item.price * l.qty, 0);
  const delivery =
    orderType === 'pickup' || subtotal === 0 || subtotal >= DELIVERY_FREE_ABOVE ? 0 : DELIVERY_FEE;
  const tax = Math.round(subtotal * GST_RATE);
  return { lines, subtotal, delivery, tax, total: subtotal + delivery + tax };
}
