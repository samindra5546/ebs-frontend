import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdChevronRight } from 'react-icons/md';

// Recursive dropdown for one root menu of MenuProvider's `menuData` tree.
//
// The tree is depth-unbounded on purpose — the backend really does return
// 3+ levels (see .claude/memory/navigation-responsive-architecture.md) — so
// `MenuItems` recurses through `children` with NO depth cap, exactly like the
// sidebar's `SideBarMenuItem` did. A node with children renders a nested
// flyout; a leaf navigates.

const routeToPath = (frontendRoute) =>
  `/${(frontendRoute ?? '').replace(/^\/+/, '')}`;

const MenuLeaf = ({ menu, onNavigate }) => (
  <li role="none">
    <button
      type="button"
      role="menuitem"
      className="odoo-dropdown-item"
      onClick={() => onNavigate(menu)}>
      {menu?.icon && <i className="material-icons odoo-dropdown-icon">{menu.icon}</i>}
      <span className="odoo-dropdown-label">{menu?.name}</span>
    </button>
  </li>
);

// Hover-intent grace period. The flyout sits flush against the parent item,
// but a cursor crossing the seam can still briefly be over neither box; the
// old sidebar flyout used the same 150ms for exactly this reason.
const HOVER_CLOSE_DELAY_MS = 150;
// Enough room to be usable before we bother flipping sides.
const FLYOUT_MIN_WIDTH = 208; // matches .odoo-dropdown-menu min-width: 13rem
const VIEWPORT_MARGIN = 8;
const MIN_USABLE_HEIGHT = 160;

// Read the navbar height from its own custom property instead of duplicating
// the number here, so a change to `--odoo-navbar-h` can't silently desync.
const navbarBottom = () => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(
    '--odoo-navbar-h'
  );
  return parseFloat(raw) || 46;
};

// EVERY level of this menu — the root dropdown included — must be
// `position: fixed`, so its coordinates have to be MEASURED; no static offset
// can be correct for a fixed element.
//
// Why fixed and not absolute: an absolutely-positioned menu is still clipped
// by an ancestor's `overflow`, and this navbar has three such ancestors —
// `.odoo-navbar-left { overflow: hidden }` (only navbar-tall),
// `.odoo-navbar-menus { overflow-x: auto }` (needed so many root menus can
// scroll horizontally), and, for nested levels, the parent
// `.odoo-dropdown-menu { overflow-y: auto }`. Only `position: fixed` escapes
// all of them. See .claude/memory/css-layout-viewport-gotchas.md items 5, 8.
//
// `placement: 'below'` = root dropdown, hangs under its navbar trigger.
// `placement: 'side'`  = nested flyout, opens beside its parent row.
const computeFixedMenuStyle = (anchorEl, placement) => {
  if (!anchorEl) return null;
  const rect = anchorEl.getBoundingClientRect();
  const isSide = placement === 'side';

  // Horizontal. 'side' opens to the right of the row and flips left when
  // there isn't room; 'below' left-aligns to the trigger and flips to
  // right-aligned instead, so a menu near the right edge stays on screen.
  const roomRight =
    window.innerWidth - (isSide ? rect.right : rect.left) - VIEWPORT_MARGIN;
  const flipHorizontally =
    roomRight < FLYOUT_MIN_WIDTH &&
    (isSide ? rect.left : rect.right) > roomRight;
  const horizontal = flipHorizontally
    ? {
        left: 'auto',
        right: Math.max(
          VIEWPORT_MARGIN,
          window.innerWidth - (isSide ? rect.left : rect.right)
        )
      }
    : { left: isSide ? rect.right : rect.left, right: 'auto' };

  // Vertical. Both placements prefer to open downward and flip to
  // bottom-anchored only when downward genuinely doesn't fit — the menu's
  // content is bounded, so "always flip toward more room" would waste space
  // and add a needless scrollbar (the lesson recorded in
  // .claude/memory/batch-voucher-drcr-redesign.md).
  //
  // Clamped to the navbar's bottom edge so a flyout can never ride up over
  // the navbar itself; 'side' subtracts a margin for optical alignment with
  // its parent row, which without the clamp could push it out of view.
  // Both placements clamp to the navbar's bottom edge. 'side' needs it because
  // it subtracts a margin for optical alignment with its parent row, which
  // could otherwise ride up over the navbar. 'below' needs it because the
  // navbar trigger is only ~23px tall and vertically centred, so `rect.bottom`
  // sits ~10px ABOVE the navbar's own bottom edge — hanging the menu there
  // overlapped the navbar instead of dropping from it, as Odoo does.
  const topEdge = isSide
    ? Math.max(navbarBottom(), rect.top - VIEWPORT_MARGIN)
    : Math.max(navbarBottom(), rect.bottom) + 2;
  const spaceBelow = window.innerHeight - topEdge - VIEWPORT_MARGIN;
  const spaceAbove = (isSide ? rect.bottom : rect.top) - navbarBottom() - VIEWPORT_MARGIN;
  const anchorBottom = spaceBelow < MIN_USABLE_HEIGHT && spaceAbove > spaceBelow;

  // CRITICAL: set BOTH `top` and `bottom`, with the unused one forced to
  // 'auto'. Leaving one unset lets an inherited value apply, giving the fixed
  // element both edges and stretching its height across the whole range.
  // See .claude/memory/navigation-responsive-architecture.md.
  const vertical = anchorBottom
    ? {
        top: 'auto',
        bottom: Math.max(
          VIEWPORT_MARGIN,
          window.innerHeight - (isSide ? rect.bottom : rect.top)
        ),
        maxHeight: Math.max(MIN_USABLE_HEIGHT, spaceAbove)
      }
    : {
        top: topEdge,
        bottom: 'auto',
        maxHeight: Math.max(MIN_USABLE_HEIGHT, spaceBelow)
      };

  return { ...horizontal, ...vertical };
};

