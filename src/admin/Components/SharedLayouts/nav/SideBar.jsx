import React, { useContext, useEffect, useReducer, useState } from "react";
//import Metismenu from "metismenujs";
/// Scroll
import PerfectScrollbar from "react-perfect-scrollbar";
import Collapse from "react-bootstrap/Collapse";

/// Link
import { Link, NavLink } from "react-router-dom";

import { MenuList } from "./SideMenu";
import { useScrollPosition } from "@n8tb1t/use-scroll-position";
import { ThemeContext } from "../../../../context/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import { useMenuContext } from "../../../../context/MenuProvider";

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

  // {
  //   title: "Security",
  //   classsChange: "mm-collapse",
  //   iconStyle: <i className="material-icons">security</i>,
  //   content: [
  //     {
  //       title: "Roles",
  //       to: "roles",
  //     },
  //     {
  //       title: "Module",
  //       to: "module",
  //     },
  //     {
  //       title: "Service",
  //       to: "service",
  //     },
  //     {
  //       title: "User",
  //       to: "users",
  //     },
  //     {
  //       title: "Menu",
  //       to: "role-wise-menu",
  //     },
  //   ],
  // }

  const dashboardMenu = {
    title: "Dashboard",
    classsChange: "mm-collapse",
    iconStyle: <i className="material-icons">grid_view</i>,
    to: "/",
  };

  const dynamicMenu = menuData?.map((menu) => {
    const parentNode = {
      title: menu?.menuText?.trim(),
      classsChange: "mm-collapse",
      iconStyle: <i className="material-icons">security</i>,
    };

    if (!menu?.isLeaf) {
      parentNode.content = menu?.children?.map((subMenu) => {
        return {
          title: subMenu?.menuText,
          to: subMenu?.action,
        };
      });
    } else {
      parentNode.to = menu?.action;
    }

    return parentNode;
  });

  console.log(dynamicMenu);

  // {
  //   "menuId": 20,
  //   "menuText": "   Security",
  //   "parentMenuText": null,
  //   "parentMenueId": null,
  //   "menuLevel": 1,
  //   "menueOrder": 1,
  //   "isLeaf": false,
  //   "action": null,
  //   "children": [
  //     {
  //       "menuId": 24,
  //       "menuText": "      Role",
  //       "parentMenuText": null,
  //       "parentMenueId": 20,
  //       "menuLevel": 2,
  //       "menueOrder": 1,
  //       "isLeaf": true,
  //       "action": null,
  //       "children": []
  //     },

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
          {[dashboardMenu, ...dynamicMenu].map((data, index) => {
            let menuClass = data.classsChange;
            if (menuClass === "menu-title") {
              return (
                <li className={menuClass} key={index}>
                  {data.title}
                </li>
              );
            } else {
              return (
                <li
                  className={` ${
                    state.active === data.title ? "mm-active" : ""
                  }`}
                  key={index}
                >
                  {data.content && data.content.length > 0 ? (
                    <Link
                      to={"#"}
                      className="has-arrow"
                      onClick={() => {
                        handleMenuActive(data.title);
                      }}
                    >
                      {data.iconStyle}
                      <span className="nav-text">{data.title}</span>
                    </Link>
                  ) : (
                    <NavLink to={data.to}>
                      {data.iconStyle}
                      <span className="nav-text">{data.title}</span>
                    </NavLink>
                  )}
                  <Collapse in={state.active === data.title ? true : false}>
                    <ul
                      className={`${
                        menuClass === "mm-collapse" ? "mm-show" : ""
                      }`}
                    >
                      {data.content &&
                        data.content.map((data, index) => {
                          return (
                            <li
                              key={index}
                              className={`${
                                state.activeSubmenu === data.title
                                  ? "mm-active"
                                  : ""
                              }`}
                            >
                              {data.content && data.content.length > 0 ? (
                                <>
                                  <NavLink
                                    to={data.to}
                                    className={data.hasMenu ? "has-arrow" : ""}
                                    onClick={() => {
                                      handleSubmenuActive(data.title);
                                    }}
                                  >
                                    {data.title}
                                  </NavLink>
                                  <Collapse
                                    in={
                                      state.activeSubmenu === data.title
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
                                      {data.content &&
                                        data.content.map((data, index) => {
                                          return (
                                            <li key={index}>
                                              <Link
                                                className={`${
                                                  path === data.to
                                                    ? "mm-active"
                                                    : ""
                                                }`}
                                                to={data.to}
                                              >
                                                {data.title}
                                              </Link>
                                            </li>
                                          );
                                        })}
                                    </ul>
                                  </Collapse>
                                </>
                              ) : (
                                <Link to={data.to}>{data.title}</Link>
                              )}
                            </li>
                          );
                        })}
                    </ul>
                  </Collapse>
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
