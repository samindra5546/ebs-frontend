import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import React from 'react';
import { Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AUTH_ADMIN_BASE_URL } from '../../../constants/ServerEndpoints';
import { useUserContext } from '../../../context/UserProvider';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';
import { FaUserAlt } from 'react-icons/fa';

const ProfileMenu = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { userData } = useUserContext();

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      axios.post(
        `${AUTH_ADMIN_BASE_URL}/api/Login/user-logout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    logoutMutation({
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    });

    clearLocalStorage();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  return (
    <Dropdown as="li" className="nav-item dropdown ">
      <Dropdown.Toggle
        className="nav-link i-false c-pointer header-nav-toggle"
        variant="">
        <FaUserAlt />
      </Dropdown.Toggle>
      <Dropdown.Menu
        align="right"
        className="mt-2 dropdown-menu dropdown-menu-end">
        <Dropdown.Item className="dropdown-item ai-icon ms-1 d-flex align-items-center">
          <i className="material-icons">person</i>
          <span className="ms-2 text-uppercase fw-bold">
            {userData.userName}
          </span>
          <span className="ms-1 badge badge-primary ">{userData.roleName}</span>
        </Dropdown.Item>
        <Dropdown.Item
          as={Link}
          to={'/change-password'}
          className="dropdown-item ai-icon ms-1 d-flex align-items-center">
          <i className="material-icons">password</i>
          <span className="ms-2">Change Password</span>
        </Dropdown.Item>

        <button
          className="dropdown-item ai-icon ms-1 d-flex align-items-center"
          onClick={() => logoutHandler()}>
          <i className="material-icons">logout</i>
          <span className="ms-2">Logout</span>
        </button>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default ProfileMenu;
