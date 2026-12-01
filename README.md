# Claude Kitchen 🍽️

A modern website for my home kitchen serving Indian food, built with **React 18 + Vite**.
Customers can order online (delivery or pickup) or come to the kitchen in person.

## Features
- Glassmorphism sticky navbar with mobile menu
- Animated hero with floating cards and stats
- Indian menu with veg / non-veg markers, category filters, live search and add-to-cart
- Slide-in cart drawer with Delivery / Pick up choice, delivery fee, GST and total
- Our Story, Reviews, and Order & Visit (address, hours, call/WhatsApp)
- Dark / light theme toggle (remembered per browser)
- Scroll-reveal animations, fully responsive

## Payments (Razorpay)
Checkout offers UPI, Credit/Debit Cards, Net Banking, Wallets, Pay Later and
Cash on Delivery / Pay at Counter. Online payments go through **Razorpay Checkout**.

How it works:
1. The website sends the cart (dish IDs + quantities) to the local server (`server/index.js`).
2. The server works out the price from its own menu (so it can't be tampered with)
   and creates a Razorpay order.
3. Razorpay's secure window opens; the customer pays.
4. The server **verifies Razorpay's signature** before the order is marked paid.

Orders are stored in memory for now (lost when the server restarts). Move them to a
database (e.g. Supabase) before going live.

## Run locally (with test payments)
1. Create a free Razorpay account → switch to **Test Mode** →
   *Account & Settings → API Keys* → **Generate Test Key**.
2. Copy `.env.example` to `.env` and paste your **test** Key ID and Key Secret.
   (`.env` is git-ignored. Never share the secret.)
3. Install and start (this runs the website **and** the payment server):
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:5173, add dishes, go to checkout and pay.

Test details (no real money):
- UPI ID `success@razorpay` → payment succeeds; `failure@razorpay` → payment fails
- Test cards: see Razorpay docs → *Payments → Test Card Details*
- Every test payment appears in your Razorpay **Test Mode** dashboard.

Requires Node.js 18.11+ (for `node --watch`).

## Build for production
```bash
npm run build
npm run preview
```

## Customise
- Dishes, prices, reviews and stats: `src/data.js`
- Colours and fonts: the tokens at the top of `src/index.css`
- Address / phone / hours: `src/components/Visit.jsx`, `Footer.jsx` and the pickup note in `CartDrawer.jsx`
