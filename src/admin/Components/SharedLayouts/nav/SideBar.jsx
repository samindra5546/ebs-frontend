import React, { useContext, useReducer, useState } from "react";
//import Metismenu from "metismenujs";
/// Scroll
import Collapse from "react-bootstrap/Collapse";
import PerfectScrollbar from "react-perfect-scrollbar";

/// Link
import { Link, NavLink, useLocation } from "react-router-dom";

// import { MenuList } from "./SideMenu";
import { useScrollPosition } from "@n8tb1t/use-scroll-position";
import { useEffect } from "react";
import { useMenuContext } from "../../../../context/MenuProvider";
import { ThemeContext } from "../../../../context/ThemeContext";

const reducer = (previousState, updatedState) => ({
  ...previousState,
  ...updatedState,
});

const initialState = {
  active: "",
  activeSubmenu: "",
};

const SideBar = () => {
  const { iconHover, sidebarposition, headerposition, sidebarLayout } =
    useContext(ThemeContext);
  const [state, setState] = useReducer(reducer, initialState);
  const { pathname } = useLocation();

  //For scroll
  const [hideOnScroll, setHideOnScroll] = useState(true);
  useScrollPosition(
    ({ prevPos, currPos }) => {
      const isShow = currPos.y > prevPos.y;
      if (isShow !== hideOnScroll) setHideOnScroll(isShow);
    },
    [hideOnScroll]
  );

  const handleMenuActive = (status) => {
    setState({ active: status });

    if (state.active === status) {
      setState({ active: "" });
    }
  };
  const handleSubmenuActive = (status) => {
    setState({ activeSubmenu: status });
    if (state.activeSubmenu === status) {
      setState({ activeSubmenu: "" });
    }
  };
  // Menu dropdown list End

  /// Path
  let path = window.location.pathname;
  path = path.split("/");
  path = path[path.length - 1];

  const { menuData } = useMenuContext();

  useEffect(() => {
    if (menuData[0]) {
      setState({ active: menuData[0]?.menuText });
    }
  }, [menuData]);

  return (
    <div
      className={`deznav  border-right ${iconHover} ${
        sidebarposition.value === "fixed" &&
        sidebarLayout.value === "horizontal" &&
        headerposition.value === "static"
          ? hideOnScroll > 120
            ? "fixed"
            : ""
          : ""
      }`}
      style={{
        borderRadius: "0",
      }}
    >
      <PerfectScrollbar className="deznav-scroll">
        <ul className="metismenu" id="menu">
          <li className={"mm-show"}>
            <NavLink to={"/"}>
              <i className="material-icons">grid_view</i>
              <span className="nav-text">Dashboard</span>
            </NavLink>
          </li>
          {menuData?.map((data, index) => {
            let menuClass = index === 1 ? "mm-active" : "mm-collapse";
            if (menuClass === "menu-title") {
              return (
                <li className={menuClass} key={index}>
                  {data?.menuText}
                </li>
              );
            } else {
              return (
                <li
                  className={` ${
                    state.active === data?.menuText ? "mm-active" : ""
                  }`}
                  key={index}
                >
                  {data?.children && data?.children.length > 0 ? (
                    <Link
                      to={"#"}
                      className="has-arrow"
                      onClick={() => {
                        handleMenuActive(data?.menuText);
                      }}
                    >
                      <i className="material-icons">{data?.icon}</i>
                      <span className="nav-text">{data?.menuText}</span>
                    </Link>
                  ) : (
                    <NavLink to={data?.action}>
                      <i className="material-icons">{data?.icon}</i>
                      <span className="nav-text">{data?.menuText}</span>
                    </NavLink>
                  )}
                  {data?.children && data?.children.length > 0 && (
                    <Collapse
                      in={state.active === data?.menuText ? true : false}
                    >
                      <ul
                        className={`${
                          menuClass === "mm-collapse" ? "mm-show" : ""
                        }`}
                      >
                        {data?.children &&
                          data?.children.map((data, index) => {
                            return (
                              <li
                                key={index}
                                className={`${
                                  state.activeSubmenu === data?.menuText
                                    ? "mm-active"
                                    : ""
                                }`}
                              >
                                {data?.children && data?.children.length > 0 ? (
                                  <>
                                    <NavLink
                                      to={data?.action}
                                      className={
                                        !data?.isLeaf ? "has-arrow" : ""
                                      }
                                      onClick={() => {
                                        handleSubmenuActive(data?.menuText);
                                      }}
                                    >
                                      {data?.menuText}
                                    </NavLink>
                                    <Collapse
                                      in={
                                        state.activeSubmenu === data?.menuText
                                          ? true
                                          : false
                                      }
                                    >
                                      <ul
                                        className={`${
                                          menuClass === "mm-collapse"
                                            ? "mm-show"
                                            : ""
                                        }`}
                                      >
                                        {data?.children &&
                                          data?.children.map((data, index) => {
                                            return (
                                              <li key={index}>
                                                <Link
                                                  className={`${
                                                    path === data?.action
                                                      ? "mm-active"
                                                      : ""
                                                  }`}
                                                  to={data?.action}
                                                >
                                                  {data?.menuText}
                                                </Link>
                                              </li>
                                            );
                                          })}
                                      </ul>
                                    </Collapse>
                                  </>
                                ) : (
                                  <Link
                                    to={data?.action}
                                    className={`${
                                      pathname === `/${data?.action}`
                                        ? "active-link"
                                        : ""
                                    }`}
                                  >
                                    {data?.menuText}
                                  </Link>
                                )}
                              </li>
                            );
                          })}
                      </ul>
                    </Collapse>
                  )}
                </li>
              );
            }
          })}
        </ul>
      </PerfectScrollbar>
    </div>
  );
};

export default SideBar;
