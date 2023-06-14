import React, { Suspense, useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { ThemeContext } from "../../context/ThemeContext";
import { useUserContext } from "../../context/UserProvider";
import CustomLoader from "../Components/SharedLayouts/CustomLoader";
import Footer from "../Components/SharedLayouts/Footer";
import Nav from "../Components/SharedLayouts/nav/index";

const MainOutlets = () => {
  const { menuToggle } = useContext(ThemeContext);
  const { userFound } = useUserContext();

  return (
    <div
      id="main-wrapper"
      className={`show ${menuToggle ? "menu-toggle" : ""} `}
    >
      <Nav />
      <div
        className="content-body"
        style={{ minHeight: window.screen.height - 45 }}
      >
        <div className="container-fluid">
          {userFound ? (
            <Suspense fallback={<CustomLoader />}>
              <Outlet />
            </Suspense>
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
