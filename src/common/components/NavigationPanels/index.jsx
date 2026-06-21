import React, { useContext, useEffect, useState } from 'react';
import MenuProvider from '../../../context/MenuProvider';
import Header from './Header';
import NavHeader from './NavHeader';
import SideBar from './SideBar';
import BranchProvider from '../../../accounting/context/BranchProvider';
import { ThemeContext } from '../../../context/ThemeContext';

const isMini = (w) => w >= 768 && w < 1024;

const NavigationPanels = () => {
  const [toggle, setToggle] = useState(() => isMini(window.innerWidth));
  const { windowWidth } = useContext(ThemeContext);

  useEffect(() => {
    if (windowWidth === 0) return;
    if (isMini(windowWidth)) {
      setToggle(true);
    } else if (windowWidth <= 768) {
      setToggle(false);
    } else {
      // Full mode restored: reset React state and remove any stale .menu-toggle class
      setToggle(false);
      document.querySelector('#main-wrapper')?.classList.remove('menu-toggle');
    }
  }, [windowWidth]);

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
