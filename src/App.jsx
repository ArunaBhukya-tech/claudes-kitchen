import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Menu from './components/Menu.jsx';
import About from './components/About.jsx';
import Testimonials from './components/Testimonials.jsx';
import Visit from './components/Visit.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';
import Payment, { PaymentSuccess } from './components/Payment.jsx';
import Marquee from './components/Marquee.jsx';
import CartBar from './components/CartBar.jsx';
import { computeTotals } from './pricing.js';

export default function App() {
  const [cart, setCart] = useState({}); // { [id]: { item, qty } }
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [view, setView] = useState('home'); // 'home' | 'payment' | 'success'
  const [orderType, setOrderType] = useState('delivery');
  const [result, setResult] = useState(null);
  const [query, setQuery] = useState('');

  // Header search: when the customer starts typing, bring the menu into view
  const handleQuery = (q) => {
    if (!query.trim() && q.trim()) {
      document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setQuery(q);
  };
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('ck-theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('ck-theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Scroll to top whenever the page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  // Reveal-on-scroll animation for elements with .reveal (re-run when home re-mounts)
  useEffect(() => {
    if (view !== 'home') return;
    const els = document.querySelectorAll('.reveal:not(.visible)');
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view]);

  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(window.__ckToast);
    window.__ckToast = setTimeout(() => setToast(''), 2200);
  };

  const addToCart = (item) => {
    setCart((c) => ({ ...c, [item.id]: { item, qty: (c[item.id]?.qty || 0) + 1 } }));
    showToast(`✓ ${item.name} added to cart`);
  };

  const updateQty = (id, delta) => {
    setCart((c) => {
      const next = { ...c };
      const qty = (next[id]?.qty || 0) + delta;
      if (qty <= 0) delete next[id];
      else next[id] = { ...next[id], qty };
      return next;
    });
  };

  const clearCart = () => setCart({});

  const cartCount = useMemo(
    () => Object.values(cart).reduce((s, l) => s + l.qty, 0),
    [cart]
  );

  if (view === 'payment') {
    return (
      <Payment
        cart={cart}
        orderType={orderType}
        onBack={() => setView('home')}
        onPaid={(r) => {
          setResult(r);
          clearCart();
          setView('success');
        }}
      />
    );
  }

  if (view === 'success' && result) {
    return <PaymentSuccess result={result} onDone={() => setView('home')} />;
  }

  return (
    <>
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        query={query}
        onQueryChange={handleQuery}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
      <main>
        <Hero />
        <Marquee />
        <Menu
          onAdd={addToCart}
          cart={cart}
          updateQty={updateQty}
          query={query}
          setQuery={setQuery}
        />
        <About />
        <Testimonials />
        <Visit />
      </main>
      <Footer />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        updateQty={updateQty}
        clearCart={clearCart}
        orderType={orderType}
        setOrderType={setOrderType}
        onCheckout={() => {
          setCartOpen(false);
          setView('payment');
        }}
      />
      <CartBar
        count={cartCount}
        subtotal={computeTotals(cart, 'pickup').subtotal}
        onOpen={() => setCartOpen(true)}
        hidden={cartOpen}
      />
      <Toast message={toast} />
    </>
  );
}
