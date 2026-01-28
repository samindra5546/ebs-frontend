import React, { useMemo, useState } from 'react';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useMenuContext } from '../../../context/MenuProvider';
import SideBarMenuItem from './SideBarMenuItem';
import { Button } from 'react-bootstrap';
import { AiOutlineClose } from 'react-icons/ai';
import { BiSearch } from 'react-icons/bi';
import { useBranchContext } from '../../../accounting/context/BranchProvider';

const SideBar = () => {
  const { menuData, selectedRootMenuId, setSelectedRootMenuId } =
    useMenuContext() ?? {};

  const { isMultiBranchModule } = useBranchContext();
  const [searchValue, setSearchValue] = useState('');
  const [showSearch, setShowSearch] = useState(false);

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

  return (
    <div className="deznav border-right rounded-0">
      {isMultiBranchModule && (
        <div
          className="d-flex align-items-center justify-content-center gap-1 px-1 mb-3"
          // style={{ border: '1px solid red' }}
        >
          {showSearch && (
            <div style={{ position: 'relative', width: '70%' }}>
              <input
                type="text"
                className="form-control w-full pr-6"
                style={{ paddingRight: '1.75rem' }}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search in menu"
              />

              {searchValue && (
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
              )}
            </div>
          )}

          <div
            className="d-flex align-items-center justify-content-center"
            style={{
              borderRadius: '0.625rem',
              backgroundColor: !showSearch
                ? 'rgba(255, 255, 255, 0.85)'
                : '#fff',
              height: '2.5rem',
              cursor: 'pointer',
              width: !showSearch ? '74%' : '12%',
              color: 'var(--primary)'
            }}>
            {!showSearch ? (
              <Button
                variant="outline-primary"
                size="sm"
                className="w-100"
                onClick={() => setShowSearch((prev) => !prev)}>
                Search
                <BiSearch className="ms-2" size={18} />
              </Button>
            ) : (
              // <BiSearch
              //   size={20}
              //   onClick={() => setShowSearch((prev) => !prev)}
              // />
              <AiOutlineClose
                size={18}
                onClick={() => {
                  setShowSearch((prev) => !prev);
                  setSearchValue('');
                }}
                color="red"
              />
            )}
          </div>
        </div>
      )}

      <PerfectScrollbar className="deznav-scroll">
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
