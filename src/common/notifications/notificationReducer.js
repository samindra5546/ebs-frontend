export const initialNotificationState = {
  items: [],
  unreadCount: 0,
  pageNumber: 0,
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  isError: false
};

export const ACTIONS = {
  LOAD_START: 'LOAD_START',
  LOAD_SUCCESS: 'LOAD_SUCCESS',
  LOAD_ERROR: 'LOAD_ERROR',
  LOAD_MORE_START: 'LOAD_MORE_START',
  LOAD_MORE_SUCCESS: 'LOAD_MORE_SUCCESS',
  LOAD_MORE_ERROR: 'LOAD_MORE_ERROR',
  RECEIVE: 'RECEIVE',
  MARK_READ: 'MARK_READ',
  MARK_ALL_READ: 'MARK_ALL_READ'
};

const isUnread = (item) => !item?.readAt;

// A server-sent count wins whenever there is one: it covers items this tab
// never loaded (page 3, or marked read in another tab).
const pickCount = (serverCount, fallback) =>
  Number.isFinite(serverCount)
    ? Math.max(0, serverCount)
    : Math.max(0, fallback);

export function notificationReducer(state, action) {
  switch (action?.type) {
    case ACTIONS.LOAD_START:
      return { ...state, isLoading: true, isError: false };

    case ACTIONS.LOAD_SUCCESS:
      return {
        ...state,
        items: action.page.items,
        unreadCount: action.page.unreadCount,
        hasMore: action.page.hasMore,
        pageNumber: 1,
        isLoading: false,
        isLoadingMore: false,
        isError: false
      };

    case ACTIONS.LOAD_ERROR:
      return { ...state, isLoading: false, isError: true };

    case ACTIONS.LOAD_MORE_START:
      return { ...state, isLoadingMore: true };

    case ACTIONS.LOAD_MORE_SUCCESS: {
      // Offset paging + live inserts shift every later page, so the next page
      // can repeat rows already shown. Drop those.
      const known = new Set(state.items.map((item) => item.id));
      return {
        ...state,
        items: [
          ...state.items,
          ...action.page.items.filter((item) => !known.has(item.id))
        ],
        unreadCount: action.page.unreadCount,
        hasMore: action.page.hasMore,
        pageNumber: action.pageNumber,
        isLoadingMore: false
      };
    }

    case ACTIONS.LOAD_MORE_ERROR:
      return { ...state, isLoadingMore: false };

    case ACTIONS.RECEIVE: {
      const incoming = action.notification;
      // Same id = a redelivery or an update. Same groupKey = a reminder that
      // replaces its previous version ("57 unposted" -> "63 unposted") rather
      // than stacking a new row each time the job runs.
      const replaced = state.items.find(
        (item) =>
          item.id === incoming.id ||
          (incoming.groupKey && item.groupKey === incoming.groupKey)
      );
      const delta =
        (isUnread(incoming) ? 1 : 0) - (replaced && isUnread(replaced) ? 1 : 0);

      return {
        ...state,
        items: [incoming, ...state.items.filter((item) => item !== replaced)],
        unreadCount: Math.max(0, state.unreadCount + delta)
      };
    }

    case ACTIONS.MARK_READ: {
      const ids = new Set(action.ids ?? []);
      let newlyRead = 0;
      const items = state.items.map((item) => {
        if (!ids.has(item.id) || !isUnread(item)) return item;
        newlyRead += 1;
        return { ...item, readAt: action.readAt };
      });
      return {
        ...state,
        items,
        unreadCount: pickCount(
          action.unreadCount,
          state.unreadCount - newlyRead
        )
      };
    }

    case ACTIONS.MARK_ALL_READ:
      return {
        ...state,
        items: state.items.map((item) =>
          isUnread(item) ? { ...item, readAt: action.readAt } : item
        ),
        unreadCount: pickCount(action.unreadCount, 0)
      };

    default:
      return state;
  }
}
