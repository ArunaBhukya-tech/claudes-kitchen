import { useEffect, useState } from 'react';

/* Small "added to cart" style message. Keeps the last text while fading out,
   and renders nothing at all until the first message. */
export default function Toast({ message }) {
  const [text, setText] = useState(message);

  useEffect(() => {
    if (message) setText(message);
  }, [message]);

  if (!text) return null;

  return (
    <div className={`toast glass ${message ? 'is-visible' : ''}`} role="status" aria-live="polite">
      {text}
    </div>
  );
}
