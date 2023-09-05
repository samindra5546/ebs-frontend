import { useReducer } from "react";

const useNotificationSetup = () => {
  const initialNotifications = [];

  const notificationReducer = (state, action) => {
    switch (action.type) {
      case "GetAllNotificationArea":
        return action.payload;

      case "EMAIL":
        return state.map((notification) => {
          if (
            notification.notificationAreaId ===
            action.payload.notificationAreaId
          ) {
            return {
              ...notification,
              isEmailSend: action.payload.status,
            };
          } else {
            return notification;
          }
        });

      case "SMS":
        return state.map((notification) => {
          if (
            notification.notificationAreaId ===
            action.payload.notificationAreaId
          ) {
            return {
              ...notification,
              isSmsSend: action.payload.status,
            };
          } else {
            return notification;
          }
        });

      default:
        return state;
    }
  };

  const [notifications, dispatch] = useReducer(
    notificationReducer,
    initialNotifications,
  );

  return {
    notifications,
    notificationDispatch: dispatch,
  };
};

export default useNotificationSetup;
