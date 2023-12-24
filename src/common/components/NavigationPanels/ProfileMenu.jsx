import { useMutation, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';
import flightAPI from '../../../flight/helpers/flightAPI';
import {
  getRefreshToken,
  removeModSrvcState,
  removeStartedState,
  removeTokens
} from '../../../utilities/localStorage';

const ProfileMenu = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { userData } = useUserContext();

  const { mutateAsync: logoutMutation } = useMutation(
    (payload) => flightAPI.post('/api/Login/user-logout', payload),
    {
      onSuccess: () => {
        removeTokens();
        queryClient.resetQueries();
        navigate('/login', { state: null });
        removeStartedState();
        removeModSrvcState();
      }
    }
  );

  const logoutHandler = async () => {
    await logoutMutation({
      refreshToken: getRefreshToken()
    });
  };

  return (
    <Dropdown.Menu
      align="right"
      className="mt-2 dropdown-menu dropdown-menu-end">
      <Dropdown.Item className="dropdown-item ai-icon ms-1 d-flex align-items-center">
        <i className="material-icons">person</i>
        <span className="ms-2 text-uppercase fw-bold">{userData.userName}</span>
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
  );
};

export default ProfileMenu;
