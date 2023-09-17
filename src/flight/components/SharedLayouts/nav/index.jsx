import React from "react";
import MenuProvider from "../../../../context/MenuProvider";
import Header from "./Header";
import NavHeader from "./NavHeader";
import SideBar from "./SideBar";

const NavigationPanels = () => {
  return (
    <MenuProvider>
      <NavHeader />
      <Header />
      <SideBar />
    </MenuProvider>
  );
};

export default NavigationPanels;
