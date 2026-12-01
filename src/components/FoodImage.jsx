import { useState } from 'react';

/**
 * Real photo with lazy loading + fade-in.
 * If the photo is missing or fails to load, falls back to the emoji tile.
 */
export default function FoodImage({ src, alt, emoji = '🍛', className = '', eager = false }) {
  const [status, setStatus] = useState(src ? 'loading' : 'error');

  return (
    <div className={`food-img ${className} food-img--${status}`}>
      {status !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      )}
      {status === 'error' && (
        <span className="food-img__fallback" role="img" aria-label={alt}>
          {emoji}
        </span>
      )}
    </div>
  );
}
