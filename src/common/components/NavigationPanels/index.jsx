import React, { useCallback, useContext, useEffect, useState } from 'react';
import MenuProvider from '../../../context/MenuProvider';

import BranchProvider from '../../../accounting/context/BranchProvider';
import { ThemeContext } from '../../../context/ThemeContext';

import Header from './Header';
import NavHeader from './NavHeader';
import SideBar from './SideBar';

const NavigationPanels = () => {
  const [toggle, setToggle] = useState(false);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);
  const { windowWidth } = useContext(ThemeContext);

  const closeOverlay = useCallback(() => {
    document.querySelector('#main-wrapper')?.classList.remove('menu-toggle');
    document.body.style.overflow = '';
    setIsOverlayOpen(false);
  }, []);

  useEffect(() => {
    if (windowWidth === 0) return;
    // Both breakpoints start from a clean, closed state: no stale .menu-toggle
    // class, no scroll lock, no backdrop. (Full: expanded sidebar, no class.
    // Overlay: hidden tray until the hamburger is tapped.)
    setToggle(false);
    document.querySelector('#main-wrapper')?.classList.remove('menu-toggle');
    document.body.style.overflow = '';
    setIsOverlayOpen(false);
  }, [windowWidth]);

  // Restore scroll if overlay was open when this component unmounts (e.g. logout)
  useEffect(
    () => () => {
      document.body.style.overflow = '';
    },
    []
  );

  return (
    <MenuProvider>
      <BranchProvider>
        <NavHeader
          toggle={toggle}
          setToggle={setToggle}
          onOverlayChange={setIsOverlayOpen}
        />
        <Header />
        <SideBar toggle={toggle} />
        {isOverlayOpen && (
          <div
            onClick={closeOverlay}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 5,
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              cursor: 'pointer'
            }}
          />
        )}
      </BranchProvider>
    </MenuProvider>
  );
};

export default NavigationPanels;

