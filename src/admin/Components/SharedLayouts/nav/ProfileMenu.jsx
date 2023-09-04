import { useMutation, useQueryClient } from "@tanstack/react-query";
import React from "react";
import { Dropdown } from "react-bootstrap";
import { Link } from "react-router-dom";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import {
  getRefreshToken,
  removeModSrvcState,
  removeStartedState,
  removeTokens,
} from "../../../../helper/localStorage";

const ProfileMenu = () => {
  const queryClient = useQueryClient();

  const { mutateAsync: logoutMutation } = useMutation(
    (payload) => globalAxiosInstance.post("/api/Login/user-logout", payload),
    {
      onSuccess: () => {
        removeTokens();
        queryClient.resetQueries();
        removeStartedState();
        removeModSrvcState();
      },
    },
  );

  const logoutHandler = async () => {
    await logoutMutation({
      refreshToken: getRefreshToken(),
    });
  };

  return (
    <Dropdown.Menu
      align="right"
      className="mt-2 dropdown-menu dropdown-menu-end"
    >
      <Dropdown.Item
        as={Link}
        to={"/change-password"}
        className="dropdown-item ai-icon ms-1 d-flex align-items-center"
      >
        <i className="material-icons">password</i>
        <span className="ms-2">Change Password</span>
      </Dropdown.Item>
      <button
        className="dropdown-item ai-icon ms-1 d-flex align-items-center"
        onClick={() => logoutHandler()}
      >
        <i className="material-icons">logout</i>
        <span className="ms-2">Logout</span>
      </button>
    </Dropdown.Menu>
  );
};

export default ProfileMenu;
