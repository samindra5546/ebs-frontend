import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { Link } from "react-router-dom";
import {
  removeModSrvcState,
  removeStartedState,
  removeTokens,
} from "../../../helper/localStorage";

const ProfileMenu = () => {
  const queryClient = useQueryClient();

  const logoutHandler = () => {
    removeTokens();
    removeStartedState();
    removeModSrvcState();
    queryClient.resetQueries();
  };

  return (
    <>
      <Link
        to={"/change-password"}
        className="dropdown-item ai-icon ms-1 d-flex align-items-center"
      >
        <i className="material-icons">password</i>
        <span className="ms-2">Change Password</span>
      </Link>
      <button
        className="dropdown-item ai-icon ms-1 d-flex align-items-center"
        onClick={() => logoutHandler()}
      >
        <i className="material-icons">logout</i>
        <span className="ms-2">Logout</span>
      </button>
    </>
  );
};

export default ProfileMenu;
