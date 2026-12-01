import { useEffect, useRef, useState } from 'react';
import './Navbar.css';

const links = [
  { href: '#menu', label: 'Menu' },
  { href: '#about', label: 'Our Story' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#visit', label: 'Order & Visit' },
];

/* true when the screen matches the media query (updates on resize/rotate) */
function useMediaQuery(query) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export default function Navbar({ cartCount, onCartClick, theme, onToggleTheme, query, onQueryChange }) {
  const isPhone = useMediaQuery('(max-width: 600px)');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // ☰ menu (tablet/phone)
  const [searchOpen, setSearchOpen] = useState(false); // phone: search takes over the header
  const inputRef = useRef(null);

  const phoneSearching = isPhone && searchOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // leaving phone size closes the phone-only search mode
  useEffect(() => {
    if (!isPhone) setSearchOpen(false);
  }, [isPhone]);

  // Press "/" anywhere to jump to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      e.preventDefault();
      setSearchOpen(true);
      setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (phoneSearching) inputRef.current?.focus();
  }, [phoneSearching]);

  const closeSearch = () => {
    setSearchOpen(false);
    onQueryChange('');
  };

  const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode';
  const themeIcon = theme === 'dark' ? '☀️' : '🌙';
  const showSearchBox = !isPhone || searchOpen;

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''} ${phoneSearching ? 'nav--searching' : ''}`}>
      <div className="container nav__inner">
        {!phoneSearching && (
          <a href="#top" className="logo" onClick={() => setOpen(false)}>
            <span className="logo__mark">✦</span>
            <span className="logo__text">
              Claude <em>Kitchen</em>
            </span>
          </a>
        )}

        {!phoneSearching && (
          <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Main">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            {isPhone && (
              <button
                className="nav__theme-mobile"
                onClick={() => {
                  onToggleTheme();
                  setOpen(false);
                }}
              >
                {themeIcon} {themeLabel}
              </button>
            )}
          </nav>
        )}

        {showSearchBox && (
          <div className="nav-search" role="search">
            <span className="nav-search__icon" aria-hidden="true">🔍</span>
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onQueryChange('');
                  setSearchOpen(false);
                  e.currentTarget.blur();
                }
                if (e.key === 'Enter') {
                  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                  e.currentTarget.blur();
                }
              }}
              placeholder="Search biryani, dosa, paneer…"
              aria-label="Search dishes"
              autoComplete="off"
            />
            {query ? (
              <button
                className="nav-search__clear"
                onClick={() => {
                  onQueryChange('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                ✕
              </button>
            ) : (
              !isPhone && (
                <kbd className="nav-search__kbd" title="Press / to search">
                  /
                </kbd>
              )
            )}
          </div>
        )}

        {phoneSearching && (
          <button className="nav-search__cancel" onClick={closeSearch}>
            Cancel
          </button>
        )}

        {!phoneSearching && (
          <div className="nav__actions">
            {isPhone ? (
              <button
                className="icon-btn"
                onClick={() => {
                  setOpen(false);
                  setSearchOpen(true);
                }}
                aria-label="Search dishes"
              >
                🔍
              </button>
            ) : (
              <button className="icon-btn" onClick={onToggleTheme} aria-label={themeLabel}>
                {themeIcon}
              </button>
            )}
            <button className="icon-btn cart-btn" onClick={onCartClick} aria-label="Open cart">
              🛒
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </button>
            <a href="#menu" className="btn btn--primary btn--sm nav__order">
              Order now
            </a>
            <button
              className={`burger ${open ? 'is-open' : ''}`}
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              <span />
              <span />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
