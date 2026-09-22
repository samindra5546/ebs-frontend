// --- third-party packages ---
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import { BiSearch } from 'react-icons/bi';
import { BsMoonStarsFill, BsSunFill } from 'react-icons/bs';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useLocation, useNavigate } from 'react-router-dom';

// --- other modules ---
import { useMenuContext } from '@/context/MenuProvider';
import { ThemeContext } from '@/context/ThemeContext';

// --- local ---
import ReactSelectInput from '../CustomInputComponents/ReactSelectInput';
import SideBarMenuItem from './SideBarMenuItem';
// import { useBranchContext } from '@/accounting/context/BranchProvider';

const SKELETON_WIDTHS = [58, 72, 44, 66, 50, 78, 62];

const scoreMatch = (name = '', lowerQuery = '') => {
  const lowerName = name.toLowerCase();
  const matchIndex = lowerName.indexOf(lowerQuery);
  if (matchIndex < 0) return null;
  let tier = 2;
  if (lowerName === lowerQuery) tier = 0;
  else if (matchIndex === 0) tier = 1;
  return [tier, matchIndex, lowerName.length];
};

const isBetterScore = (candidate, current) => {
  if (!current) return true;
  for (let i = 0; i < candidate.length; i += 1) {
    if (candidate[i] !== current[i]) return candidate[i] < current[i];
  }
  return false;
};

// True once the current route is one of the filtered results - i.e. the user
// has already picked something out of the search, so `active-link` marks it
// and the best-match highlight would just be a second, stale one.
const containsRoute = (menus = [], route = '') =>
  Boolean(route) &&
  (menus ?? []).some(
    (menu) =>
      menu?.frontendRoute === route || containsRoute(menu?.children, route)
  );

// Only the single closest leaf gets highlighted - a broad query keeps every
// matching branch visible, but marking them all made the whole tree light up.
const findBestMatchId = (menus = [], lowerQuery = '') => {
  let bestId = null;
  let bestScore = null;

  const walk = (list) => {
    list?.forEach((menu) => {
      if (menu?.children?.length) {
        walk(menu.children);
        return;
      }
      const score = scoreMatch(menu?.name, lowerQuery);
      if (score && isBetterScore(score, bestScore)) {
        bestScore = score;
        bestId = menu?.id;
      }
    });
  };

  walk(menus);
  return bestId;
};

const SidebarMenuSkeleton = ({ toggle }) => (
  <>
    {SKELETON_WIDTHS.map((w, i) =>
      toggle ? (
        <li key={i} style={{ listStyle: 'none' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '0.7rem 0'
            }}>
            <div
              className="placeholder rounded"
              style={{
                width: 22,
                height: 22,
                backgroundColor: 'var(--sidebar-menu-icon)',
                opacity: 0.25
              }}
            />
          </div>
        </li>
      ) : (
        <li key={i} style={{ listStyle: 'none' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.85rem',
              padding: '0.6rem 1.1rem'
            }}>
            <div
              className="placeholder rounded"
              style={{
                width: 22,
                height: 22,
                flexShrink: 0,
                backgroundColor: 'var(--sidebar-menu-icon)',
                opacity: 0.25
              }}
            />
            <div
              className="placeholder rounded"
              style={{
                height: 11,
                width: `${w}%`,
                backgroundColor: 'var(--sidebar-menu-icon)',
                opacity: 0.18
              }}
            />
          </div>
        </li>
      )
    )}
  </>
);

