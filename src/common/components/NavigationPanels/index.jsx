import React from 'react';
import MenuProvider from '../../../context/MenuProvider';
import Header from './Header';
import NavHeader from './NavHeader';
import SideBar from './SideBar';

const NavigationPanels = () => {
  return (
    <>
      <NavHeader />
      <Header />
      <SideBar />
    </>
  );
};

export default NavigationPanels;
