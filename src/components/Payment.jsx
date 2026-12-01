import { useEffect, useState } from 'react';
import FoodImage from './FoodImage.jsx';
import { computeTotals } from '../pricing.js';

/* ---------- Selectable options per method ----------
   `code` is Razorpay's identifier: the chosen option is shown first in Razorpay's
   window. `code: null` = "let me choose in Razorpay". */
const UPI_APPS = [
  { code: 'google_pay', name: 'Google Pay', short: 'G', color: '#4285F4' },
  { code: 'phonepe', name: 'PhonePe', short: 'Pe', color: '#5f259f' },
  { code: 'paytm', name: 'Paytm', short: 'P', color: '#00baf2' },
  { code: 'cred', name: 'CRED', short: 'C', color: '#111111' },
  { code: null, name: 'Other UPI / QR', short: '⌗', color: '#16a34a' },
];
const BANKS = [
  { code: 'SBIN', name: 'SBI', color: '#2d5fa8' },
  { code: 'HDFC', name: 'HDFC Bank', color: '#004c8f' },
  { code: 'ICIC', name: 'ICICI Bank', color: '#b02a30' },
  { code: 'UTIB', name: 'Axis Bank', color: '#97144d' },
  { code: 'KKBK', name: 'Kotak', color: '#ed1c24' },
  { code: null, name: 'Other banks', short: '+', color: '#64748b' },
];
const WALLETS = [
  { code: 'paytm', name: 'Paytm', color: '#00baf2' },
  { code: 'phonepe', name: 'PhonePe', color: '#5f259f' },
  { code: 'amazonpay', name: 'Amazon Pay', color: '#232f3e' },
  { code: 'mobikwik', name: 'MobiKwik', color: '#1f6fd1' },
  { code: 'freecharge', name: 'Freecharge', color: '#e8573f' },
  { code: null, name: 'Other wallets', short: '+', color: '#64748b' },
];
/* Shown for information only (you type the card / pick the provider in Razorpay) */
const CARDS = [
  { name: 'Visa', color: '#1a3fa0' },
  { name: 'Mastercard', color: '#e0532a' },
  { name: 'RuPay', color: '#10856b' },
  { name: 'Amex', color: '#2e8fc7' },
];
const PAY_LATER = [
  { name: 'Simpl', color: '#00d1c1' },
  { name: 'LazyPay', color: '#e2136e' },
  { name: 'ICICI PayLater', color: '#b02a30' },
];

const OPTIONS = { upi: UPI_APPS, netbanking: BANKS, wallet: WALLETS };
const METHOD_LABEL = {
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net Banking',
  wallet: 'Wallet',
  paylater: 'Pay Later',
};

/* Tell Razorpay to show the customer's choice first ("Pay using PhonePe"),
   with all other methods still available underneath. */
function checkoutConfig(method, code, label) {
  let instrument = { method };
  if (code && method === 'upi') instrument = { method: 'upi', flows: ['intent', 'qr', 'collect'], apps: [code] };
  if (code && method === 'netbanking') instrument = { method: 'netbanking', banks: [code] };
  if (code && method === 'wallet') instrument = { method: 'wallet', wallets: [code] };
  return {
    display: {
      blocks: { chosen: { name: `Pay using ${label}`, instruments: [instrument] } },
      sequence: ['block.chosen'],
      preferences: { show_default_blocks: true },
    },
  };
}

const onlyDigits = (s) => s.replace(/\D/g, '');

/* Load Razorpay's checkout script once */
let rzpScript;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  rzpScript ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = resolve;
    s.onerror = () => {
      rzpScript = null;
      reject(new Error('Could not load Razorpay. Check your internet connection.'));
    };
    document.body.appendChild(s);
  });
  return rzpScript;
}

