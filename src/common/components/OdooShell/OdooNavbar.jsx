// --- third-party packages ---
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BsMoonStarsFill, BsSunFill } from 'react-icons/bs';
import { MdApps, MdClose, MdMenu, MdSearch } from 'react-icons/md';
import { Link, useLocation, useNavigate } from 'react-router-dom';

// --- other modules ---
import NotificationBell from '@/common/notifications/NotificationBell';
import { useMenuContext } from '@/context/MenuProvider';
import { ThemeContext } from '@/context/ThemeContext';
import { useUserContext } from '@/context/UserProvider';
import { convertToTitleCase } from '@/utilities/helperUtils';
import { slugify } from '@/utilities/testIds';
import { useBranchContext } from '@accounting/context/BranchProvider';

// --- local ---
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';
// 2026-11-10: the old FirstTrip/Firebase bell stays OFF. NotificationToggle
// mounts PushNotificationListener, which asks for browser notification
// permission on every load and, if refused, puts up a modal that cannot be
// closed and blocks the whole app. Replaced by NotificationBell (SignalR) - see
// src/common/notifications/notificationConfig.js.
// import NotificationToggle from '../NavigationPanels/NotificationToggle';
import ProfileMenu from '../NavigationPanels/ProfileMenu';
import OdooAppGrid, { colorForIndex, iconForName } from './OdooAppGrid';
import OdooMenuDropdown, { MenuItems } from './OdooMenuDropdown';
import OdooMenuSearch, {
  isMenuSearchShortcut,
  MENU_SEARCH_SHORTCUT_LABEL
} from './OdooMenuSearch';

const NAVBAR_COLLAPSE_WIDTH = 1024;

// Up to this many submodules show as a segmented toggle; more than that falls
// back to the dropdown, which a toggle that wide would squeeze the root menus.
const SUBMODULE_TOGGLE_MAX = 3;

const MENU_SKELETON_WIDTHS = [72, 58, 84, 64];

