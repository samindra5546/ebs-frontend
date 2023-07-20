import { useReducer } from "react";

const useNotificationSetup = () => {
  const initialNotifications = [];

  const notificationReducer = (state, action) => {
    switch (action.type) {
      case "GetAllNotificationArea":
        return action.payload;

      case "EMAIL":
        return state.map((menu) => {
          if (menu.menuId === action.payload.menuId) {
            return {
              ...menu,
              isAdd: action.payload.status,
            };
          } else {
            return menu;
          }
        });

      case "SMS":
        return state.map((menu) => {
          if (menu.menuId === action.payload.menuId) {
            return {
              ...menu,
              isUpdate: action.payload.status,
            };
          } else {
            return menu;
          }
        });

      default:
        return state;
    }
  };

  const [notifications, dispatch] = useReducer(
    notificationReducer,
    initialNotifications
  );

  return {
    notifications,
    notificationDispatch: dispatch,
  };
};

export default useNotificationSetup;