async function postJSON(url, body) {
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Payment server is not reachable. Is "npm run dev" running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Something went wrong (${res.status})`);
  return data;
}

/* Display-only logos (cards, pay later) */
function Logos({ items }) {
  return (
    <div className="opt-grid">
      {items.map((o) => (
        <div key={o.name} className="opt opt--static">
          <span className="opt__logo" style={{ background: o.color }}>
            {o.short || o.name[0]}
          </span>
          <span className="opt__name">{o.name}</span>
        </div>
      ))}
    </div>
  );
}

/* Selectable options (UPI apps, banks, wallets) */
function OptionPicker({ items, value, onChange, label }) {
  return (
    <div className="opt-grid" role="radiogroup" aria-label={label}>
      {items.map((o) => {
        const selected = value === o.code;
        return (
          <button
            type="button"
            key={o.name}
            role="radio"
            aria-checked={selected}
            className={`opt ${selected ? 'is-active' : ''}`}
            onClick={() => onChange(o.code)}
          >
            {selected && <span className="opt__tick" aria-hidden="true">✓</span>}
            <span className="opt__logo" style={{ background: o.color }}>
              {o.short || o.name[0]}
            </span>
            <span className="opt__name">{o.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Page ---------- */
export default function Payment({ cart, orderType, onBack, onPaid }) {
  const { lines, subtotal, delivery, tax, total } = computeTotals(cart, orderType);
  const cashLabel = orderType === 'pickup' ? 'Pay at Counter' : 'Cash on Delivery';

  const methods = [
    { id: 'upi', icon: '📱', label: 'UPI', sub: 'Google Pay, PhonePe, Paytm, BHIM & more', badge: 'Fastest' },
    { id: 'card', icon: '💳', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay, Amex' },
    { id: 'netbanking', icon: '🏦', label: 'Net Banking', sub: 'All major Indian banks' },
    { id: 'wallet', icon: '👛', label: 'Wallets', sub: 'Paytm, PhonePe, Amazon Pay, MobiKwik' },
    { id: 'paylater', icon: '🕒', label: 'Pay Later', sub: 'Simpl, LazyPay, ICICI PayLater' },
    { id: 'cash', icon: '💵', label: cashLabel, sub: 'Pay with cash or UPI when you get your food' },
  ];

  const [method, setMethod] = useState('upi');
  // chosen option per method, e.g. { upi: 'phonepe', netbanking: 'HDFC' }
  const [choice, setChoice] = useState({ upi: 'google_pay', netbanking: null, wallet: null });
  const pickChoice = (m) => (code) => setChoice((c) => ({ ...c, [m]: code }));

  const chosenOption = OPTIONS[method]?.find((o) => o.code === choice[method] && o.code);
  const payWith = chosenOption ? chosenOption.name : METHOD_LABEL[method];
  const [details, setDetails] = useState({ name: '', phone: '', address: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState('idle'); // idle | creating | checkout | verifying
  const [payError, setPayError] = useState('');
  const [server, setServer] = useState('checking'); // checking | test | live | unconfigured | down

  // Is the local payment server running, and is Razorpay in test mode?
  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setServer(d.mode))
      .catch(() => setServer('down'));
  }, []);

  const setDetail = (k) => (e) => setDetails((d) => ({ ...d, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!details.name.trim()) e.name = 'Please enter your name';
    const phone = onlyDigits(details.phone).replace(/^91(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (orderType === 'delivery' && details.address.trim().length < 10)
      e.address = 'Please enter your full delivery address';
    return e;
  };

  const finish = (data, cash) =>
    onPaid({
      orderId: data.orderId,
      total: data.total,
      method: data.method,
      cash,
      orderType,
      name: details.name.trim().split(' ')[0],
    });

  const pay = async () => {
    const e = validate();
    setErrors(e);
    setPayError('');
    if (Object.keys(e).length) {
      document.querySelector('.pay__main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const phone = onlyDigits(details.phone).slice(-10);
    setStage('creating');

    try {
      // 1. Create the order on OUR server (it calculates the price)
      const order = await postJSON('/api/orders', {
        items: lines.map((l) => ({ id: l.item.id, qty: l.qty })),
        orderType,
        method: method === 'cash' ? 'cash' : 'online',
        customer: { ...details, phone },
      });

      if (order.cash) {
        finish(order, true);
        return;
      }

      // 2. Open Razorpay's secure checkout window
      await loadRazorpay();
      setStage('checkout');

      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.razorpayOrderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Claude Kitchen',
        description: `Order #${order.orderId}`,
        prefill: {
          name: details.name.trim(),
          contact: `+91${phone}`,
        },
        config: checkoutConfig(method, choice[method] ?? null, payWith),
        notes: { orderId: order.orderId },
        theme: { color: '#ff7a45' },

        // 3. Payment done → ask OUR server to verify Razorpay's signature
        handler: async (resp) => {
          setStage('verifying');
          try {
            const result = await postJSON('/api/payments/verify', { orderId: order.orderId, ...resp });
            finish(result, false);
          } catch (err) {
            setPayError(`${err.message}. If money was deducted, it will be refunded automatically.`);
            setStage('idle');
          }
        },
        modal: {
          ondismiss: () => {
            setStage('idle');
            setPayError((prev) => prev || 'Payment was cancelled. You can try again.');
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setPayError(resp.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (err) {
      setPayError(err.message);
      setStage('idle');
    }
  };

  if (lines.length === 0) {
    return (
      <div className="pay pay--empty container">
        <p>Your cart is empty.</p>
        <button className="btn btn--primary" onClick={onBack}>Back to menu</button>
      </div>
    );
  }

  const busy = stage === 'creating' || stage === 'verifying';
  const onlineBlocked = method !== 'cash' && (server === 'unconfigured' || server === 'down');

  return (
    <div className="pay">
      <header className="pay__header">
        <div className="container pay__header-inner">
          <button className="btn btn--ghost btn--sm" onClick={onBack} disabled={stage !== 'idle'}>
            ← Back
          </button>
          <span className="logo">
            <span className="logo__mark">✦</span>
            Claude <em>Kitchen</em>
          </span>
          <span className="secure">🔒 Secured by Razorpay</span>
        </div>
      </header>

      <div className="container">
        {server === 'test' && (
          <div className="pay-banner pay-banner--test">
            <strong>🧪 Test mode:</strong> no real money is charged. In the Razorpay window, use UPI ID{' '}
            <code>success@razorpay</code> (or <code>failure@razorpay</code>), or a test card from Razorpay's docs.
          </div>
        )}
        {server === 'unconfigured' && (
          <div className="pay-banner pay-banner--warn">
            <strong>⚠️ Razorpay keys missing.</strong> Copy <code>.env.example</code> to <code>.env</code>, add
            your test keys, and restart <code>npm run dev</code>. Cash orders still work.
          </div>
        )}
        {server === 'down' && (
          <div className="pay-banner pay-banner--warn">
            <strong>⚠️ Payment server not running.</strong> Stop the site and start it with{' '}
            <code>npm run dev</code> (it starts both the website and the payment server).
          </div>
        )}

        <div className="pay__grid">
          <div className="pay__main">
            {/* Step 1: Details */}
            <section className="pay-card">
              <h3><span className="step">1</span> Your details</h3>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="p-name">Full name</label>
                  <input id="p-name" value={details.name} onChange={setDetail('name')} placeholder="Your name" autoComplete="name" />
                  {errors.name && <small className="error">{errors.name}</small>}
                </div>
                <div className="field">
                  <label htmlFor="p-phone">Mobile number</label>
                  <input id="p-phone" value={details.phone} onChange={setDetail('phone')} placeholder="98765 43210" inputMode="tel" autoComplete="tel" />
                  {errors.phone && <small className="error">{errors.phone}</small>}
                </div>
              </div>
              {orderType === 'delivery' ? (
                <div className="field">
                  <label htmlFor="p-address">Delivery address</label>
                  <textarea id="p-address" rows="2" value={details.address} onChange={setDetail('address')} placeholder="House no., street, area, landmark" autoComplete="street-address" />
                  {errors.address && <small className="error">{errors.address}</small>}
                </div>
              ) : (
                <p className="hint">🥡 Pick up from 12 Food Street, Hyderabad. We'll call you when it's ready.</p>
              )}
              <div className="field">
                <label htmlFor="p-notes">Cooking notes (optional)</label>
                <input id="p-notes" value={details.notes} onChange={setDetail('notes')} placeholder="e.g. less spicy, no onion" />
              </div>
            </section>

            {/* Step 2: Payment method */}
            <section className="pay-card">
              <h3><span className="step">2</span> Choose payment method</h3>
              <div className="methods">
                <div className="methods__list" role="tablist" aria-label="Payment methods">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      role="tab"
                      aria-selected={method === m.id}
                      className={`method ${method === m.id ? 'is-active' : ''}`}
                      onClick={() => setMethod(m.id)}
                    >
                      <span className="method__icon">{m.icon}</span>
                      <span className="method__text">
                        <strong>
                          {m.label}
                          {m.badge && <em className="method__badge">{m.badge}</em>}
                        </strong>
                        <small>{m.sub}</small>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="methods__panel" role="tabpanel">
                  {method === 'upi' && (
                    <>
                      <p className="muted small">Choose your UPI app:</p>
                      <OptionPicker items={UPI_APPS} value={choice.upi} onChange={pickChoice('upi')} label="UPI app" />
                      <p className="muted small">
                        📱 On a phone, the app opens directly. 💻 On a computer, scan the QR code with that app.
                      </p>
                    </>
                  )}
                  {method === 'card' && (
                    <>
                      <p className="muted small">
                        Enter your card details in Razorpay's secure window. Your card number never touches our server.
                      </p>
                      <Logos items={CARDS} />
                    </>
                  )}
                  {method === 'netbanking' && (
                    <>
                      <p className="muted small">Choose your bank. You'll log in to it securely in the next step.</p>
                      <OptionPicker items={BANKS} value={choice.netbanking} onChange={pickChoice('netbanking')} label="Bank" />
                    </>
                  )}
                  {method === 'wallet' && (
                    <>
                      <p className="muted small">Choose your wallet:</p>
                      <OptionPicker items={WALLETS} value={choice.wallet} onChange={pickChoice('wallet')} label="Wallet" />
                    </>
                  )}
                  {method === 'paylater' && (
                    <>
                      <p className="muted small">Eat now, pay later. Eligibility is checked with your mobile number.</p>
                      <Logos items={PAY_LATER} />
                    </>
                  )}
                  {method === 'cash' && (
                    <div className="cash-info">
                      <span className="cash-info__icon">💵</span>
                      <h4>{cashLabel}</h4>
                      <p className="muted">
                        {orderType === 'pickup'
                          ? 'Pay with cash or UPI at the kitchen counter when you collect your order.'
                          : 'Pay the delivery partner with cash or UPI when your food arrives. Please keep exact change if paying by cash.'}
                      </p>
                    </div>
                  )}
                  {method !== 'cash' && (
                    <p className="secure-note">🔒 You'll complete the payment in Razorpay's secure window.</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Summary */}
          <aside className="pay__summary pay-card">
            <h3>Order summary</h3>
            <p className="muted small">{orderType === 'pickup' ? '🥡 Pick up' : '🛵 Delivery'}</p>
            <ul className="sum-list">
              {lines.map(({ item, qty }) => (
                <li key={item.id}>
                  <FoodImage src={item.image} alt={item.name} emoji={item.emoji} className="sum-thumb" />
                  <span className="sum-name">
                    {item.name}
                    <small className="muted">× {qty}</small>
                  </span>
                  <span>₹{item.price * qty}</span>
                </li>
              ))}
            </ul>
            <div className="row"><span>Subtotal</span><span>₹{subtotal}</span></div>
            {orderType === 'delivery' && (
              <div className="row"><span>Delivery</span><span>{delivery ? `₹${delivery}` : 'Free'}</span></div>
            )}
            <div className="row"><span>GST (5%)</span><span>₹{tax}</span></div>
            <div className="row row--total"><span>To pay</span><span>₹{total}</span></div>

            {payError && <p className="pay-error" role="alert">{payError}</p>}

            <button
              className="btn btn--primary btn--block"
              onClick={pay}
              disabled={stage !== 'idle' || onlineBlocked}
            >
              {stage === 'checkout'
                ? 'Complete payment in Razorpay…'
                : method === 'cash'
                ? `Place order · ₹${total}`
                : `Pay ₹${total} with ${payWith}`}
            </button>
            {onlineBlocked && (
              <p className="muted tiny">Online payment is unavailable right now. Choose {cashLabel}, or fix the setup above.</p>
            )}
            {!onlineBlocked && <p className="muted tiny">🔒 Payments are encrypted and processed by Razorpay.</p>}
          </aside>
        </div>
      </div>

      {busy && (
        <div className="processing">
          <div className="processing__box glass">
            <span className="spinner" />
            <p>
              {stage === 'verifying'
                ? 'Confirming your payment…'
                : method === 'cash'
                ? 'Placing your order…'
                : 'Starting secure payment…'}
            </p>
            <small className="muted">Please don't close this page</small>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Success screen ---------- */
export function PaymentSuccess({ result, onDone }) {
  return (
    <div className="pay pay--done container">
      <div className="success glass">
        <div className="success__check">✓</div>
        <h2>{result.cash ? 'Order placed!' : 'Payment successful!'}</h2>
        <p className="muted">
          Thank you{result.name ? `, ${result.name}` : ''}!{' '}
          {result.orderType === 'pickup'
            ? "We're cooking your order. We'll call you when it's ready to pick up."
            : 'Your food is being prepared and will reach you in about 30 minutes.'}
        </p>
        <div className="success__rows">
          <div className="row"><span>Order ID</span><strong>#{result.orderId}</strong></div>
          <div className="row"><span>{result.cash ? 'Amount due' : 'Amount paid'}</span><strong>₹{result.total}</strong></div>
          <div className="row"><span>Payment</span><strong>{result.method}</strong></div>
        </div>
        <button className="btn btn--primary btn--block" onClick={onDone}>Back to home</button>
      </div>
    </div>
  );
}
