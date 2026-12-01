/*
 * Claude Kitchen: local payment server (Razorpay)
 *
 *   GET  /api/health           → is the server up, and is Razorpay in test/live mode?
 *   POST /api/orders           → creates an order (prices are calculated HERE, never trusted from the browser)
 *   POST /api/payments/verify  → checks Razorpay's signature before marking the order paid
 *
 * Orders are kept in memory for now (they reset when the server restarts).
 * Later, swap the `orders` Map for a real database (e.g. Supabase).
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import Razorpay from 'razorpay';
import { menu } from '../src/data.js';
import { computeTotals } from '../src/pricing.js';

const { RAZORPAY_KEY_ID = '', RAZORPAY_KEY_SECRET = '', PORT = 5000 } = process.env;

const configured =
  RAZORPAY_KEY_ID.startsWith('rzp_') && RAZORPAY_KEY_SECRET && !RAZORPAY_KEY_SECRET.startsWith('your_');
const mode = !configured ? 'unconfigured' : RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'live' : 'test';
const razorpay = configured
  ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
  : null;

const menuById = new Map(menu.map((m) => [m.id, m]));
const orders = new Map(); // orderId → order record

const app = express();
app.use(express.json({ limit: '20kb' }));

/* ---------- helpers ---------- */
class BadRequest extends Error {}

const cleanText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function parseOrder(body = {}) {
  const { items, orderType, method, customer = {} } = body;

  if (!['delivery', 'pickup'].includes(orderType)) throw new BadRequest('Invalid order type');
  if (!['online', 'cash'].includes(method)) throw new BadRequest('Invalid payment method');
  if (!Array.isArray(items) || items.length === 0 || items.length > 50)
    throw new BadRequest('Your cart is empty');

  // Rebuild the cart from OUR menu so the browser can't change prices
  const cart = {};
  for (const { id, qty } of items) {
    const item = menuById.get(Number(id));
    const q = Number(qty);
    if (!item) throw new BadRequest('A dish in your cart is no longer available');
    if (!Number.isInteger(q) || q < 1 || q > 50) throw new BadRequest('Invalid quantity');
    cart[item.id] = { item, qty: (cart[item.id]?.qty || 0) + q };
  }

  const name = cleanText(customer.name, 80);
  const phone = cleanText(customer.phone, 20).replace(/[^\d+]/g, '');
  const address = cleanText(customer.address, 300);
  const notes = cleanText(customer.notes, 200);
  if (!name) throw new BadRequest('Name is required');
  if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) throw new BadRequest('Valid mobile number is required');
  if (orderType === 'delivery' && address.length < 10)
    throw new BadRequest('Delivery address is required');

  return { cart, orderType, method, customer: { name, phone, address, notes } };
}

function describePayment(p) {
  switch (p.method) {
    case 'upi':
      return `UPI${p.vpa ? ` · ${p.vpa}` : ''}`;
    case 'card':
      return `${p.card?.network || 'Card'}${p.card?.last4 ? ` •••• ${p.card.last4}` : ''}`;
    case 'netbanking':
      return `Net Banking${p.bank ? ` · ${p.bank}` : ''}`;
    case 'wallet':
      return `Wallet${p.wallet ? ` · ${p.wallet}` : ''}`;
    case 'paylater':
      return `Pay Later${p.provider ? ` · ${p.provider}` : ''}`;
    default:
      return p.method || 'Online';
  }
}

const newOrderId = () =>
  `CK${Date.now().toString(36).toUpperCase()}${crypto.randomInt(10, 99)}`;

