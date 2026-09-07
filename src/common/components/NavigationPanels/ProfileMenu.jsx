import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { FaUserAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';
import { useBranchContext } from '../../../accounting/context/BranchProvider';
import BranchSwitchModal from './BranchSwitchModal';
import { BranchWelcomeAnimation } from './BranchWelcomeAnimation';

const ProfileMenu = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { userData, companyInfo } = useUserContext();
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);
  const {
    branches,
    // isMultiBranchModule,
    switchBranch,
    showAnimation,
    activeBranch,
    setShowAnimation
  } = useBranchContext();
  const [showBranchModal, setShowBranchModal] = useState(false);

  const handleBranchSwitching = (branch) => {
    switchBranch(branch);
    setShowBranchModal(false);
  };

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
    const tokenPayload = {
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    };

    // Call logout API first (fire and forget)
    logoutMutation(tokenPayload);

    // Clear all storage
    clearLocalStorage();
    removeFirebaseServiceWorker();

    // Full page redirect - this clears all React state and query cache
    window.location.href = '/login';
  };

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event) => {
      if (event?.data?.type === 'remove-active-session') {
        logoutHandler();

        const title =
          event?.data?.payload?.pushNotificationTypeName ||
          'Session Terminated';
        const message =
          event?.data?.payload?.message ||
          'Your current session has been terminated by admin.';

        notifyError(
          <div>
            {!!title && (
              <>
                <strong>{title}!</strong>
                <br />
              </>
            )}
            <small>{message}</small>
          </div>
        );
      }
    };

    navigator.serviceWorker.addEventListener('message', handler);
    return () =>
      navigator.serviceWorker.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        if (!('caches' in window) && !userData?.id) return;
        const sessionCache = await caches.match(
          '/firebase/remove-active-session'
        );
        if (sessionCache && (await sessionCache.text()) === 'true') {
          await caches.delete('auth-event-cache');
          logoutHandler();
          return;
        }
      } catch (error) {
        console.error('Session cache validation failed', error);
      }
    })();
  }, [userData?.id]);

  return (
    <>
      <Dropdown as="li" className="nav-item dropdown">
        <Dropdown.Toggle
          className="nav-link i-false c-pointer header-nav-toggle"
          variant=""
          // Icon-only control: without this it has no accessible name at all
          // (the skill forbids unnamed icon buttons, and CommonTooltip is
          // visual-only — it adds no aria linkage). Applies to both shells.
          aria-label="User menu"
          title="User menu">
          <FaUserAlt />
        </Dropdown.Toggle>
        <Dropdown.Menu
          align="right"
          className="mt-2 dropdown-menu dropdown-menu-end">
          <Dropdown.Item
            className="dropdown-item ai-icon ms-1 d-flex align-items-center"
            onClick={(e) => e.preventDefault()}>
            <i className="material-icons">person</i>
            <span className="ms-2 text-uppercase fw-bold">
              {userData.userName}
            </span>
            <span className="ms-1 badge badge-primary ">
              {userData.roleName}
            </span>
          </Dropdown.Item>
          <Dropdown.Item
            as={Link}
            to={'/user-profile'}
            className="dropdown-item ai-icon ms-1 d-flex align-items-center">
            <i className="material-icons">account_box</i>
            <span className="ms-2">User Profile</span>
          </Dropdown.Item>
          {
            // isMultiBranchModule &&

            // Both conditions are needed and neither implies the other: the
            // company must be configured for multiple branches AT ALL, and
            // this user must actually be assigned more than one to switch
            // between. A single-branch company can still have stale branch
            // rows, and a multi-branch company can have users tied to one.
            isMultiBranch && branches?.length > 1 && (
              <Dropdown.Item
                className="dropdown-item ai-icon ms-1 d-flex align-items-center"
                onClick={(e) => {
                  e.preventDefault();
                  setShowBranchModal(true);
                }}>
                <i className="material-icons">corporate_fare</i>
                <span className="ms-2 fw-bold">Switch Branch</span>
              </Dropdown.Item>
            )
          }
          <button
            className="dropdown-item ai-icon ms-1 d-flex align-items-center"
            onClick={() => logoutHandler()}>
            <i className="material-icons">logout</i>
            <span className="ms-2">Logout</span>
          </button>
        </Dropdown.Menu>
      </Dropdown>

      <BranchSwitchModal
        show={showBranchModal}
        onSelect={handleBranchSwitching}
        setShow={setShowBranchModal}
      />

      {showAnimation && activeBranch && (
        <BranchWelcomeAnimation
          branchName={activeBranch.branchName}
          isOpen={showAnimation}
          onComplete={() => {
            setShowAnimation(false);
            window.location.reload();
          }}
        />
      )}
    </>
  );
};

export default ProfileMenu;
