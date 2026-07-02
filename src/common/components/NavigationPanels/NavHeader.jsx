/// React router dom
import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ThemeContext } from '../../../context/ThemeContext';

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

  // Logo tiers:
  //   ≥ 1024px (full): regular logo, or small when the sidebar is collapsed
  //   < 1024px (tablet + mobile overlay): no logo

  let logoSrc = null;
  if (width >= 1024) logoSrc = toggle ? logo2 : logo1;

  const isRegularLogo = width >= 1024 && !toggle;

  return (
    <div className="nav-header" style={{ borderRadius: '0' }}>
      {logoSrc && (
        <Link to="/" className="brand-logo d-flex justify-content-center">
          <img
            src={logoSrc}
            className={isRegularLogo ? `img-fluid mt-2` : `img-fluid mt-3 w-50`}
            alt=""
            style={{ transitionDuration: '0.8s' }}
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

