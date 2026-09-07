import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BsMoonStarsFill, BsSunFill } from 'react-icons/bs';
import { MdApps, MdClose, MdMenu } from 'react-icons/md';

import { useBranchContext } from '../../../accounting/context/BranchProvider';
import { useMenuContext } from '../../../context/MenuProvider';
import { ThemeContext } from '../../../context/ThemeContext';
import { useUserContext } from '../../../context/UserProvider';
import { convertToTitleCase } from '../../../utilities/helperUtils';
// Notification bell is intentionally left mounted-but-commented, exactly as it
// was in the old Header.jsx — enabling it here would be a behaviour change.
// import NotificationToggle from '../NavigationPanels/NotificationToggle';
import ProfileMenu from '../NavigationPanels/ProfileMenu';
import OdooAppGrid from './OdooAppGrid';
import OdooMenuDropdown, { MenuItems } from './OdooMenuDropdown';

const NAVBAR_COLLAPSE_WIDTH = 1024;

const MENU_SKELETON_WIDTHS = [72, 58, 84, 64];

const NavbarMenuSkeleton = () => (
  <div className="odoo-navbar-menus placeholder-glow" aria-hidden="true">
    {MENU_SKELETON_WIDTHS.map((w) => (
      <span
        key={w}
        className="placeholder rounded odoo-navbar-menu-skeleton"
        style={{ width: `${w}px` }}
      />
    ))}
  </div>
);

