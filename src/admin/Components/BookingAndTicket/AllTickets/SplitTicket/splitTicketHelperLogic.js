import { useReducer } from "react";

const splitTicketHelperLogic = () => {
  const initialState = {
    orginal_ticket: [],
    split_ticket: [],
    split_size: 1,
  };

  const splitTicketHelperLogic_reducer = (state, action) => {
    switch (action.type) {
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
