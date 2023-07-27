import React, { useEffect } from "react";

//import RightSideBar from "./RightSideBar";
import MenuProvider from "../../../../context/MenuProvider";
import useSignalR from "../../../../hooks/useSignalR";
import { notifySuccess } from "../Toaster";
import Header from "./Header";
import NavHeader from "./NavHeader";
import SideBar from "./SideBar";

const NavigationPanels = () => {
  const notifyConn = useSignalR({ endpoint: "/signalr/push-notification" });

  useEffect(() => {
    notifyConn?.on("PushNotification", (notification) => {
      notifySuccess(notification?.message);
    });
  }, [notifyConn]);

  return (
    <MenuProvider>
      <NavHeader />
      <Header />
      <SideBar />
    </MenuProvider>
  );
};

export default NavigationPanels;
