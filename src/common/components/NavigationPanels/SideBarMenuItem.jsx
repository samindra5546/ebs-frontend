import React, { useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { NavLink, useLocation } from 'react-router-dom';

const ROOT_MENU_LEVEL = 0;

const SideBarMenuItem = ({
  menu = {},
  level = ROOT_MENU_LEVEL,
  expandedMenuId = null,
  setExpandedMenuId = () => {}
}) => {
  const [internalExpandedMenuId, setInternalExpandedMenuId] = useState(null);
  const { pathname } = useLocation();
  const pathnameParts = pathname?.split('/')?.filter(Boolean);
  const activeMenuPath = pathnameParts[0] ?? '';

  const isRootMenu = level === ROOT_MENU_LEVEL;
  const isExpanded = expandedMenuId?.toString() === menu?.id?.toString();
  const isPathMatched = activeMenuPath === menu?.frontendRoute;
  const hasChildMenus = Boolean(menu?.children?.length);

  const handleMenuExpansion = () => {
    if (hasChildMenus) {
      setExpandedMenuId((prevMenuId) =>
        prevMenuId === menu?.id ? '' : menu?.id
      );
    }
  };

  return (
    <li className={`${isExpanded ? 'mm-active' : ''}`}>
      <NavLink
        to={hasChildMenus ? '#' : menu?.frontendRoute || ''}
        className={`${hasChildMenus ? 'has-arrow' : ''} ${isRootMenu ? 'root-menu' : ''} ${!hasChildMenus && isPathMatched ? 'active-link' : ''}`}
        onClick={hasChildMenus ? handleMenuExpansion : undefined}>
        {isRootMenu && (
          <i className="material-icons">{menu?.icon || 'token'}</i>
        )}
        <span
          className={`${isRootMenu ? 'nav-text' : ''} ${pathname === '/' ? 'fw-bold' : ''}`}>
          {menu?.name}
        </span>
      </NavLink>

      {hasChildMenus && (
        <Collapse className="p-0" in={isExpanded} mountOnEnter unmountOnExit>
          <ul>
            {menu?.children?.map((subMenu) => (
              <SideBarMenuItem
                key={subMenu.frontendRoute + subMenu.id}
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

