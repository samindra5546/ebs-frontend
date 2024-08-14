import React from 'react';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useMenuContext } from '../../../context/MenuProvider';
import SideBarMenuItem from './SideBarMenuItem';

const SideBar = () => {
  const { menuData, selectedRootMenuId, setSelectedRootMenuId } =
    useMenuContext() ?? {};

  return (
    <div className="deznav border-right rounded-0">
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
          {menuData?.map((menu) => (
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
