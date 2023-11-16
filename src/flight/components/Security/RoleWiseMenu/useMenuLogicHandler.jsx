import { useReducer } from "react";

const useMenuLogicHandler = () => {
  const initialMenu = [];

  const menuReducer = (state, action) => {
    switch (action.type) {
      case "GetAllMenu":
        return action.payload;

      case "ADD":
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

      case "UPDATE":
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
      case "VIEW":
        return state.map((menu) => {
          if (menu.menuId === action.payload.menuId) {
            return {
              ...menu,
              isView: action.payload.status,
            };
          } else {
            return menu;
          }
        });
      case "DELETE":
        return state.map((menu) => {
          if (menu.menuId === action.payload.menuId) {
            return {
              ...menu,
              isDelete: action.payload.status,
            };
          } else {
            return menu;
          }
        });

      default:
        return state;
    }
  };

  const [menus, dispatch] = useReducer(menuReducer, initialMenu);

  return {
    menus,
    menuDispatch: dispatch,
  };
};

export default useMenuLogicHandler;
