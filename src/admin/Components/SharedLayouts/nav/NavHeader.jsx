import React, { useState } from "react";
/// React router dom
import { Link } from "react-router-dom";

//images
import logo1 from "../../../../images/logo/logo-white.png";
import logo2 from "../../../../images/logo/logo-mini.svg";

// theme context
// import { ThemeContext } from "../../../../context/ThemeContext";

export function NavMenuToggle() {
  setTimeout(() => {
    let mainwrapper = document.querySelector("#main-wrapper");
    if (mainwrapper.classList.contains("menu-toggle")) {
      mainwrapper.classList.remove("menu-toggle");
    } else {
      mainwrapper.classList.add("menu-toggle");
    }
  }, 200);
}

const NavHeader = () => {
  const [toggle, setToggle] = useState(false);
  // const { navigationHader, openMenuToggle, background } = useContext(ThemeContext);
  return (
    <div
      className="nav-header"
      style={{
        borderRadius: "0",
      }}
    >
      <Link to="/" className="brand-logo">
        <img
          src={!toggle ? logo1 : logo2}
          className={
            !toggle ? `width-180 img-fluid mt-1` : `width-40 img-fluid`
          }
          alt=""
          style={{ transitionDuration: "0.8s" }}
        />
        {/* <img src={logotext1} className="brand-title" alt="" />
        <img src={logoColor} className="logo-color" alt="" />
        <img src={logoColorText} className="brand-title color-title" alt="" /> */}
      </Link>

      <div
        className="nav-control"
        onClick={() => {
          setToggle(!toggle);
          //openMenuToggle();
          NavMenuToggle();
        }}
      >
        <div className={`hamburger ${toggle ? "is-active" : ""}`}>
          <span className="line"></span>
          <span className="line"></span>
          <span className="line"></span>
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect x="22" y="11" width="4" height="4" rx="2" fill="#2A353A" />
            <rect x="11" width="4" height="4" rx="2" fill="#2A353A" />
            <rect x="22" width="4" height="4" rx="2" fill="#2A353A" />
            <rect x="11" y="11" width="4" height="4" rx="2" fill="#2A353A" />
            <rect x="11" y="22" width="4" height="4" rx="2" fill="#2A353A" />
            <rect width="4" height="4" rx="2" fill="#2A353A" />
            <rect y="11" width="4" height="4" rx="2" fill="#2A353A" />
            <rect x="22" y="22" width="4" height="4" rx="2" fill="#2A353A" />
            <rect y="22" width="4" height="4" rx="2" fill="#2A353A" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default NavHeader;
