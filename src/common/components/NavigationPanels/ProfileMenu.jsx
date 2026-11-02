// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dropdown } from 'react-bootstrap';
import { FaUserAlt } from 'react-icons/fa';
import {
  MdAccountBox,
  MdCorporateFare,
  MdLogout,
  MdPerson
} from 'react-icons/md';
import { Link, useNavigate } from 'react-router-dom';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import encryptedSecurityAPI from '@/security/helpers/encryptedSecurityAPI';
import { removeFirebaseServiceWorker } from '@/utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '@/utilities/localStorage';
import { useBranchContext } from '@accounting/context/BranchProvider';
import { notifyError } from '@accounting/utils/customToast';

// --- local ---
import BranchSwitchModal from './BranchSwitchModal';
import { BranchWelcomeAnimation } from './BranchWelcomeAnimation';

// Menu icons are inline SVGs, not the Material Icons font, on purpose. The menu
// stays hidden until its first open, and a browser only downloads a web font
// once something visible uses it - so with font ligatures the font started
// loading on that first click. Until it arrived, each icon was laid out as its
// ligature WORD ("account_box", "corporate_fare": 82-176px instead of 24px), so
// the menu opened ~293px wide and snapped to ~199px a frame later - the
// expand-then-collapse flicker. SVGs need no download. Sized to the 24px the
// font rendered at.
const MENU_ICON_SIZE = 24;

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
    activeBranch
    // setShowAnimation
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

  // Same first-open reflow, from the TEXT font: the bold name and "Switch
  // Branch" are Poppins 700, which a page often has no other use for, so it
  // too only downloaded on the first open (fallback bold first, then the real
  // weight ~11px narrower). Asking for it on mount has it ready before any
  // click. Fire-and-forget: a failed load just leaves the old behaviour.
  useEffect(() => {
    document.fonts?.load?.('700 1em Poppins').catch(() => {});
  }, []);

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
          align="end"
          // `Dropdown.Menu` only mounts its DOM node the first time it's
          // opened (see react-bootstrap's DropdownMenu.js: `if (!hasShown &&
          // !renderOnMount ...) return null`). That means Popper's
          // instance-creation effect (@restart/ui's usePopper, keyed on
          // [referenceElement, popperElement]) can't run until AFTER that
          // first open, since the popper element's ref only attaches on the
          // very next commit. The result: the FIRST open renders using base
          // (non-popper) CSS — off by exactly the menu's own width, since
          // align="end"'s real right-alignment is applied entirely via
          // Popper's inline transform, not CSS (Bootstrap's own
          // `.dropdown-menu-end` rule only takes effect under
          // `[data-bs-popper]`, which react-bootstrap never sets for a plain
          // string `align="end"`) — and it never self-corrects while open,
          // only on close+reopen (a fresh DOM node -> fresh Popper instance).
          // `renderOnMount` keeps the menu in the DOM (hidden via CSS) from
          // first mount, so Popper's instance already exists before the
          // first click; `DropdownMenu.js`'s own `popper.update()` effect
          // (keyed on `show`) then has a real instance to correct against.
          // Verified with a live Playwright repro: without this prop the
          // first open lands ~120px off (exactly the menu width) and never
          // recovers on its own; with it, delta is 0 from the first open.
          renderOnMount
          className="mt-2 dropdown-menu dropdown-menu-end">
          <Dropdown.Item
            className="dropdown-item ai-icon ms-1 d-flex align-items-center"
            onClick={(e) => e.preventDefault()}>
            <MdPerson size={MENU_ICON_SIZE} />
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
            <MdAccountBox size={MENU_ICON_SIZE} />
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
                <MdCorporateFare size={MENU_ICON_SIZE} />
                <span className="ms-2 fw-bold">Switch Branch</span>
              </Dropdown.Item>
            )
          }
          <button
            className="dropdown-item ai-icon ms-1 d-flex align-items-center"
            onClick={() => logoutHandler()}>
            <MdLogout size={MENU_ICON_SIZE} />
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
            // setShowAnimation(false); // disabled: hiding the overlay before the reload flashes the old page
            // Overlay stays mounted: hiding it first exposes the old page until
            // the browser actually starts navigating
            // Branch change invalidates the current page's data — land on root
            window.location.replace('/');
          }}
        />
      )}
    </>
  );
};

export default ProfileMenu;
