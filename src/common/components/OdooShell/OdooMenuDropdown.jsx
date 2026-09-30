// --- third-party packages ---
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MdChevronRight } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- other modules ---
import { slugify } from '@/utilities/testIds';

// Recursive dropdown for one root menu of MenuProvider's `menuData` tree.
//
// The tree is depth-unbounded on purpose — the backend really does return
// 3+ levels (see .claude/memory/navigation-responsive-architecture.md) — so
// `MenuItems` recurses through `children` with NO depth cap, exactly like the
// sidebar's `SideBarMenuItem` did. A node with children renders a nested
// flyout; a leaf navigates.

const routeToPath = (frontendRoute) =>
  `/${(frontendRoute ?? '').replace(/^\/+/, '')}`;

// e2e ids. A leaf is keyed by its route, which is defined in code and so
// identical in every environment. A branch has no route of its own, so it
// falls back to its name (backend menu config). Menu ids are GUIDs and
// differ per environment, so they are never used.
const leafTestId = (menu) => `nav-item-${slugify(menu?.frontendRoute)}`;
const branchTestId = (menu) => `nav-menu-${slugify(menu?.name)}`;

const MenuLeaf = ({ menu, onNavigate }) => (
  <li role="none">
    <button
      type="button"
      role="menuitem"
      className="odoo-dropdown-item"
      data-testid={leafTestId(menu)}
      onClick={() => onNavigate(menu)}>
      {menu?.icon && (
        <i className="material-icons odoo-dropdown-icon">{menu.icon}</i>
      )}
      <span className="odoo-dropdown-label">{menu?.name}</span>
    </button>
  </li>
);

// Hover-intent grace period. The flyout sits flush against the parent item,
// but a cursor crossing the seam can still briefly be over neither box; the
// old sidebar flyout used the same 150ms for exactly this reason.
const HOVER_CLOSE_DELAY_MS = 150;
// How long a closing menu stays mounted so its exit animation can play. A
// little longer than the CSS exit (100ms in _odoo-navbar.scss) so the unmount
// never cuts it short.
const EXIT_ANIMATION_MS = 140;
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
  const spaceAbove =
    (isSide ? rect.bottom : rect.top) - navbarBottom() - VIEWPORT_MARGIN;
  const anchorBottom =
    spaceBelow < MIN_USABLE_HEIGHT && spaceAbove > spaceBelow;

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

// Sibling coordination. Menus that share a group (all root dropdowns in the
// navbar; all branches within one list) never show two at once: opening one
// closes whichever sibling is still up, instantly, and the newcomer uses a
// short fade instead of the full entrance. That is what makes sliding the
// cursor across the navbar feel like one menu changing content rather than a
// stutter of menus dropping in on top of each other.
const rootMenuGroup = { active: null };

