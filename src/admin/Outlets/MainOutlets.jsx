import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { ThemeContext } from "../../context/ThemeContext";
import Footer from "../Components/SharedLayouts/Footer";
import Nav from "../Components/SharedLayouts/nav/index";
import useUser from "../../hooks/useUser";
import { HashLoader } from "react-spinners";
import { getStartedState } from "../helper/localStorage";
import GetStart from "../Pages/Auth/GetStart";

const MainOutlets = () => {
  const { menuToggle } = useContext(ThemeContext);
  const { user_data = {} } = useUser();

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
          {Boolean(user_data?.data?.userId) ? (
            <Outlet />
          ) : (
            <Navigate to={"/auth/login"} replace={true} />
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MainOutlets;
