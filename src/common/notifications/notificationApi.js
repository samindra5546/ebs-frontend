// --- third-party packages ---
import axios from 'axios';

// --- other modules ---
import tokenInterceptorInjection from '@/utilities/tokenInterceptorInjection';

// --- local ---
import {
  NOTIFICATION_API,
  NOTIFICATION_API_BASE_URL,
  NOTIFICATION_PAGE_SIZE
} from './notificationConfig';

// Its own instance, not accounting's `useGET`: that hook opens a SweetAlert on
// any 403, and this runs on every page for every user. The token interceptor
// still adds the bearer token, X-Branch-Id (which the inbox requires),
// X-Active-Route and the refresh flow. X-Active-Route carries whatever page the
// user is on, so the backend must not route-check these endpoints.
const notificationAxios = axios.create({ baseURL: NOTIFICATION_API_BASE_URL });
tokenInterceptorInjection(notificationAxios);

// Every response is `{ statusCode, message, data, details }`.
const dataOf = (response) => response?.data?.data;

const toCount = (value) => {
  const count = Number(value?.unreadCount);
  return Number.isFinite(count) ? Math.max(0, count) : undefined;
};

// GetMyNotifications' `data` is "a paged list of inbox items". The exact paged
// shape is not documented, so accept the ones this backend uses elsewhere:
// the rows as `data` (or `items`) beside the paging fields, or a bare array.
const toPage = (data) => {
  const rows = [data?.data, data?.items, data].find(Array.isArray) ?? [];
  const pageNumber = Number(data?.currentPageNumber ?? data?.pageNumber);
  const totalPages = Number(data?.totalPages);
  const hasMore =
    typeof data?.hasNextPage === 'boolean'
      ? data.hasNextPage
      : Number.isFinite(pageNumber) &&
        Number.isFinite(totalPages) &&
        pageNumber < totalPages;
  return { rows, hasMore };
};

export const fetchNotificationPage = async (pageNumber) =>
  toPage(
    dataOf(
      await notificationAxios.get(NOTIFICATION_API.list, {
        params: { pageNumber, pageSize: NOTIFICATION_PAGE_SIZE }
      })
    )
  );

export const fetchUnreadCount = async () =>
  toCount(dataOf(await notificationAxios.get(NOTIFICATION_API.unreadCount)));

// Takes the inbox item `id`, never `notificationId`. Returns the new count.
export const markNotificationsRead = async (ids) =>
  toCount(
    dataOf(await notificationAxios.patch(NOTIFICATION_API.markAsRead, { ids }))
  );

export const markAllNotificationsRead = async () =>
  toCount(
    dataOf(await notificationAxios.patch(NOTIFICATION_API.markAllAsRead))
  );

// A server without the inbox at all: this backend answers an unknown route
// with 400 (not 404), so both mean "not deployed here".
export const isMissingEndpoint = (error) =>
  [400, 404, 405, 501].includes(error?.response?.status);
