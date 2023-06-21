import React, { useState } from "react";

//import RightSideBar from "./RightSideBar";
import NavHeader from "./NavHeader";
import Header from "./Header";
import SideBar from "./SideBar";
import ChatBox from "../ChatBox";
import MenuProvider from "../../../../context/MenuProvider";

const JobieNav = ({ title, onClick: ClickToAddEvent, onClick2, onClick3 }) => {
  const [toggle, setToggle] = useState("");
  const onClick = (name) => setToggle(toggle === name ? "" : name);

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
