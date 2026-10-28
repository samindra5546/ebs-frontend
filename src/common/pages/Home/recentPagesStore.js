/**
 * Where the landing page's Recently visited list lives: this browser's
 * localStorage, keyed per user (several people can share one browser). There
 * is no API for it. Quick access is server-side - see useQuickAccess.js.
 *
 * Entries store MENU ROUTES only (`frontendRoute`, e.g. 'voucher-list'), never
 * labels: the page resolves names from the user's current menu permissions on
 * every render, so a renamed menu shows its new name and a menu the user lost
 * access to simply drops out.
 */

export const RECENT_PAGES_LIMIT = 5;

const RECENT_PAGES_KEY = 'usb.landing.recentPages';

const keyFor = (userId) => `${RECENT_PAGES_KEY}.${userId}`;

const readList = (userId) => {
  if (!userId) return [];
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(keyFor(userId)) ?? '[]'
    );
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // Unreadable storage (private window, blocked site data, corrupt JSON):
    // behave as if nothing was saved rather than fail the page.
    return [];
  }
};

const writeList = (userId, list) => {
  if (!userId) return;
  try {
    window.localStorage.setItem(keyFor(userId), JSON.stringify(list));
  } catch {
    // Storage refused (quota, blocked): the list just isn't remembered.
  }
};

/**
 * @returns {{ route: string, menuName: string | null }[]} newest first.
 * `menuName` is the navbar root menu the page sat under when it was visited,
 * captured then because only the CURRENT module's menu tree is ever loaded.
 */
export const loadRecentPages = (userId) =>
  readList(userId)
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
    userId,
    [
      { route, menuName: menuName ?? previous?.menuName ?? null },
      ...current.filter((entry) => entry.route !== route)
    ].slice(0, RECENT_PAGES_LIMIT)
  );
};