// Shared open/close + measured-position state for one fixed menu layer, so
// the root dropdown and the nested flyouts use ONE implementation rather than
// two drifting copies.
//
// `phase` is 'closed' | 'open' | 'closing'. 'closing' keeps the menu mounted
// for EXIT_ANIMATION_MS so the CSS exit can run before it unmounts.
const useFixedMenu = (placement, group) => {
  const [phase, setPhase] = useState('closed');
  const [switched, setSwitched] = useState(false);
  const [style, setStyle] = useState(null);
  const anchorRef = useRef(null);
  const menuRef = useRef(null);
  const closeTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const phaseRef = useRef('closed');
  phaseRef.current = phase;

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const cancelExit = useCallback(() => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  // Unmount immediately, no exit animation - used for sibling hand-off.
  const closeNow = useCallback(() => {
    cancelScheduledClose();
    cancelExit();
    setPhase('closed');
  }, [cancelScheduledClose, cancelExit]);

  // Stable identity for the group registry.
  const handle = useMemo(() => ({ closeNow }), [closeNow]);

  const releaseGroup = useCallback(() => {
    if (group && group.active === handle) group.active = null;
  }, [group, handle]);

  const measure = useCallback(
    () => setStyle(computeFixedMenuStyle(anchorRef.current, placement)),
    [placement]
  );

  const openMenu = useCallback(() => {
    cancelScheduledClose();
    cancelExit();
    // Re-entering a menu that is mid-exit counts as a hand-off too: a full
    // entrance from opacity 0 would visibly blink.
    let handoff = phaseRef.current === 'closing';
    if (group) {
      if (group.active && group.active !== handle) {
        group.active.closeNow();
        handoff = true;
      }
      group.active = handle;
    }
    measure();
    setSwitched(handoff);
    setPhase('open');
  }, [cancelScheduledClose, cancelExit, group, handle, measure]);

  const closeMenu = useCallback(() => {
    cancelScheduledClose();
    releaseGroup();
    if (phaseRef.current === 'closed') return;
    // Where motion is switched off (the burger tray's inline submenus, or
    // prefers-reduced-motion) there is no exit to wait for, so don't make
    // the collapse lag behind the click. The ENTRANCE animation-name is
    // still on the element at this point, which is what tells us.
    const el = menuRef.current;
    const animates = !!el && getComputedStyle(el).animationName !== 'none';
    if (!animates) {
      closeNow();
      return;
    }
    setPhase('closing');
    cancelExit();
    exitTimerRef.current = setTimeout(() => {
      exitTimerRef.current = null;
      setPhase('closed');
    }, EXIT_ANIMATION_MS);
  }, [cancelScheduledClose, cancelExit, closeNow, releaseGroup]);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      closeMenu();
    }, HOVER_CLOSE_DELAY_MS);
  }, [cancelScheduledClose, closeMenu]);

  // A pending timer must never fire into an unmounted component, and an
  // unmounted menu must not stay registered as its group's open sibling.
  useEffect(
    () => () => {
      cancelScheduledClose();
      cancelExit();
      releaseGroup();
    },
    [cancelScheduledClose, cancelExit, releaseGroup]
  );

  const open = phase === 'open';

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

  let motionClass = 'is-opening';
  if (phase === 'closing') motionClass = 'is-closing';
  else if (switched) motionClass = 'is-switching';

  return {
    open,
    rendered: phase !== 'closed',
    motionClass,
    style,
    anchorRef,
    menuRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  };
};

const MenuBranch = ({ menu, onNavigate, group }) => {
  const {
    open,
    rendered,
    motionClass,
    style,
    anchorRef,
    menuRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  } = useFixedMenu('side', group);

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
        data-testid={branchTestId(menu)}
        onClick={() => (open ? closeMenu() : openMenu())}>
        {menu?.icon && (
          <i className="material-icons odoo-dropdown-icon">{menu.icon}</i>
        )}
        <span className="odoo-dropdown-label">{menu?.name}</span>
        <MdChevronRight className="odoo-dropdown-caret" size="1.15em" />
      </button>
      {rendered && (
        <ul
          ref={menuRef}
          className={`odoo-dropdown-menu odoo-dropdown-menu--nested ${motionClass}`}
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
export const MenuItems = ({ menus = [], onNavigate }) => {
  // One group per list, so sibling branches hand off to each other.
  const groupRef = useRef({ active: null });

  return (menus ?? []).map((menu) =>
    menu?.children?.length ? (
      <MenuBranch
        key={`${menu?.id}-${menu?.frontendRoute ?? ''}`}
        menu={menu}
        onNavigate={onNavigate}
        group={groupRef.current}
      />
    ) : (
      <MenuLeaf
        key={`${menu?.id}-${menu?.frontendRoute ?? ''}`}
        menu={menu}
        onNavigate={onNavigate}
      />
    )
  );
};

const OdooMenuDropdown = ({ menu, isActive, onSelectRoot }) => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const {
    open,
    rendered,
    motionClass,
    style,
    anchorRef,
    menuRef,
    openMenu,
    closeMenu,
    scheduleClose,
    cancelScheduledClose
  } = useFixedMenu('below', rootMenuGroup);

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
        data-testid={leafTestId(menu)}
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
        data-testid={branchTestId(menu)}
        className={`odoo-navbar-menu${isActive ? ' odoo-navbar-menu--active' : ''}`}
        onClick={() => (open ? closeMenu() : openMenu())}>
        {menu?.name}
      </button>
      {rendered && (
        <ul
          ref={menuRef}
          className={`odoo-dropdown-menu odoo-dropdown-menu--root ${motionClass}`}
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
