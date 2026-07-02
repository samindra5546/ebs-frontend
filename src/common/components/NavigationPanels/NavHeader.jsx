/// React router dom
import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeContext } from '../../../context/ThemeContext';

// Delay before the logo swaps, so it changes only once the tray finishes
// resizing. NavMenuToggle applies the .menu-toggle class 200ms after the click,
// and the tray width transition runs 300ms → the tray settles ~500ms after click.
const LOGO_SWAP_DELAY_MS = 500;

//images
import logo2 from '../../../images/logo/logo-white-small.svg';
import logo1 from '../../../images/logo/logo-new-white.svg';

export function NavMenuToggle(onAfterToggle) {
  setTimeout(() => {
    const mainWrapper = document.querySelector('#main-wrapper');
    const isOverlay = window.innerWidth < 1024;
    if (mainWrapper.classList.contains('menu-toggle')) {
      mainWrapper.classList.remove('menu-toggle');
      if (isOverlay) {
        document.body.style.overflow = '';
        onAfterToggle?.(false);
      }
    } else {
      mainWrapper.classList.add('menu-toggle');
      if (isOverlay) {
        document.body.style.overflow = 'hidden';
        onAfterToggle?.(true);
      }
    }
  }, 200);
}

const NavHeader = ({ toggle, setToggle, onOverlayChange }) => {
  const { windowWidth } = useContext(ThemeContext);
  const width =
    windowWidth || (typeof window !== 'undefined' ? window.innerWidth : 0);

  // Cross-fade the logo on toggle: fade it out immediately, swap the src while
  // it's invisible (once the tray has settled), then fade the new logo back in.
  // The element stays mounted so the opacity transition actually runs.
  const [displayToggle, setDisplayToggle] = useState(toggle);
  const [swapping, setSwapping] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      // Skip on initial mount — the logo should show right away, not fade in.
      isFirstRender.current = false;
      return;
    }
    setSwapping(true); // fade the logo out while the tray animates
    const timer = setTimeout(() => {
      setDisplayToggle(toggle); // swap src while invisible
      setSwapping(false); // fade the settled logo back in
    }, LOGO_SWAP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [toggle]);

  // Logo tiers:
  //   ≥ 1024px (full): regular logo, or small when the sidebar is collapsed
  //   < 1024px (tablet + mobile overlay): no logo
  const showLogo = width >= 1024;
  const logoSrc = displayToggle ? logo2 : logo1;
  const isRegularLogo = width >= 1024 && !displayToggle;

  return (
    <div className="nav-header" style={{ borderRadius: '0' }}>
      {showLogo && (
        <Link to="/" className="brand-logo d-flex justify-content-center">
          <img
            src={logoSrc}
            className={isRegularLogo ? `img-fluid mt-2` : `img-fluid mt-3 w-50`}
            alt=""
            style={{
              opacity: swapping ? 0 : 1,
              transition: 'opacity 0.25s ease-in-out'
            }}
          />
        </Link>
      )}

      <button
        className="nav-control bg-transparent"
        type="button"
        onClick={() => {
          // Overlay mode (< 1024px, tablet + mobile): the sidebar slides in/out purely
          // via the CSS .menu-toggle class, so don't flip `toggle` (that would collapse
          // the search). Only full mode (≥ 1024px) uses `toggle` to expand/collapse.
          if (window.innerWidth >= 1024) setToggle(!toggle);
          NavMenuToggle(onOverlayChange);
        }}>
        <div className={`hamburger ${toggle ? 'is-active' : ''}`}>
          <span className="line"></span>
          <span className="line"></span>
          <span className="line"></span>
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <rect
              x="22"
              y="11"
              width="4"
              height="4"
              rx="2"
              fill="var(--primary)"
            />
            <rect x="11" width="4" height="4" rx="2" fill="var(--primary)" />
            <rect x="22" width="4" height="4" rx="2" fill="var(--primary)" />
            <rect
              x="11"
              y="11"
              width="4"
              height="4"
              rx="2"
              fill="var(--primary)"
            />
            <rect
              x="11"
              y="22"
              width="4"
              height="4"
              rx="2"
              fill="var(--primary)"
            />
            <rect width="4" height="4" rx="2" fill="var(--primary)" />
            <rect y="11" width="4" height="4" rx="2" fill="var(--primary)" />
            <rect
              x="22"
              y="22"
              width="4"
              height="4"
              rx="2"
              fill="var(--primary)"
            />
            <rect y="22" width="4" height="4" rx="2" fill="var(--primary)" />
          </svg>
        </div>
      </button>
    </div>
  );
};

export default NavHeader;

