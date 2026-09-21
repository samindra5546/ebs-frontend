// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { MdArrowDropDown, MdArrowRight } from 'react-icons/md';
import { NavLink, useLocation } from 'react-router-dom';

const ROOT_MENU_LEVEL = 0;
const FLYOUT_CLOSE_DELAY = 150; // ms grace period to move cursor into the popup

const SideBarMenuItem = ({
  menu = {},
  level = ROOT_MENU_LEVEL,
  expandedMenuId = null,
  setExpandedMenuId = () => {},
  isCollapsed = false,
  forceExpanded = false,
  bestMatchId = null
}) => {
  const [internalExpandedMenuId, setInternalExpandedMenuId] = useState(null);
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const [flyoutPos, setFlyoutPos] = useState({
    left: 0,
    top: 0,
    openUp: false,
    maxHeight: undefined
  });
  const liRef = useRef(null);
  const flyoutRef = useRef(null);
  const closeTimer = useRef(null);
  const { pathname } = useLocation();
  const pathnameParts = pathname?.split('/')?.filter(Boolean);
  const activeMenuPath = pathnameParts[0] ?? '';

  const isRootMenu = level === ROOT_MENU_LEVEL;
  const isExpanded =
    forceExpanded || expandedMenuId?.toString() === menu?.id?.toString();
  const isPathMatched = activeMenuPath === menu?.frontendRoute;
  const hasChildMenus = Boolean(menu?.children?.length);
  const isSearchMatch =
    bestMatchId !== null &&
    bestMatchId !== undefined &&
    menu?.id?.toString() === bestMatchId?.toString();

  // In the collapsed rail, root items with children reveal their submenu as a
  // fixed-positioned flyout on hover. `position: fixed` escapes the scroll
  // container's overflow-hidden clip, while keeping the <ul> a DOM child of the
  // <li> so the existing .metismenu styles still apply to it.
  const useFlyout = isCollapsed && isRootMenu && hasChildMenus;

  const openFlyout = () => {
    if (!useFlyout) return;
    clearTimeout(closeTimer.current);
    const rect = liRef.current?.getBoundingClientRect();
    if (rect) {
      const MARGIN = 8;
      const vh = window.innerHeight;
      const rootFont =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const headerBottom = 5 * rootFont; // fixed header is 5rem tall — don't cover it
      const spaceBelow = vh - rect.top - MARGIN; // opening downward from icon top
      const spaceAbove = rect.bottom - headerBottom - MARGIN; // opening upward, stopping at the header
      const openUp = spaceBelow < spaceAbove;
      setFlyoutPos({
        left: rect.right,
        openUp,
        top: openUp ? undefined : rect.top,
        bottom: openUp ? vh - rect.bottom : undefined,
        // Cap to the available side so it never runs off-screen or over the
        // header; the popup scrolls internally if the submenu is taller.
        maxHeight: Math.max(openUp ? spaceAbove : spaceBelow, 120)
      });
    }
    setFlyoutOpen(true);
  };
  const scheduleCloseFlyout = () => {
    if (!useFlyout) return;
    closeTimer.current = setTimeout(
      () => setFlyoutOpen(false),
      FLYOUT_CLOSE_DELAY
    );
  };
  const cancelCloseFlyout = () => clearTimeout(closeTimer.current);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Keep wheel scrolling inside the flyout. It's a DOM descendant of the
  // PerfectScrollbar container, whose NATIVE wheel listener would otherwise
  // hijack the wheel and scroll the parent rail. A React onWheel can't stop that
  // (PS's listener fires during native bubbling, before React's delegated events),
  // so attach a native listener here that stops propagation — default scroll on
  // the flyout still runs.
  
  useEffect(() => {
    const el = flyoutRef.current;
    if (!flyoutOpen || !el) return undefined;
    const stopWheel = (e) => e.stopPropagation();
    el.addEventListener('wheel', stopWheel, { passive: true });
    return () => el.removeEventListener('wheel', stopWheel);
  }, [flyoutOpen]);

  const handleMenuExpansion = () => {
    // In the collapsed rail the submenu is a hover flyout, so a parent click
    // shouldn't toggle inline expansion.
    if (hasChildMenus && !isCollapsed) {
      setExpandedMenuId((prevMenuId) =>
        prevMenuId === menu?.id ? '' : menu?.id
      );
    }
  };

  const childItems = menu?.children?.map((subMenu) => (
    <SideBarMenuItem
      key={subMenu.frontendRoute + subMenu.id}
      menu={subMenu}
      level={level + 1}
      expandedMenuId={internalExpandedMenuId}
      setExpandedMenuId={setInternalExpandedMenuId}
      forceExpanded={forceExpanded}
      bestMatchId={bestMatchId}
    />
  ));

  return (
    <li
      ref={liRef}
      className={`${isExpanded ? 'mm-active' : ''}`}
      onMouseEnter={useFlyout ? openFlyout : undefined}
      onMouseLeave={useFlyout ? scheduleCloseFlyout : undefined}>
      <NavLink
        to={hasChildMenus ? '#' : menu?.frontendRoute || ''}
        className={`menu-link ${hasChildMenus ? 'has-arrow' : ''} ${isRootMenu ? 'root-menu' : ''} ${!hasChildMenus && isPathMatched ? 'active-link' : ''} ${isSearchMatch ? 'search-match' : ''}`}
        onClick={hasChildMenus ? handleMenuExpansion : undefined}>
        {/* Same [icon][name][expand icon] layout at every depth. Non-leaf
            items (root or nested) get the same icon a root/parent menu
            would; a leaf gets a distinct, smaller bullet icon instead so the
            two are visually distinguishable regardless of nesting. */}
        <i
          className={`material-icons menu-item-icon ${
            !isRootMenu && !hasChildMenus ? 'menu-item-icon--leaf' : ''
          }`}>
          {isRootMenu || hasChildMenus
            ? menu?.icon || 'token'
            : 'fiber_manual_record'}
        </i>
        <span className={`menu-item-label ${isRootMenu ? 'nav-text' : ''}`}>
          {menu?.name}
        </span>

        {/* Collapsed rail shows children via the hover flyout instead, so
            the expand/collapse indicator only makes sense when expandable
            inline. Dedicated icons, not a rotated CSS border-triangle or a
            Material Icons ligature glyph (both were unreliable here). */}
        {hasChildMenus && !isCollapsed && (
          <span className="menu-expand-icon" aria-hidden="true">
            {isExpanded ? (
              <MdArrowDropDown className="menu-expand-svg" size="1.25em" />
            ) : (
              <MdArrowRight className="menu-expand-svg" size="1.25em" />
            )}
          </span>
        )}
      </NavLink>

      {/* Expanded sidebar / overlay: normal inline collapse.
          No `p-0` on Collapse - Bootstrap's `.p-0` utility is `padding: 0
          !important`, which unconditionally overrides the nested <ul>'s own
          per-depth left padding (see _sidebar-global.scss's `ul { padding:
          ... }`) regardless of selector specificity - the depth indent
          silently did nothing with it present. */}
      {hasChildMenus && !isCollapsed && (
        <Collapse in={isExpanded} mountOnEnter unmountOnExit>
          <ul>{childItems}</ul>
        </Collapse>
      )}

      {/* Collapsed rail: fixed-positioned hover flyout (escapes the scroll clip) */}
      {useFlyout && flyoutOpen && (
        <ul
          ref={flyoutRef}
          className="mm-collapsed-flyout"
          style={{
            position: 'fixed',
            left: flyoutPos.left,
            // Set BOTH top and bottom (one to auto) so the inherited `top: 0`
            // from the collapsed `& > ul` rule can't stretch the popup's height.
            top: flyoutPos.openUp ? 'auto' : flyoutPos.top,
            bottom: flyoutPos.openUp ? flyoutPos.bottom : 'auto',
            maxHeight: flyoutPos.maxHeight,
            display: 'block',
            zIndex: 9999,
            minWidth: '13rem'
          }}
          onMouseEnter={cancelCloseFlyout}
          onMouseLeave={scheduleCloseFlyout}>
          {childItems}
        </ul>
      )}
    </li>
  );
};

export default SideBarMenuItem;
