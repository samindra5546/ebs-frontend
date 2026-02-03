import React, { useState } from 'react';
import MenuProvider from '../../../context/MenuProvider';
import Header from './Header';
import NavHeader from './NavHeader';
import SideBar from './SideBar';
import BranchProvider from '../../../accounting/context/BranchProvider';

const NavigationPanels = () => {
  const [toggle, setToggle] = useState(false);
  return (
    <MenuProvider>
      <BranchProvider>
        <NavHeader toggle={toggle} setToggle={setToggle} />
        <Header />
        <SideBar toggle={toggle} />
      </BranchProvider>
    </MenuProvider>
  );
};

export default NavigationPanels;