// Rendered twice — in the systray (md and up) and at the top of the burger
// tray (below md) — so `testIdPrefix` keeps the two sets of e2e hooks apart.
// `asToggle` picks the segmented toggle; otherwise it is the dropdown (more
// than SUBMODULE_TOGGLE_MAX submodules, or the list is still loading).
const SubmoduleSwitcher = ({
  submodules,
  isLoading,
  selectedId,
  onChange,
  asToggle,
  testIdPrefix,
  block = false,
  selectClassName
}) =>
  asToggle ? (
    <div
      className={`odoo-submodule-toggle${
        block ? ' odoo-submodule-toggle--block' : ''
      }`}
      role="group"
      aria-label="Submodule">
      {submodules.map((item) => {
        const isSelected = `${item?.id}` === `${selectedId}`;
        const label = convertToTitleCase(item?.name);
        return (
          <button
            key={item?.id}
            type="button"
            className={`odoo-submodule-toggle-btn${
              isSelected ? ' is-selected' : ''
            }`}
            aria-pressed={isSelected}
            title={label}
            data-testid={`${testIdPrefix}-${slugify(item?.name)}`}
            onClick={() => onChange(item?.id)}>
            {label}
          </button>
        );
      })}
    </div>
  ) : (
    <ReactSelectInput
      className={selectClassName}
      options={submodules}
      isLoading={isLoading}
      onChange={onChange}
      value={selectedId}
    />
  );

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
  const { pathname } = useLocation();
  const {
    moduleData,
    moduleLoading,
    submoduleData,
    submoduleLoading,
    menuData,
    menuLoading,
    selectedModuleId,
    selectedSubmoduleId,
    setSelectedSubmoduleId,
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
  const [showMenuSearch, setShowMenuSearch] = useState(false);

  const width =
    windowWidth || (typeof window !== 'undefined' ? window.innerWidth : 0);
  const isCollapsed = width > 0 && width < NAVBAR_COLLAPSE_WIDTH;

  useEffect(() => {
    if (!isCollapsed) setShowMobileMenus(false);
  }, [isCollapsed]);

  // Close any open navbar overlay whenever the route changes. The home-menu
  // grid hosts ProfileMenu (reused from the systray — see OdooAppGrid.jsx),
  // whose "User Profile"/"Logout" items are plain route links with no
  // knowledge of the overlay's own open/close state, so they can't call
  // `onClose` themselves; and OdooMenuSearch's own result click already
  // calls `onClose` directly, so this is redundant-but-harmless there. Same
  // for module selection (`OdooAppGrid`'s `pickModule`).
  useEffect(() => {
    setShowAppGrid(false);
    setShowMenuSearch(false);
  }, [pathname]);

  // Alt+H opens the home menu (Odoo's shortcut).
  const toggleAppGrid = useCallback(() => setShowAppGrid((prev) => !prev), []);
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey && (event.key === 'h' || event.key === 'H')) {
        event.preventDefault();
        toggleAppGrid();
      }
      if (isMenuSearchShortcut(event)) {
        event.preventDefault();
        setShowMenuSearch((prev) => !prev);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [toggleAppGrid]);

  // The brand names the MODULE. The submodule is already visible in the
  // systray (toggle or dropdown), so naming it here too would repeat it.
  // Icon and tint come from the module's position in `moduleData`, the same
  // inputs the home-menu grid uses, so the two always match.
  const brand = useMemo(() => {
    const modules = moduleData ?? [];
    const index = modules.findIndex(
      (item) => `${item?.id}` === `${selectedModuleId}`
    );
    const module = modules[index];
    if (!module?.name) return { name: 'USB-Matrix', Icon: null, color: null };
    return {
      name: convertToTitleCase(module.name),
      Icon: iconForName(module.name, index),
      color: colorForIndex(index)
    };
  }, [moduleData, selectedModuleId]);

  const submodules = submoduleData ?? [];
  const showSubmoduleToggle =
    submodules.length > 0 && submodules.length <= SUBMODULE_TOGGLE_MAX;

  const rootMenus = menuData ?? [];

  const closeMobileMenus = useCallback(() => setShowMobileMenus(false), []);

  // Same navigate('/') + setter idiom the old Header.jsx and OdooAppGrid use
  // for module/submodule switching — MenuProvider's own query cascade
  // (module -> submodule -> menu) reacts to the id change and refetches
  // menuData automatically, no manual invalidation needed here.
  const handleSubmoduleChange = useCallback(
    (id) => {
      // Re-picking the current submodule would still bounce the user to the
      // dashboard; the toggle makes that one click away, so ignore it.
      if (`${id}` === `${selectedSubmoduleId}`) return;
      navigate('/');
      setSelectedSubmoduleId?.(id);
    },
    [navigate, selectedSubmoduleId, setSelectedSubmoduleId]
  );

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
      <header className="odoo-navbar" data-testid="navbar">
        <div className="odoo-navbar-left">
          <button
            type="button"
            className="odoo-icon-btn odoo-navbar-apps"
            data-testid="nav-app-grid-toggle"
            onClick={toggleAppGrid}
            aria-label="Home menu"
            aria-expanded={showAppGrid}
            title="Home menu (Alt+H)">
            <MdApps size="1.4em" />
          </button>

          <Link
            to="/"
            className="odoo-navbar-brand"
            title={brand.name}
            data-testid="nav-home">
            {brand.Icon && (
              <span
                className={`odoo-navbar-brand-icon odoo-app-tile-icon--${brand.color}`}
                aria-hidden="true">
                <brand.Icon />
              </span>
            )}
            <span className="odoo-navbar-brand-name">{brand.name}</span>
          </Link>
          <span className="odoo-navbar-divider" aria-hidden="true" />

          {isCollapsed ? (
            <button
              type="button"
              className="odoo-icon-btn odoo-navbar-burger"
              data-testid="nav-burger"
              onClick={() => setShowMobileMenus((prev) => !prev)}
              aria-label={showMobileMenus ? 'Close menu' : 'Open menu'}
              aria-expanded={showMobileMenus}
              title={showMobileMenus ? 'Close menu' : 'Open menu'}>
              {showMobileMenus ? (
                <MdClose size="1.35em" />
              ) : (
                <MdMenu size="1.35em" />
              )}
            </button>
          ) : isMenuLoading && !rootMenus.length ? (
            <NavbarMenuSkeleton />
          ) : (
            <nav
              className="odoo-navbar-menus"
              aria-label="Module menu"
              data-testid="nav-menus">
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
          {/* Submodule picker. Module is picked from the home-menu app grid
              (OdooAppGrid.jsx) only now; submodule selection lives here
              instead, to the left of the branch/currency chip. Hidden below
              `md` to match the branch chip beside it — phones get the same
              switcher at the top of the burger tray instead. */}
          <li
            className={`odoo-systray-submodule d-none d-md-flex${
              showSubmoduleToggle ? ' odoo-systray-submodule--toggle' : ''
            }`}
            data-testid="nav-submodule">
            <SubmoduleSwitcher
              submodules={submodules}
              isLoading={submoduleLoading}
              selectedId={selectedSubmoduleId}
              onChange={handleSubmoduleChange}
              asToggle={showSubmoduleToggle}
              testIdPrefix="nav-submodule"
              selectClassName="odoo-systray-submodule-select"
            />
          </li>

          {/* Global menu search — after the submodule picker, before the
              branch/currency chip, per spec. Searches every menu the user
              is authorized for across ALL modules/submodules at once (see
              OdooMenuSearch.jsx), not just the currently selected one. */}
          <li>
            <button
              type="button"
              className="odoo-icon-btn odoo-menu-search-trigger"
              onClick={() => setShowMenuSearch(true)}
              data-testid="nav-menu-search"
              aria-label="Search menus"
              title={`Search menus (${MENU_SEARCH_SHORTCUT_LABEL})`}>
              <MdSearch size="1.15em" />
              <kbd className="odoo-menu-search-trigger-kbd d-none d-lg-inline-flex">
                {MENU_SEARCH_SHORTCUT_LABEL.replace('+', ' ')}
              </kbd>
            </button>
          </li>

          {isMultiBranch && (
            <li
              className="odoo-systray-branch d-none d-md-flex"
              data-testid="nav-branch">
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
              data-testid="nav-theme-toggle"
              aria-label={
                selectedTheme === 'dark'
                  ? 'Go to Light Mode'
                  : 'Go to Dark Mode'
              }
              title={
                selectedTheme === 'dark'
                  ? 'Go to Light Mode'
                  : 'Go to Dark Mode'
              }>
              {/* No `size` prop on purpose: react-icons defaults to 1em, so
                  both glyphs follow the single systray svg font-size rule in
                  _odoo-navbar.scss and stay equal to the profile icon. The
                  previous 1.05em/1em pair also disagreed with each other, so
                  the icon changed size when toggling light/dark. */}
              {selectedTheme === 'dark' ? <BsSunFill /> : <BsMoonStarsFill />}
            </button>
          </li>

          {/* Renders nothing until notifications are enabled (or in dev, with
              sample data) - see notificationConfig.js. */}
          <NotificationBell />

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
          <nav
            className="odoo-navbar-tray"
            aria-label="Module menu"
            data-testid="nav-tray">
            {/* Phones only: the systray switcher is hidden below `md`. From
                `md` up to the 1024px collapse that one is visible, so this
                one hides rather than show the same control twice. Switching
                keeps the tray open, so the new submodule's menus appear in
                place. */}
            {(submodules.length > 0 || submoduleLoading) && (
              <div
                className="odoo-navbar-tray-submodule d-md-none"
                data-testid="nav-tray-submodule">
                <span className="odoo-navbar-tray-label">Submodule</span>
                <SubmoduleSwitcher
                  submodules={submodules}
                  isLoading={submoduleLoading}
                  selectedId={selectedSubmoduleId}
                  onChange={handleSubmoduleChange}
                  asToggle={showSubmoduleToggle}
                  testIdPrefix="nav-tray-submodule"
                  selectClassName="w-100"
                  block
                />
              </div>
            )}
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
              <ul
                className="odoo-dropdown-menu odoo-dropdown-menu--tray"
                role="menu">
                <MenuItems menus={rootMenus} onNavigate={navigateFromTray} />
              </ul>
            )}
          </nav>
        </>
      )}

      <OdooAppGrid show={showAppGrid} onClose={() => setShowAppGrid(false)} />
      <OdooMenuSearch
        show={showMenuSearch}
        onClose={() => setShowMenuSearch(false)}
      />
    </>
  );
};

export default OdooNavbar;
