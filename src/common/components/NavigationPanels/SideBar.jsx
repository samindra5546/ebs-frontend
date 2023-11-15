import React, { useContext, useState } from "react";
//import Metismenu from "metismenujs";
/// Scroll
import Collapse from "react-bootstrap/Collapse";
import PerfectScrollbar from "react-perfect-scrollbar";

/// Link
import { useScrollPosition } from "@n8tb1t/use-scroll-position";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useMenuContext } from "../../../context/MenuProvider";
import { ThemeContext } from "../../../context/ThemeContext";

const SideBar = () => {
  const {
    iconHover = "",
    sidebarposition,
    headerposition,
    sidebarLayout,
  } = useContext(ThemeContext);
  const { pathname } = useLocation();

  //For scroll
  const [hideOnScroll, setHideOnScroll] = useState(true);
  useScrollPosition(
    ({ prevPos, currPos }) => {
      const isShow = currPos.y > prevPos.y;
      if (isShow !== hideOnScroll) setHideOnScroll(isShow);
    },
    [hideOnScroll],
  );

  /// Path
  let path = window.location.pathname;
  path = path.split("/");
  path = path[path.length - 1];

  const {
    menuData,
    activeMenu,
    activeSubmenu,
    handleActiveMenuChange,
    handleActiveSubmenuChange,
  } = useMenuContext();

  // useEffect(() => {
  //   if (menuData[0]) {
  //     setState({ active: menuData[0]?.name });
  //   }
  // }, [menuData]);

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
          <li className={"mm-show " + (pathname === "/" ? "mm-active" : "")}>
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
                  {data?.name}
                </li>
              );
            } else {
              return (
                <li
                  className={` ${activeMenu === data?.id ? "mm-active" : ""}`}
                  key={index}
                >
                  {data?.children && data?.children.length > 0 ? (
                    <Link
                      to={"#"}
                      className="has-arrow"
                      onClick={() => {
                        handleActiveMenuChange(data?.id);
                      }}
                    >
                      <i className="material-icons">{data?.icon}</i>
                      <span className="nav-text">{data?.name}</span>
                    </Link>
                  ) : (
                    <NavLink to={data?.action}>
                      <i className="material-icons">{data?.icon}</i>
                      <span className="nav-text">{data?.name}</span>
                    </NavLink>
                  )}
                  {data?.children && data?.children.length > 0 && (
                    <Collapse in={activeMenu === data?.id ? true : false}>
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
                                  activeSubmenu === data?.id ? "mm-active" : ""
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
                                        handleActiveSubmenuChange(data?.id);
                                      }}
                                    >
                                      {data?.name}
                                    </NavLink>
                                    <Collapse
                                      in={
                                        activeSubmenu === data?.id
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
                                                  {data?.name}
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
                                    {data?.name}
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
