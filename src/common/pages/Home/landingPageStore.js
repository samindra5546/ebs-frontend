/**
 * Where the landing page's Quick access pins and Recently visited list live -
 * INTERIM.
 *
 * There is no API for either yet, so both are kept in this browser's
 * localStorage, keyed per user (several people can share one browser). This
 * file is the single seam: when the Quick access API lands, swapping
 * `loadQuickAccess` / `saveQuickAccess` for API calls is the whole migration,
 * since the page only ever sees a plain list of menu routes.
 *
 * Both lists store MENU ROUTES only (`frontendRoute`, e.g. 'voucher-list'),
 * never labels: the page resolves names from the user's current menu
 * permissions on every render, so a renamed menu shows its new name and a
 * menu the user lost access to simply drops out.
 */

export const QUICK_ACCESS_LIMIT = 6;
export const RECENT_PAGES_LIMIT = 5;

const QUICK_ACCESS_KEY = 'usb.landing.quickAccess';
const RECENT_PAGES_KEY = 'usb.landing.recentPages';

const keyFor = (base, userId) => `${base}.${userId}`;

const readList = (base, userId) => {
  if (!userId) return [];
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(keyFor(base, userId)) ?? '[]'
    );
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Unreadable storage (private window, blocked site data, corrupt JSON):
    // behave as if nothing was saved rather than fail the page.
    return [];
  }
};

/** @returns {boolean} false when the browser refused to store it. */
const writeList = (base, userId, list) => {
  if (!userId) return false;
  try {
    window.localStorage.setItem(keyFor(base, userId), JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
};

/** @returns {string[]} pinned menu routes, in pin order. */
export const loadQuickAccess = (userId) =>
  readList(QUICK_ACCESS_KEY, userId)
    .filter((route) => typeof route === 'string' && route)
    .slice(0, QUICK_ACCESS_LIMIT);

export const saveQuickAccess = (userId, routes) =>
  writeList(QUICK_ACCESS_KEY, userId, routes.slice(0, QUICK_ACCESS_LIMIT));

/**
 * @returns {{ route: string, menuName: string | null }[]} newest first.
 * `menuName` is the navbar root menu the page sat under when it was visited,
 * captured then because only the CURRENT module's menu tree is ever loaded.
 */
export const loadRecentPages = (userId) =>
  readList(RECENT_PAGES_KEY, userId)
    .filter((entry) => typeof entry?.route === 'string' && entry.route)
    .slice(0, RECENT_PAGES_LIMIT);

/** Moves `route` to the top, keeping at most RECENT_PAGES_LIMIT entries. */
export const recordRecentPage = (userId, { route, menuName = null }) => {
  if (!userId || !route) return;
  const current = loadRecentPages(userId);
  const top = current[0];
  // Already the newest entry and nothing new learnt about it: skip the write.
  // The tracker re-runs whenever the menu tree reloads, not only on
  // navigation, so this keeps that from rewriting storage for nothing.
  if (top?.route === route && (!menuName || top.menuName === menuName)) return;

  const previous = current.find((entry) => entry.route === route);
  writeList(
    RECENT_PAGES_KEY,
    userId,
    [
      { route, menuName: menuName ?? previous?.menuName ?? null },
      ...current.filter((entry) => entry.route !== route)
    ].slice(0, RECENT_PAGES_LIMIT)
  );
};
