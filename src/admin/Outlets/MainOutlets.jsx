import React, { useContext } from "react";
import { Outlet } from "react-router-dom";
import { ThemeContext } from "../../context/ThemeContext";
import Footer from "../Components/SharedLayouts/Footer";
import Nav from "../Components/SharedLayouts/nav/index";

const MainOutlets = () => {
  const { menuToggle } = useContext(ThemeContext);
  return (
    <div
      id="main-wrapper"
      className={`show ${menuToggle ? "menu-toggle" : ""}`}
    >
      <Nav />
      <div
        className="content-body"
        style={{ minHeight: window.screen.height - 45 }}
      >
        <div className="container-fluid">
          <Outlet />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MainOutlets;
