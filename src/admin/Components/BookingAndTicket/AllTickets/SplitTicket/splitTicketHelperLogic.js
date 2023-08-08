import { useReducer } from "react";

const splitTicketHelperLogic = () => {
  const initialState = {
    tableData: {
      0: [],
    },
    orginal_ticket: [],
    split_ticket: [
      {
        id: 1,
        data: [],
      },
    ],
    split_size: 1,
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

      /* 

        payload:{
          targetTable: 2,
          sourceTable: 0,
          targetElementId: 2
        }
      */

      case "SHIFTTABLEELEMENT":
        const targetElement = state.tableData[action.payload.targetTable].find(
          (item) => item.id === action.payload.targetElementId
        );

        const newSourceTable = state.tableData[
          action.payload.sourceTable
        ].filter((item) => item.id !== action.payload.targetElementId);

        const t = state.tableData[action.payload.targetTable] ?? [];
        const newTargetTable = [...t, targetElement];

        return {
          ...state,
          tableData: {
            ...state.tableData,
            [action.payload.targetTable]: newTargetTable,
            [action.payload.sourceTable]: newSourceTable,
          },
        };

      // GETTING ALL ORGINAL TICKET
      case "GETALL":
        return { ...state, orginal_ticket: action.payload };

      // SPLIT SIZE FOR TICKET
      case "SPLIT_SIZE":
        return { ...state, split_size: action.payload };

      // SPLIT TICKET
      case "SPLIT_TICKET":
        return {
          ...state,
          orginal_ticket: state.orginal_ticket.filter(
            (item, idx) => item.id !== action.payload.id
          ),
          split_ticket: [
            ...state.split_ticket,
            state.orginal_ticket.find(
              (item, idx) => item.id === action.payload.id
            ),
          ],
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
