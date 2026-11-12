// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';

// --- other modules ---
import UserAvatar from '@/common/components/UserPictures/UserAvatar';
import UserCover from '@/common/components/UserPictures/UserCover';
// 2026-11-04 (user decision): click-to-view is on /user-profile only - a
// clickable picture here confused users. Uncomment the lines marked VIEW to
// restore it.
// import usePictureViewer from '@/common/components/UserPictures/usePictureViewer'; // VIEW
import useUserImageSrc from '@/common/components/UserPictures/useUserImageSrc';
import {
  USER_PICTURE,
  userImageKey
} from '@/common/components/UserPictures/userPictureConfig';
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import NeedHelp from './components/NeedHelp';
import QuickAccess from './components/QuickAccess';
import QuickAccessPicker from './components/QuickAccessPicker';
import RecentlyVisited from './components/RecentlyVisited';
import { loadRecentPages } from './recentPagesStore';
import usePageDirectory from './usePageDirectory';
import useQuickAccess, { QUICK_ACCESS_LIMIT } from './useQuickAccess';
import styles from './HomePage.module.css';

/**
 * The landing page at `/`: where a user arrives after signing in and after
 * every module or submodule switch. Open to every signed-in user (no menu
 * permission - see UserProvider's isActionValidForUser).
 *
 * Module dashboards are ordinary permission-gated menu routes instead, e.g.
 * /accounting-dashboard, which held this route until 2026-10-27.
 */
const HomePage = () => {
  const { userData } = useUserContext() ?? {};
  const userId = userData?.id;
  const profileImageSrc = useUserImageSrc(userData?.profileImage);
  const coverImageSrc = useUserImageSrc(userData?.coverImage);
  // Laid out from whether a cover EXISTS, not whether it has downloaded, so
  // the welcome does not jump when the image arrives.
  const hasCover = Boolean(userImageKey(userData?.coverImage));
  // VIEW (hidden 2026-11-04, see the import note):
  // const { viewFor, viewer } = usePictureViewer();
  // const ownerName = userData?.userName ?? 'you';
  const { pages, getPage, getPageByMenuId, isLoading } = usePageDirectory();
  const { pins, isSaving, addPin, removePin, reorderPins } = useQuickAccess();
  const [showPicker, setShowPicker] = useState(false);

  // Read once: this page is not a menu route, so nothing gets recorded while
  // it is open.
  const recentEntries = useMemo(() => loadRecentPages(userId), [userId]);

  // Pins the user cannot open here (another branch's role, menu removed)
  // resolve to null and are hidden - but stay saved, so they come back on a
  // branch that can open them. Matched on menu id first, which survives a
  // route rename, then on the route saved with the pin.
  const pinnedPages = useMemo(() => {
    const seen = new Set();
    return pins
      .map((pin) => {
        const page = getPageByMenuId(pin.menuId) ?? getPage(pin.frontendRoute);
        if (!page || seen.has(page.route)) return null;
        seen.add(page.route);
        return { ...page, pin };
      })
      .filter(Boolean);
  }, [pins, getPage, getPageByMenuId]);

  const pinnedRoutes = useMemo(
    () => pinnedPages.map((page) => page.route),
    [pinnedPages]
  );

  const recentPages = useMemo(
    () =>
      recentEntries
        .map((entry) => {
          const page = getPage(entry.route);
          if (!page) return null;
          // Right-hand label: the navbar menu the page sits under, else its
          // module (cross-module visits, and root-level pages, have no menu).
          const menuName =
            entry.menuName && entry.menuName !== page.label
              ? entry.menuName
              : null;
          return { ...page, context: menuName || page.moduleName };
        })
        .filter(Boolean),
    [recentEntries, getPage]
  );

  const pinPage = useCallback(
    (route) => {
      setShowPicker(false);
      const page = getPage(route);
      if (page) addPin(page);
    },
    [getPage, addPin]
  );

  const unpinPage = useCallback((page) => removePin(page.pin), [removePin]);

  const reorderPages = useCallback(
    (orderedPages) => reorderPins(orderedPages.map((page) => page.pin)),
    [reorderPins]
  );

  return (
    <div className={styles.page} data-testid="landing-page">
      <Helmet>
        <title>Home - USB-Matrix</title>
      </Helmet>

      {/* Pictures are set by an admin on the Users page. Without a cover
          the welcome stays the compact row it always was. */}
      <section
        className={`${styles.card} ${styles.welcome} ${
          hasCover ? styles.welcomeWithCover : ''
        }`}>
        {hasCover && (
          // Exactly the crop's aspect, so the band shows the whole photo the
          // user positioned - not a trimmed strip of it.
          <UserCover
            src={coverImageSrc}
            style={{ aspectRatio: USER_PICTURE.cover.aspect }}
            testId="landing-cover"
            // onView={viewFor('cover', `Cover photo of ${ownerName}`)} // VIEW
          />
        )}
        <div className={styles.welcomeBody}>
          <UserAvatar
            src={profileImageSrc}
            className={styles.avatar}
            testId="landing-avatar"
            // onView={viewFor('profile', `Profile picture of ${ownerName}`)} // VIEW
          />
          <h1 className={styles.welcomeTitle} data-testid="landing-welcome">
            {userData?.userName
              ? `Welcome to USB Matrix, ${userData.userName}!`
              : 'Welcome to USB Matrix!'}
          </h1>
        </div>
      </section>

      <QuickAccess
        pages={pinnedPages}
        isLoading={isLoading}
        isSaving={isSaving}
        onAdd={() => setShowPicker(true)}
        onRemove={unpinPage}
        onReorder={reorderPages}
      />

      <div className={styles.columns}>
        <RecentlyVisited
          pages={recentPages}
          isLoading={isLoading}
          pinnedRoutes={pinnedRoutes}
          canPin={pinnedPages.length < QUICK_ACCESS_LIMIT}
          isSaving={isSaving}
          onPin={pinPage}
        />
        <NeedHelp />
      </div>

      <QuickAccessPicker
        show={showPicker}
        pages={pages}
        pinnedRoutes={pinnedRoutes}
        onPick={pinPage}
        onClose={() => setShowPicker(false)}
      />

      {/* {viewer} VIEW */}
    </div>
  );
};

export default HomePage;
