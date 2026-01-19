import React from 'react';
import MenuProvider from '../../../context/MenuProvider';
import Header from './Header';
import NavHeader from './NavHeader';
import SideBar from './SideBar';
import BranchProvider from '../../../accounting/context/BranchProvider';

const NavigationPanels = () => {
  return (
    <MenuProvider>
      <BranchProvider>
        <NavHeader />
        <Header />
        <SideBar />
      </BranchProvider>
    </MenuProvider>
  );
};

export default NavigationPanels;