// Shared open/close + measured-position state for one fixed menu layer, so
// the root dropdown and the nested flyouts use ONE implementation rather than
// two drifting copies.
const useFixedMenu = (placement) => {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState(null);
  const anchorRef = useRef(null);
  const closeTimerRef = useRef(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const measure = useCallback(
    () => setStyle(computeFixedMenuStyle(anchorRef.current, placement)),
    [placement]
  );

  const openMenu = useCallback(() => {
    cancelScheduledClose();
    measure();
    setOpen(true);
  }, [cancelScheduledClose, measure]);

  const closeMenu = useCallback(() => {
    cancelScheduledClose();
    setOpen(false);
  }, [cancelScheduledClose]);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(
      () => setOpen(false),
      HOVER_CLOSE_DELAY_MS
    );
  }, [cancelScheduledClose]);

  // A pending timer must never fire into an unmounted component.
  useEffect(() => cancelScheduledClose, [cancelScheduledClose]);

  // A fixed element keeps its viewport coordinates while its anchor moves, so
  // re-measure on resize and on scroll from ANY ancestor — `capture: true` is
  // required because `.odoo-navbar-menus` scrolls horizontally and its scroll
  // events don't reach window in the bubble phase.
  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, measure]);

  return {
    open,
    style,
    anchorRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  };
};

const MenuBranch = ({ menu, onNavigate }) => {
  const {
    open,
    style,
    anchorRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  } = useFixedMenu('side');

  return (
    <li
      role="none"
      ref={anchorRef}
      className="odoo-dropdown-branch"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}>
      <button
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={open}
        className="odoo-dropdown-item odoo-dropdown-item--branch"
        onClick={() => (open ? closeMenu() : openMenu())}>
        {menu?.icon && <i className="material-icons odoo-dropdown-icon">{menu.icon}</i>}
        <span className="odoo-dropdown-label">{menu?.name}</span>
        <MdChevronRight className="odoo-dropdown-caret" size="1.15em" />
      </button>
      {open && (
        <ul
          className="odoo-dropdown-menu odoo-dropdown-menu--nested"
          role="menu"
          style={style ?? undefined}
          onMouseEnter={cancelScheduledClose}
          onMouseLeave={scheduleClose}>
          <MenuItems menus={menu?.children} onNavigate={onNavigate} />
        </ul>
      )}
    </li>
  );
};

// Exported so the app grid / burger tray can reuse the same recursion.
export const MenuItems = ({ menus = [], onNavigate }) =>
  (menus ?? []).map((menu) =>
    menu?.children?.length ? (
      <MenuBranch
        key={`${menu?.id}-${menu?.frontendRoute ?? ''}`}
        menu={menu}
        onNavigate={onNavigate}
      />
    ) : (
      <MenuLeaf
        key={`${menu?.id}-${menu?.frontendRoute ?? ''}`}
        menu={menu}
        onNavigate={onNavigate}
      />
    )
  );

const OdooMenuDropdown = ({ menu, isActive, onSelectRoot }) => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const {
    open,
    style,
    anchorRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  } = useFixedMenu('below');

  useEffect(() => {
    if (!open) return undefined;
    const onDocumentPointerDown = (event) => {
      // The menu is `position: fixed` and therefore NOT inside `wrapperRef`'s
      // box, but it IS still a DOM descendant, so `contains` covers both the
      // trigger and the menu. Checking the rect instead would misfire.
      if (!wrapperRef.current?.contains(event.target)) closeMenu();
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeMenu();
    };
    document.addEventListener('mousedown', onDocumentPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocumentPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeMenu]);

  const handleNavigate = (target) => {
    closeMenu();
    // Keep MenuProvider's notion of the active root branch in sync — same
    // setter the sidebar used, so root resolution behaviour is unchanged.
    onSelectRoot?.(menu?.id);
    navigate(routeToPath(target?.frontendRoute));
  };

  const hasChildren = !!menu?.children?.length;

  if (!hasChildren) {
    return (
      <button
        type="button"
        className={`odoo-navbar-menu${isActive ? ' odoo-navbar-menu--active' : ''}`}
        onClick={() => handleNavigate(menu)}>
        {menu?.name}
      </button>
    );
  }

  return (
    <div
      className="odoo-navbar-menu-wrapper"
      ref={wrapperRef}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}>
      <button
        type="button"
        ref={anchorRef}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`odoo-navbar-menu${isActive ? ' odoo-navbar-menu--active' : ''}`}
        onClick={() => (open ? closeMenu() : openMenu())}>
        {menu?.name}
      </button>
      {open && (
        <ul
          className="odoo-dropdown-menu odoo-dropdown-menu--root"
          role="menu"
          style={style ?? undefined}
          onMouseEnter={cancelScheduledClose}
          onMouseLeave={scheduleClose}>
          <MenuItems menus={menu?.children} onNavigate={handleNavigate} />
        </ul>
      )}
    </div>
  );
};

export default OdooMenuDropdown;