/* ---------- routes ---------- */
// Friendly page if someone opens the server address in a browser
app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html><meta charset="utf-8">
    <title>Claude Kitchen payment server</title>
    <body style="font-family:system-ui;max-width:560px;margin:60px auto;padding:0 16px;line-height:1.6">
      <h2>🍛 Claude Kitchen payment server is running</h2>
      <p>This server only handles payments for the website. It has no pages of its own.</p>
      <p>👉 Open the website: <a href="http://localhost:5173">http://localhost:5173</a></p>
      <p>Razorpay mode: <strong>${mode}</strong>${
        mode === 'unconfigured' ? ' (add your test keys to <code>.env</code> and restart)' : ''
      }</p>
      <p>Health check: <a href="/api/health">/api/health</a></p>
    </body>`);
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode });
});

app.post('/api/orders', async (req, res) => {
  try {
    const { cart, orderType, method, customer } = parseOrder(req.body);
    const totals = computeTotals(cart, orderType);
    const id = newOrderId();
    const record = {
      id,
      orderType,
      customer,
      items: Object.values(cart).map(({ item, qty }) => ({ id: item.id, name: item.name, price: item.price, qty })),
      totals,
      status: 'created',
      createdAt: new Date().toISOString(),
    };

    if (method === 'cash') {
      record.status = 'confirmed';
      record.paymentMethod = orderType === 'pickup' ? 'Pay at Counter' : 'Cash on Delivery';
      orders.set(id, record);
      console.log(`🧾 Cash order ${id} · ₹${totals.total} · ${customer.name}`);
      return res.json({ orderId: id, total: totals.total, cash: true, method: record.paymentMethod });
    }

    if (!razorpay) {
      return res.status(503).json({
        error: 'Online payments are not set up yet. Add your Razorpay test keys to .env and restart the server.',
      });
    }

    const rzpOrder = await razorpay.orders.create({
      amount: totals.total * 100, // Razorpay uses paise
      currency: 'INR',
      receipt: id,
      notes: { orderId: id, orderType },
    });

    record.razorpayOrderId = rzpOrder.id;
    orders.set(id, record);
    console.log(`🧾 Order ${id} · ₹${totals.total} · Razorpay ${rzpOrder.id}`);

    res.json({
      orderId: id,
      total: totals.total,
      keyId: RAZORPAY_KEY_ID, // the key ID is public; the secret never leaves this server
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      mode,
    });
  } catch (err) {
    if (err instanceof BadRequest) return res.status(400).json({ error: err.message });
    const rzpMsg = err?.error?.description;
    console.error('Order creation failed:', rzpMsg || err);
    res.status(502).json({
      error: rzpMsg
        ? `Razorpay: ${rzpMsg}`
        : 'Could not start the payment. Please try again.',
    });
  }
});

app.post('/api/payments/verify', async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const record = orders.get(orderId);

  if (!razorpay || !record || record.razorpayOrderId !== razorpay_order_id) {
    return res.status(400).json({ verified: false, error: 'Unknown order' });
  }

  // Razorpay signs "order_id|payment_id" with your key secret. If it matches, the payment is genuine.
  const expected = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  const valid =
    typeof razorpay_signature === 'string' &&
    razorpay_signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature));

  if (!valid) {
    console.warn(`⚠️  Signature mismatch for order ${orderId}`);
    return res.status(400).json({ verified: false, error: 'Payment could not be verified' });
  }

  let method = 'Online';
  try {
    method = describePayment(await razorpay.payments.fetch(razorpay_payment_id));
  } catch {
    /* method name is nice-to-have; the signature already proved the payment */
  }

  Object.assign(record, {
    status: 'paid',
    paymentId: razorpay_payment_id,
    paymentMethod: method,
    paidAt: new Date().toISOString(),
  });
  console.log(`✅ Paid ${orderId} · ₹${record.totals.total} · ${method}`);

  res.json({ verified: true, orderId, total: record.totals.total, method });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`\n🍛 Claude Kitchen payment server → http://localhost:${PORT}  (API only)`);
  console.log('   Open the website at http://localhost:5173');
  if (mode === 'test') console.log('   Razorpay: TEST mode (no real money)');
  if (mode === 'live') console.log('   Razorpay: ⚠️  LIVE mode (real money!)');
  if (mode === 'unconfigured')
    console.log('   Razorpay: not set up. Copy .env.example to .env and add your test keys.');
});
