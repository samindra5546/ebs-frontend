import React, { useEffect, useState } from "react";

//import RightSideBar from "./RightSideBar";
import MenuProvider from "../../../../context/MenuProvider";
import useSignalR from "../../../../hooks/useSignalR";
import ChatBox from "../ChatBox";
import { notifySuccess } from "../Toaster";
import Header from "./Header";
import NavHeader from "./NavHeader";
import SideBar from "./SideBar";

const JobieNav = ({ title, onClick: ClickToAddEvent, onClick2, onClick3 }) => {
  const notifyConn = useSignalR({ endpoint: "/signalr/push-notification" });
  const [toggle, setToggle] = useState("");
  const onClick = (name) => setToggle(toggle === name ? "" : name);

  useEffect(() => {
    notifyConn?.on("PushNotification", (notification) => {
      notifySuccess(notification?.message);
    });
  }, [notifyConn]);

  return (
    <MenuProvider>
      <NavHeader />
      <ChatBox onClick={() => onClick("chatbox")} toggle={toggle} />
      <Header
        onNote={() => onClick("chatbox")}
        onNotification={() => onClick("notification")}
        onProfile={() => onClick("profile")}
        toggle={toggle}
        title={title}
        onBox={() => onClick("box")}
        // onClick={() => ClickToAddEvent()}
      />
      <SideBar />
    </MenuProvider>
  );
};

export default JobieNav;
