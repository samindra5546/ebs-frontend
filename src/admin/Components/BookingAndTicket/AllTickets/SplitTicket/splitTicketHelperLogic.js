import { useReducer } from "react";

const splitTicketHelperLogic = () => {
  const initialState = {
    tableData: {
      0: [],
    },
    split_size: 2,
  };

  const splitTicketHelperLogic_reducer = (state, action) => {
    switch (action.type) {
      case "INIT":
        return {
          ...state,
          tableData: {
            0: action.payload.data,
          },
        };
      case "SET_SPLIT_SIZE":
        return {
          ...state,
          split_size: action.payload,
        };

      /* 

        payload:{
          targetTable: 2,
          sourceTable: 0,
          targetElementId: 2
        }
      */

      case "SHIFT_TABLE_ELEMENT":
        // target element
        const targetElement = state.tableData[action.payload.sourceTable].find(
          (item) => item.id === action.payload.targetElementId
        );

        // new source table
        const newSourceTable = state.tableData[
          action.payload.sourceTable
        ].filter((item) => item.id !== action.payload.targetElementId);

        // new target table
        const newTargetTable =
          state.tableData[action.payload.targetTable] ?? [];
        const t = newTargetTable.find((item) => item.id === targetElement.id);
        if (!t) {
          newTargetTable.push(targetElement);
        }

        return {
          ...state,
          tableData: {
            ...state.tableData,
            [action.payload.targetTable]: newTargetTable,
            [action.payload.sourceTable]: newSourceTable,
          },
        };

      default:
        return state;
    }
  };

  const [splitTicketHelperLogic_state, dispatch] = useReducer(
    splitTicketHelperLogic_reducer,
    initialState
  );

  return {
    splitTicketHelperLogic_reducer,
    initialState,
    splitTicketHelperLogic_state,
    splitTicketHelperLogic_dispatch: dispatch,
  };
};
export default splitTicketHelperLogic;
