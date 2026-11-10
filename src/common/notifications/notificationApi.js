// --- third-party packages ---
import axios from 'axios';

// --- other modules ---
import tokenInterceptorInjection from '@/utilities/tokenInterceptorInjection';

// --- local ---
import {
  NOTIFICATION_API,
  NOTIFICATION_BASE_URL,
  NOTIFICATION_PAGE_SIZE
} from './notificationConfig';

// Its own instance, not accounting's `useGET`: that hook opens a SweetAlert on
// any 403, and this runs on every page for every user. The token interceptor
// still adds the bearer token, X-Branch-Id, X-Active-Route and the refresh
// flow. Note X-Active-Route carries whatever page the user is on, so the
// backend must not route-check these endpoints.
const notificationAxios = axios.create({ baseURL: NOTIFICATION_BASE_URL });
tokenInterceptorInjection(notificationAxios);

// The agreed body is the app's usual paged envelope plus `unreadCount`:
// { data: [...], totalRecords, currentPageNumber, pageSize, totalPages,
//   hasNextPage, hasPreviousPage, unreadCount }.
// Also accepts it wrapped once more in `data`, which some services do.
const toPage = (body) => {
  const envelope = Array.isArray(body?.data) ? body : (body?.data ?? {});
  return {
    items: Array.isArray(envelope?.data) ? envelope.data : [],
    unreadCount: Number(envelope?.unreadCount) || 0,
    hasMore: Boolean(envelope?.hasNextPage)
  };
};

export const fetchNotificationPage = async (pageNumber) => {
  const { data } = await notificationAxios.get(NOTIFICATION_API.list, {
    params: { PageNumber: pageNumber, PageSize: NOTIFICATION_PAGE_SIZE }
  });
  return toPage(data);
};

export const markNotificationsRead = (ids) =>
  notificationAxios.put(NOTIFICATION_API.markAsRead, { ids });

export const markAllNotificationsRead = () =>
  notificationAxios.put(NOTIFICATION_API.markAllAsRead);