const SideBar = ({ toggle }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const activeMenuPath = pathname?.split('/')?.filter(Boolean)?.[0] ?? '';
  const {
    menuData,
    selectedRootMenuId,
    setSelectedRootMenuId,
    moduleData,
    moduleLoading,
    submoduleData,
    submoduleLoading,
    menuLoading,
    selectedModuleId,
    selectedSubmoduleId,
    setSelectedModuleId,
    setSelectedSubmoduleId
  } = useMenuContext() ?? {};

  const isMenuLoading = moduleLoading || submoduleLoading || menuLoading;
  const { selectedTheme, toggleTheme } = useContext(ThemeContext);

  // Mobile module/submodule switching (header selectors are hidden < 768px)
  const handleModuleChange = (id) => {
    navigate('/');
    setSelectedModuleId?.(id);
  };
  const handleSubmoduleChange = (id) => {
    navigate('/');
    setSelectedSubmoduleId?.(id);
  };

  // const { isMultiBranchModule } = useBranchContext();
  const [searchValue, setSearchValue] = useState('');
  const [isSearchHovered, setIsSearchHovered] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const inputRef = useRef(null);
  const scrollbarRef = useRef(null);

  const showSearchPopout = isSearchHovered || isSearchFocused;

  const filterMenus = (menus, query) => {
    if (!query) return menus;
    const lowerQuery = query.toLowerCase();

    return menus
      .map((menu) => {
        const isLeafMatch =
          menu.isLeaf && menu.name.toLowerCase().includes(lowerQuery);

        const filteredChildren = filterMenus(menu.children || [], query);

        if (isLeafMatch) {
          return { ...menu, children: [] }; // leaf matches directly
        }

        if (filteredChildren.length > 0) {
          return { ...menu, children: filteredChildren }; // keep parent if any leaf children match
        }

        return null;
      })
      .filter(Boolean);
  };

  const filteredMenus = useMemo(
    () => filterMenus(menuData || [], searchValue),
    [menuData, searchValue]
  );

  const isSearching = Boolean(searchValue?.trim());

  const bestMatchId = useMemo(() => {
    if (!isSearching) return null;
    if (containsRoute(filteredMenus, activeMenuPath)) return null;
    return findBestMatchId(filteredMenus, searchValue.trim().toLowerCase());
  }, [activeMenuPath, filteredMenus, isSearching, searchValue]);

  // Update PerfectScrollbar after Collapse animation completes
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollbarRef.current?.updateScroll();
    }, 400);
    return () => clearTimeout(timer);
  }, [selectedRootMenuId, searchValue]);

  return (
    <div
      className="deznav border-right rounded-0"
      style={{ display: 'flex', flexDirection: 'column' }}
      onWheel={(e) => e.stopPropagation()}>
      {/* Mobile-only module/submodule switcher — header selectors are hidden < 768px */}
      <div className="d-md-none px-2 mb-3 d-flex flex-column gap-2">
        <ReactSelectInput
          className="w-100"
          options={moduleData}
          isLoading={moduleLoading}
          onChange={handleModuleChange}
          value={selectedModuleId}
        />
        <ReactSelectInput
          className="w-100"
          options={submoduleData}
          isLoading={submoduleLoading}
          onChange={handleSubmoduleChange}
          value={selectedSubmoduleId}
        />
      </div>

      {!toggle ? (
        <div className="d-flex align-items-center justify-content-center gap-1 px-1 mb-3">
          <div style={{ position: 'relative', width: '80%' }}>
            <input
              type="text"
              className="form-control w-full pr-6"
              style={{ paddingRight: '1.75rem' }}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search"
            />

            {searchValue ? (
              <AiOutlineClose
                onClick={() => setSearchValue('')}
                size={14}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'pointer',
                  color: 'var(--sidebar-search-close)'
                }}
              />
            ) : (
              <BiSearch
                size={20}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  cursor: 'text',
                  color: 'var(--sidebar-search-icon)'
                }}
              />
            )}
          </div>
        </div>
      ) : (
        <div
          className="d-flex align-items-center justify-content-center mb-3"
          style={{ position: 'relative', padding: '10px 0' }}>
          <BiSearch
            size={22}
            onClick={() => {
              setIsSearchHovered((prev) => !prev);
              setTimeout(() => inputRef.current?.focus(), 50);
            }}
            style={{
              cursor: 'pointer',
              color: 'var(--sidebar-search-icon)',
              transition: 'color 0.3s'
            }}
          />
          {showSearchPopout && (
            <div
              style={{
                position: 'absolute',
                left: '100%',
                top: '50%',
                transform: 'translateY(-50%)',
                backgroundColor: 'var(--sidebar-bg)',
                boxShadow: '0rem 0rem 2.5rem 0rem rgba(82, 63, 105, 0.1)',
                border: '1px solid var(--sidebar-popup-border)',
                borderRadius: '0.375rem',
                padding: '8px',
                zIndex: 999,
                minWidth: '200px'
              }}>
              <div style={{ position: 'relative' }}>
                <input
                  ref={inputRef}
                  type="text"
                  className="form-control"
                  style={{ paddingRight: '1.75rem' }}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => {
                    setIsSearchFocused(false);
                    setIsSearchHovered(false);
                  }}
                  placeholder="Search"
                />
                {searchValue && (
                  <AiOutlineClose
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setSearchValue('');
                      inputRef.current?.focus();
                    }}
                    size={14}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: 'var(--sidebar-search-close)'
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <PerfectScrollbar
        ref={scrollbarRef}
        className="deznav-scroll"
        style={{ flex: '1 1 0', minHeight: 0 }}
        options={{ suppressScrollX: true }}>
        <ul
          className={`metismenu${isMenuLoading && !menuData?.length ? ' placeholder-glow' : ''}`}
          id="menu">
          {/* Static Dashboard menu — always visible */}
          <SideBarMenuItem
            menu={{
              id: 0,
              name: 'Dashboard',
              icon: 'dashboard',
              frontendRoute: ''
            }}
          />

          {/* Dynamic Menu or skeleton */}
          {isMenuLoading && !menuData?.length ? (
            <SidebarMenuSkeleton toggle={toggle} />
          ) : (
            filteredMenus?.map((menu) => (
              <SideBarMenuItem
                key={menu.frontendRoute + menu.id}
                menu={menu}
                expandedMenuId={selectedRootMenuId}
                setExpandedMenuId={setSelectedRootMenuId}
                isCollapsed={toggle}
                forceExpanded={isSearching}
                bestMatchId={bestMatchId}
              />
            ))
          )}
        </ul>
      </PerfectScrollbar>

      {/* Theme toggle — independent footer block, pinned at the bottom above the
          scrolling menu (never shrinks, opaque so scrolled items don't show through) */}
      <button
        type="button"
        className="d-flex align-items-center justify-content-end px-3 py-2"
        style={{
          border: 'none',
          borderTop: '1px solid var(--sidebar-menu-icon, #e6e6e6)',
          cursor: 'pointer',
          justifyContent: toggle ? 'center' : 'flex-start',
          gap: '0.625rem',
          flexShrink: 0,
          position: 'relative',
          zIndex: 1,
          width: '100%',
          backgroundColor: 'var(--sidebar-bg)'
        }}
        onClick={toggleTheme}
        aria-label={
          selectedTheme === 'dark' ? 'Go to Light Mode' : 'Go to Dark Mode'
        }
        title={
          selectedTheme === 'dark' ? 'Go to Light Mode' : 'Go to Dark Mode'
        }>
        {selectedTheme === 'dark' ? (
          <BsSunFill size={18} style={{ color: 'var(--sidebar-menu-icon)' }} />
        ) : (
          <BsMoonStarsFill
            size={16}
            style={{ color: 'var(--sidebar-menu-icon)' }}
          />
        )}
        {!toggle && (
          <span
            style={{
              color: 'var(--sidebar-menu-text)',
              fontSize: '0.9rem',
              fontWeight: 500
            }}>
            {selectedTheme === 'dark' ? 'Go to Light Mode' : 'Go to Dark Mode'}
          </span>
        )}
      </button>
    </div>
  );
};

export default SideBar;
