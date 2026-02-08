// InactivityWrapper.jsx
import { useIdleTimer } from 'react-idle-timer';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../utilities/localStorage';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import encryptedSecurityAPI from '../security/helpers/encryptedSecurityAPI';
import { removeFirebaseServiceWorker } from '../utilities/firebaseFcm';
// import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

const PROMPT_WARNING = 30; // (in sec)
const INACTIVITY_PERIOD = 30; // (in min) // 30 minutes by default

const InactivityWrapper = ({ children }) => {
  // const queryClient = useQueryClient();
  // const navigate = useNavigate();
  // const intervalRef = useRef(null);

  const { pathname } = useLocation();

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
    // Check current path directly from window.location for immediate accuracy
    if (pathname === '/login' || window.location.pathname === '/login') return;

    const tokenPayload = {
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    };

    // Call logout API first (fire and forget)
    logoutMutation(tokenPayload);

    // Clear all storage
    clearLocalStorage();
    sessionStorage.clear();
    removeFirebaseServiceWorker();

    // Full page redirect - this clears all React state and query cache
    window.location.href = '/login';
  };

  const { getRemainingTime, reset, message } = useIdleTimer({
    timeout: INACTIVITY_PERIOD * 60 * 1000,
    name: 'global-idle-timer',

    crossTab: true,
    leaderElection: true,

    promptBeforeIdle: PROMPT_WARNING * 1000,
    debounce: 500,
    syncTimers: 200,
    events: [
      'mousemove',
      'mousedown',
      'keydown',
      'wheel',
      'touchstart',
      'touchmove'
      // 'visibilitychange'
    ],

    // onActive: () => {
    //   console.log('✅ User active form idle');
    //   // clearInterval(intervalRef.current);
    //   // startClock();
    // },

    // onPresenceChange: () => {
    //   console.log('User state current state changed');
    // },

    onAction: () => {
      // Skip if already on login page
      if (pathname === '/login' || window.location.pathname === '/login')
        return;

      if (!getAccessToken()) {
        logoutHandler();
        return;
      }
    },
    onPrompt: () => {
      if (pathname === '/login') return;

      let timerInterval;
      Swal.fire({
        title: 'Session Expiring',
        html: `You will be logged out in <b>${Math.ceil(
          getRemainingTime() / 1000
        )}</b> seconds.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: "I'm still here",
        cancelButtonText: 'Logout',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          const content = Swal.getHtmlContainer().querySelector('b');
          timerInterval = setInterval(() => {
            if (content) {
              content.textContent = Math.ceil(getRemainingTime() / 1000);
            }
          }, 1000);
        },
        willClose: () => {
          clearInterval(timerInterval);
        }
      }).then((result) => {
        // console.log(result);
        if (result.isConfirmed) {
          message('keep-alive', true);
          // console.log('✅ User chose to stay active');
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          message('log-out', true);
          // console.log('👋 User chose to logout');
        }
      });
    },
    onIdle: () => {
      if (pathname === '/login') return;
      logoutHandler();

      Swal.close();
      Swal.fire({
        title: 'Session Expired',
        html: 'Please log in to continue',
        icon: 'info',
        confirmButtonText: 'Ok',
        showConfirmButton: true,
        showCancelButton: false,
        allowOutsideClick: false,
        allowEscapeKey: false
      }).then((result) => {
        if (result.isConfirmed) message('close-swal', true);
        if (getAccessToken()) window.location.reload();
      });
    },
    onMessage: (data) => {
      if (data === 'keep-alive') {
        Swal.close();
        reset();
      } else if (data === 'log-out') {
        Swal.close();
        logoutHandler();
      } else if (data === 'close-swal') {
        // console.log('Close all Swal');
        Swal.close();
      }
    }
  });

  // const startClock = () => {
  //   intervalRef.current = setInterval(() => {
  //     const remaining = Math.ceil(getRemainingTime() / 1000);
  //     console.log(`⏳ Inactivity timeout in: ${remaining}s`);
  //   }, 1000);
  // };

  // useEffect(() => {
  //   startClock();
  //   return () => clearInterval(intervalRef.current);
  // }, []);

  return children;
};

export default InactivityWrapper;

