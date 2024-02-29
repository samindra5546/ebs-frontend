import React, { useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { Link, NavLink, useLocation } from 'react-router-dom';

const ROOT_MENU_LEVEL = 0;

const SideBarMenuItem = ({
  menu = {},
  level = ROOT_MENU_LEVEL,
  expandedMenuId = null,
  setExpandedMenuId = () => {}
}) => {
  const [internalExpandedMenuId, setInternalExpandedMenuId] = useState(null);
  const { pathname } = useLocation();

  const isRootMenu = level === ROOT_MENU_LEVEL;
  const isExpanded = expandedMenuId?.toString() === menu?.id?.toString();
  const isPathMatched = pathname === `/${menu?.action || ''}`;
  const hasChildMenus = Boolean(menu?.children?.length);

  const handleMenuExapsion = () => {
    if (hasChildMenus) {
      setExpandedMenuId((prevMenuId) =>
        prevMenuId === menu?.id ? '' : menu?.id
      );
    }
  };

  return (
    <li className={`${isExpanded ? 'mm-active' : ''}`}>
      {hasChildMenus ? (
        <Link
          to="#"
          className={`has-arrow ${isRootMenu ? 'root-menu' : ''}`}
          onClick={handleMenuExapsion}>
          {/* <i className="material-icons">{menu?.icon}</i> */}
          <span className="nav-text">{menu?.name}</span>
        </Link>
      ) : (
        <NavLink
          to={menu?.action || ''}
          className={`${isPathMatched ? 'active-link' : ''}`}>
          {/* <i className="material-icons">{menu?.icon}</i> */}
          <span className="nav-text">{menu?.name}</span>
        </NavLink>
      )}

      {hasChildMenus && (
        <Collapse className="p-0" in={isExpanded} mountOnEnter unmountOnExit>
          <ul>
            {menu?.children?.map((subMenu) => (
              <SideBarMenuItem
                key={subMenu.action + subMenu.id}
                menu={subMenu}
                level={level + 1}
                expandedMenuId={internalExpandedMenuId}
                setExpandedMenuId={setInternalExpandedMenuId}
              />
            ))}
          </ul>
        </Collapse>
      )}
    </li>
  );
};

export default SideBarMenuItem;
