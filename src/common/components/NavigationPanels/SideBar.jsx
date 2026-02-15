import React, { useEffect, useMemo, useRef, useState } from 'react';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useMenuContext } from '../../../context/MenuProvider';
import { useLocation } from 'react-router-dom';
import SideBarMenuItem from './SideBarMenuItem';

import { AiOutlineClose } from 'react-icons/ai';
import { BiSearch } from 'react-icons/bi';
import { useBranchContext } from '../../../accounting/context/BranchProvider';

const SideBar = ({ toggle }) => {
  const { pathname } = useLocation();
  const isRoot = pathname === '/';

  const { menuData, selectedRootMenuId, setSelectedRootMenuId } =
    useMenuContext() ?? {};

  const { isMultiBranchModule } = useBranchContext();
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

  // Update PerfectScrollbar after Collapse animation completes
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollbarRef.current?.updateScroll();
    }, 400);
    return () => clearTimeout(timer);
  }, [selectedRootMenuId]);

  return (
    <div
      className="deznav border-right rounded-0"
      style={{
        display: 'flex',
        flexDirection: 'column',
        ...(isRoot && {
          backgroundColor: 'rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(6px)'
        })
      }}>
      {isMultiBranchModule && (
        <>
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
                      color: '#000'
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
                      color: '#6e6e6e'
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
                  color: 'rgba(255, 255, 255, 0.85)',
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
                    ...(isRoot && {
                      backgroundColor: 'rgba(0, 0, 0, 0.25)',
                      backdropFilter: 'blur(6px)'
                    }),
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
                          color: '#000'
                        }}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <PerfectScrollbar
        ref={scrollbarRef}
        className="deznav-scroll"
        style={{ flex: '1 1 0', minHeight: 0 }}
        options={{ suppressScrollX: true }}>
        <ul className="metismenu" id="menu">
          {/* Static Homepage menu */}
          <SideBarMenuItem
            menu={{
              id: 0,
              name: 'Homepage',
              icon: 'home'
            }}
          />

          {/* Dynamic Menu */}
          {filteredMenus?.map((menu) => (
            <SideBarMenuItem
              key={menu.frontendRoute + menu.id}
              menu={menu}
              expandedMenuId={selectedRootMenuId}
              setExpandedMenuId={setSelectedRootMenuId}
            />
          ))}
        </ul>
      </PerfectScrollbar>
    </div>
  );
};

export default SideBar;
