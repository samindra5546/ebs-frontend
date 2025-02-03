import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FaUserAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';
import { notifyInfo } from '../../../flight/components/SharedLayouts/Toaster';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';

const ProfileMenu = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { userData } = useUserContext();

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      encryptedSecurityAPI.post(
        `/api/Login/user-logout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    const tokenPayload = {
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    };

    logoutMutation(tokenPayload);

    clearLocalStorage();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handler = (event) => {
      if (event?.data?.type === 'remove-active-session') {
        notifyInfo('Session terminated by admin.');
        logoutHandler();
      }
    };

    navigator.serviceWorker.addEventListener('message', handler);
    return () =>
      navigator.serviceWorker.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    const checkSessionFlag = async () => {
      try {
        const cachedResponse = await caches.match(
          '/firebase/remove-active-session'
        );

        if (cachedResponse && (await cachedResponse.text()) === 'true') {
          await caches.delete('auth-event-cache');
          logoutHandler();
        }
      } catch (error) {
        console.error('Cache operation failed', error);
      }
    };

    if ('caches' in window) {
      checkSessionFlag();
    }
  }, []);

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
