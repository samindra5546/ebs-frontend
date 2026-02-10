/// React router dom
import { Link, useLocation } from 'react-router-dom';

//images
import logo2 from '../../../images/logo/logo-white-small.svg';
import logo1 from '../../../images/logo/logo-new-white.svg';

// theme context
// import { ThemeContext } from "../../../../context/ThemeContext";

export function NavMenuToggle() {
  setTimeout(() => {
    let mainwrapper = document.querySelector('#main-wrapper');
    if (mainwrapper.classList.contains('menu-toggle')) {
      mainwrapper.classList.remove('menu-toggle');
    } else {
      mainwrapper.classList.add('menu-toggle');
    }
  }, 200);
}

const NavHeader = ({ toggle, setToggle }) => {
  const { pathname } = useLocation();
  const isRoot = pathname === '/';

  return (
    <div
      className="nav-header"
      style={{
        borderRadius: '0',
        ...(isRoot && {
         backgroundColor: 'rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(6px)'
        })
      }}>
      <Link to="/" className="brand-logo d-flex justify-content-center">
        <img
          src={!toggle ? logo1 : logo2}
          className={
            !toggle ? `width-140 img-fluid mt-2` : `img-fluid mt-3`
          }
          alt=""
          style={{ transitionDuration: '0.8s' }}
        />
      </Link>

      <button
        className="nav-control bg-transparent"
        type="button"
        onClick={() => {
          setToggle(!toggle);
          NavMenuToggle();
        }}>
        <div className={`hamburger ${toggle ? 'is-active' : ''}`}>
          <span className="line" style={{ background: isRoot ? '#fff' : undefined }}></span>
          <span className="line" style={{ background: isRoot ? '#fff' : undefined }}></span>
          <span className="line" style={{ background: isRoot ? '#fff' : undefined }}></span>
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
              fill={isRoot ? '#fff' : 'var(--primary)'}
            />
            <rect x="11" width="4" height="4" rx="2" fill={isRoot ? '#fff' : 'var(--primary)'} />
            <rect x="22" width="4" height="4" rx="2" fill={isRoot ? '#fff' : 'var(--primary)'} />
            <rect
              x="11"
              y="11"
              width="4"
              height="4"
              rx="2"
              fill={isRoot ? '#fff' : 'var(--primary)'}
            />
            <rect
              x="11"
              y="22"
              width="4"
              height="4"
              rx="2"
              fill={isRoot ? '#fff' : 'var(--primary)'}
            />
            <rect width="4" height="4" rx="2" fill={isRoot ? '#fff' : 'var(--primary)'} />
            <rect y="11" width="4" height="4" rx="2" fill={isRoot ? '#fff' : 'var(--primary)'} />
            <rect
              x="22"
              y="22"
              width="4"
              height="4"
              rx="2"
              fill={isRoot ? '#fff' : 'var(--primary)'}
            />
            <rect y="22" width="4" height="4" rx="2" fill={isRoot ? '#fff' : 'var(--primary)'} />
          </svg>
        </div>
      </button>
    </div>
  );
};

export default NavHeader;
