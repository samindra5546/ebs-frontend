// InactivityWrapper.jsx
import { useIdleTimer } from 'react-idle-timer';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../utilities/localStorage';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import encryptedSecurityAPI from '../security/helpers/encryptedSecurityAPI';
import { removeFirebaseServiceWorker } from '../utilities/firebaseFcm';

const InactivityWrapper = ({ children }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      encryptedSecurityAPI.post(
        `/api/Login/UserLogout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    console.log('Logged out due to inactivity...');

    if (!getAccessToken()) return;

    const tokenPayload = {
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    };

    logoutMutation(tokenPayload);
    clearLocalStorage();
    sessionStorage.clear();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  useIdleTimer({
    timeout: 30 * 60 * 1000, // 30 minutes
    onIdle: logoutHandler,
    debounce: 500,
    events: [
      'mousemove',
      'mousedown',
      'keydown',
      'wheel',
      'touchstart',
      'touchmove',
      'visibilitychange'
    ]
  });

  return children;
};

export default InactivityWrapper;

