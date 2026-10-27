// --- third-party packages ---
import { useCallback, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiUser } from 'react-icons/fi';

// --- other modules ---
import { notifyError } from '@accounting/utils/customToast';
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import NeedHelp from './components/NeedHelp';
import QuickAccess from './components/QuickAccess';
import QuickAccessPicker from './components/QuickAccessPicker';
import RecentlyVisited from './components/RecentlyVisited';
import {
  loadQuickAccess,
  loadRecentPages,
  saveQuickAccess
} from './landingPageStore';
import usePageDirectory from './usePageDirectory';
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
  const { pages, getPage, isLoading } = usePageDirectory();

  const [pinnedRoutes, setPinnedRoutes] = useState(() =>
    loadQuickAccess(userId)
  );
  const [showPicker, setShowPicker] = useState(false);

  // Read once: this page is not a menu route, so nothing gets recorded while
  // it is open.
  const recentEntries = useMemo(() => loadRecentPages(userId), [userId]);

  // Routes the user can no longer open (role or branch changed, menu removed)
  // resolve to null and drop out here.
  const pinnedPages = useMemo(
    () => pinnedRoutes.map(getPage).filter(Boolean),
    [pinnedRoutes, getPage]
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

  // Rewrites the list from what is VISIBLE, so a pin the user can no longer
  // open is dropped on the next change rather than silently holding one of
  // the six slots.
  const updatePins = useCallback(
    (routes) => {
      setPinnedRoutes(routes);
      if (!saveQuickAccess(userId, routes)) {
        notifyError('Quick access could not be saved in this browser.');
      }
    },
    [userId]
  );

  const pinPage = useCallback(
    (route) => {
      setShowPicker(false);
      updatePins([...pinnedPages.map((page) => page.route), route]);
    },
    [pinnedPages, updatePins]
  );

  const unpinPage = useCallback(
    (route) =>
      updatePins(
        pinnedPages.map((page) => page.route).filter((item) => item !== route)
      ),
    [pinnedPages, updatePins]
  );

  return (
    <div className={styles.page} data-testid="landing-page">
      <Helmet>
        <title>Home - USB-Matrix</title>
      </Helmet>

      <section className={`${styles.card} ${styles.welcome}`}>
        <span
          className={`odoo-app-tile-icon odoo-app-tile-icon--tile-tint-blue ${styles.roundIcon} ${styles.avatar}`}
          aria-hidden="true">
          <FiUser />
        </span>
        <h1 className={styles.welcomeTitle} data-testid="landing-welcome">
          {userData?.userName
            ? `Welcome to USB Matrix, ${userData.userName}!`
            : 'Welcome to USB Matrix!'}
        </h1>
      </section>

      <QuickAccess
        pages={pinnedPages}
        isLoading={isLoading}
        onAdd={() => setShowPicker(true)}
        onRemove={unpinPage}
      />

      <div className={styles.columns}>
        <RecentlyVisited pages={recentPages} isLoading={isLoading} />
        <NeedHelp />
      </div>

      <QuickAccessPicker
        show={showPicker}
        pages={pages}
        pinnedRoutes={pinnedRoutes}
        onPick={pinPage}
        onClose={() => setShowPicker(false)}
      />
    </div>
  );
};

export default HomePage;