const OdooNavbar = () => {
  const navigate = useNavigate();
  const {
    moduleData,
    moduleLoading,
    submoduleData,
    submoduleLoading,
    menuData,
    menuLoading,
    selectedModuleId,
    selectedSubmoduleId,
    selectedRootMenuId,
    setSelectedRootMenuId
  } = useMenuContext() ?? {};

  const { activeBranch } = useBranchContext();
  const { companyInfo } = useUserContext();
  const { selectedTheme, toggleTheme, windowWidth } = useContext(ThemeContext);

  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);
  // Same skeleton gate the sidebar used — the whole module→submodule→menu
  // query chain, not just the first leg.
  const isMenuLoading = moduleLoading || submoduleLoading || menuLoading;

  const [showAppGrid, setShowAppGrid] = useState(false);
  const [showMobileMenus, setShowMobileMenus] = useState(false);

  const width =
    windowWidth || (typeof window !== 'undefined' ? window.innerWidth : 0);
  const isCollapsed = width > 0 && width < NAVBAR_COLLAPSE_WIDTH;

  useEffect(() => {
    if (!isCollapsed) setShowMobileMenus(false);
  }, [isCollapsed]);

  // Alt+H opens the home menu (Odoo's shortcut).
  const toggleAppGrid = useCallback(() => setShowAppGrid((prev) => !prev), []);
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey && (event.key === 'h' || event.key === 'H')) {
        event.preventDefault();
        toggleAppGrid();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [toggleAppGrid]);

  const appName = useMemo(() => {
    const submodule = (submoduleData ?? []).find(
      (item) => `${item?.id}` === `${selectedSubmoduleId}`
    );
    if (submodule?.name) return convertToTitleCase(submodule.name);
    const module = (moduleData ?? []).find(
      (item) => `${item?.id}` === `${selectedModuleId}`
    );
    return module?.name ? convertToTitleCase(module.name) : 'USB-Matrix';
  }, [moduleData, submoduleData, selectedModuleId, selectedSubmoduleId]);

  const rootMenus = menuData ?? [];

  const closeMobileMenus = useCallback(() => setShowMobileMenus(false), []);

  // Tray navigation: go to the leaf's route and let MenuProvider's own
  // findRootIdForRoute effect resolve which root branch is active (works at
  // any nesting depth — the tray flattens no hierarchy, it recurses).
  const navigateFromTray = useCallback(
    (target) => {
      setShowMobileMenus(false);
      navigate(`/${(target?.frontendRoute ?? '').replace(/^\/+/, '')}`);
    },
    [navigate]
  );

  return (
    <>
      <header className="odoo-navbar">
        <div className="odoo-navbar-left">
          <button
            type="button"
            className="odoo-icon-btn odoo-navbar-apps"
            onClick={toggleAppGrid}
            aria-label="Home menu"
            aria-expanded={showAppGrid}
            title="Home menu (Alt+H)">
            <MdApps size="1.4em" />
          </button>

          <Link to="/" className="odoo-navbar-brand" title={appName}>
            {appName}
          </Link>

          {isCollapsed ? (
            <button
              type="button"
              className="odoo-icon-btn odoo-navbar-burger"
              onClick={() => setShowMobileMenus((prev) => !prev)}
              aria-label={showMobileMenus ? 'Close menu' : 'Open menu'}
              aria-expanded={showMobileMenus}
              title={showMobileMenus ? 'Close menu' : 'Open menu'}>
              {showMobileMenus ? <MdClose size="1.35em" /> : <MdMenu size="1.35em" />}
            </button>
          ) : isMenuLoading && !rootMenus.length ? (
            <NavbarMenuSkeleton />
          ) : (
            <nav className="odoo-navbar-menus" aria-label="Module menu">
              {rootMenus.map((menu) => (
                <OdooMenuDropdown
                  key={`${menu?.id}-${menu?.frontendRoute ?? ''}`}
                  menu={menu}
                  isActive={`${menu?.id}` === `${selectedRootMenuId}`}
                  onSelectRoot={setSelectedRootMenuId}
                />
              ))}
            </nav>
          )}
        </div>

        <ul className="odoo-navbar-systray navbar-nav">
          {isMultiBranch && (
            <li className="odoo-systray-branch d-none d-md-flex">
              <span className="odoo-systray-branch-name">
                {activeBranch?.branchName || '...'}
              </span>
              <span className="odoo-systray-branch-currency branch-currency-code">
                {activeBranch?.currencyCode ?? 'N/A'}
              </span>
            </li>
          )}

          <li>
            <button
              type="button"
              className="odoo-icon-btn"
              onClick={toggleTheme}
              aria-label={
                selectedTheme === 'dark' ? 'Go to Light Mode' : 'Go to Dark Mode'
              }
              title={
                selectedTheme === 'dark' ? 'Go to Light Mode' : 'Go to Dark Mode'
              }>
              {/* No `size` prop on purpose: react-icons defaults to 1em, so
                  both glyphs follow the single systray svg font-size rule in
                  _odoo-navbar.scss and stay equal to the profile icon. The
                  previous 1.05em/1em pair also disagreed with each other, so
                  the icon changed size when toggling light/dark. */}
              {selectedTheme === 'dark' ? <BsSunFill /> : <BsMoonStarsFill />}
            </button>
          </li>

          {/* Notification — wired for future use, disabled exactly as before */}
          {/* <NotificationToggle /> */}

          <ProfileMenu />
        </ul>
      </header>

      {isCollapsed && showMobileMenus && (
        <>
          <button
            type="button"
            className="odoo-navbar-backdrop"
            aria-label="Close menu"
            onClick={closeMobileMenus}
          />
          <nav className="odoo-navbar-tray" aria-label="Module menu">
            {isMenuLoading && !rootMenus.length ? (
              <div className="placeholder-glow p-3">
                {MENU_SKELETON_WIDTHS.map((w) => (
                  <span
                    key={w}
                    className="placeholder rounded d-block mb-2"
                    style={{ width: `${w}%`, height: '0.85rem' }}
                  />
                ))}
              </div>
            ) : (
              <ul className="odoo-dropdown-menu odoo-dropdown-menu--tray" role="menu">
                <MenuItems menus={rootMenus} onNavigate={navigateFromTray} />
              </ul>
            )}
          </nav>
        </>
      )}

      <OdooAppGrid show={showAppGrid} onClose={() => setShowAppGrid(false)} />
    </>
  );
};

export default OdooNavbar;
