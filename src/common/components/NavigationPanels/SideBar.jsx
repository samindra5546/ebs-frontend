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
