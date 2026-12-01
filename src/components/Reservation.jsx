import { useState } from 'react';

const initial = { name: '', phone: '', date: '', time: '19:00', guests: '2' };

export default function Reservation({ onBooked }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Please enter your name';
    if (!/^[0-9+\-\s]{8,15}$/.test(form.phone)) errs.phone = 'Enter a valid phone number';
    if (!form.date) errs.date = 'Pick a date';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onBooked(`✅ Table for ${form.guests} booked, ${form.name.split(' ')[0]}!`);
    setForm(initial);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <section className="section section--alt" id="reserve">
      <div className="container reserve">
        <div className="reserve__copy reveal">
          <span className="eyebrow">Reservations</span>
          <h2>Save your seat at the table</h2>
          <p className="muted">
            Planning a date night, a team lunch or a birthday? Book ahead and we'll have your
            table ready.
          </p>
          <ul className="info-list">
            <li>📍 12 Food Street, Hyderabad</li>
            <li>🕒 Mon–Sun · 11:00 AM – 11:30 PM</li>
            <li>📞 +91 98765 43210</li>
          </ul>
        </div>

        <form className="reserve__form glass reveal" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" value={form.name} onChange={set('name')} placeholder="Your name" />
            {errors.name && <small className="error">{errors.name}</small>}
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input id="phone" value={form.phone} onChange={set('phone')} placeholder="+91 …" />
            {errors.phone && <small className="error">{errors.phone}</small>}
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="date">Date</label>
              <input id="date" type="date" min={today} value={form.date} onChange={set('date')} />
              {errors.date && <small className="error">{errors.date}</small>}
            </div>
            <div className="field">
              <label htmlFor="time">Time</label>
              <input id="time" type="time" value={form.time} onChange={set('time')} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="guests">Guests</label>
            <select id="guests" value={form.guests} onChange={set('guests')}>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'guest' : 'guests'}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn--primary btn--block">
            Confirm reservation
          </button>
        </form>
      </div>
    </section>
  );
}
