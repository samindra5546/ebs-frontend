import { useReducer } from "react";
const splitTicketHelper = () => {
  // initialize state
  const initialState = {
    table_data: {
      0: {
        isOriginal: false,
        supplierPnr: "",
        arilinePrn: "",
        nextAction: "",
        subTotal: 0,
        couponOffer: 0,
        grandTotal: 0,
        passengers: [],
      },
    },
    split_size: 2,
  };

  //   reducer
  const splitTicketReducer = (state = initialState, action) => {
    switch (action.type) {
      // split size action
      case "SET_SPLIT_SIZE":
        return {
          ...state,
          split_size: action.payload.splitSize,
        };

      // init action for intial table
      case "INIT":
        const passengersList = action.payload.data.passengers;
        const subTotal = passengersList
          ?.map((passenger) => parseInt(passenger?.totalFare))
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0);
        const grandTotal = subTotal + action.payload.data.couponOffer;
        const isOriginal = action.payload.data.isOriginal;

        return {
          ...state,
          table_data: {
            // ...state.table_data,
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
              isOriginal: isOriginal,
              subTotal: subTotal,
              grandTotal: grandTotal,
              passengers: passengersList,
              couponOffer: action.payload.data.couponOffer,
            },
          },
        };

      //This action will shifting table item to other table
      case "SHIFT_TABLE_ELEMENT":
        // selected element
        const targetElement = state.table_data[
          action.payload.sourceTable
        ].passengers.find((item) => item.id === action.payload.targetElementId);

        //new source table
        const newSourceTable = state.table_data[
          action.payload.sourceTable
        ].passengers.filter(
          (element) => element.id !== action.payload.targetElementId
        );
        const newSourceTableSubTotal = newSourceTable
          .map((passenger) => parseInt(passenger.totalFare))
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

        //new target table
        const newTargetTable =
          state?.table_data[action.payload.targetTable]?.passengers ?? [];
        const t = newTargetTable.find((item) => item.id === targetElement.id);
        if (!t) {
          newTargetTable.push(targetElement);
        }
        const newTargetTableTotal = newTargetTable
          .map((passenger) => parseInt(passenger.totalFare))
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

        return {
          ...state,
          table_data: {
            ...state.table_data,
            [action.payload.sourceTable]: {
              ...state.table_data[action.payload.sourceTable],
              passengers: newSourceTable,
              subTotal: newSourceTableSubTotal,
            },
            [action.payload.targetTable]: {
              ...state.table_data[action.payload.targetTable],
              passengers: newTargetTable,
              subTotal: newTargetTableTotal,
            },
          },
        };

      //UPDATE table element action
      case "UPDATE_TABLE_ELEMENT":
        const item_id = action.payload.id;
        const field = action.payload.target_field;
        const value = action.payload.value;
        const table_index = action.payload.table_index;
        const foundElement = state.table_data[table_index]?.passengers?.find(
          (item) => item.id === item_id
        );
        foundElement[field] = value;
        return {
          ...state,
          table_data: {
            ...state.table_data,
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
            },
          },
        };

      // ticket status set action
      case "SET_NEXT_ACTION":
        return {
          ...state,
          table_data: {
            ...state.table_data,
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
              nextAction: action.payload.value,
            },
          },
        };

      // supplier pnr action
      case "SET_SUPPLIER_PNR":
        return {
          ...state,
          table_data: {
            ...state.table_data,
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
              supplierPnr: action.payload.value,
            },
          },
        };

      // airline pnr action
      case "SET_AIRLINE_PNR":
        return {
          ...state,
          table_data: {
            ...state.table_data,
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
              arilinePrn: action.payload.value,
            },
          },
        };
      default:
        return state;
    }
  };

  //Reducer hook
  const [tickets, dispatch] = useReducer(splitTicketReducer, initialState);

  return {
    ticketsState: tickets,
    splitTicketdispatch: dispatch,
  };
};
export default splitTicketHelper;
