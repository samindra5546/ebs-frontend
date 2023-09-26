import { useReducer } from "react";
const splitTicketHelper = () => {
  // initialize state
  const initialState = {
    table_data: {
      0: {
        isCurrentTicket: false,
        bookingId: "",
        supplierPnr: "",
        airlinePnr: "",
        nextAction: 0,
        subTotal: 0,
        coupon: 0,
        specialCoupon: 0,
        ait: 0,
        platformFee: 0,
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
          ...state.table_data,
          split_size: action.payload.splitSize,
        };

      // init action for intial table
      case "INIT":
        const passengersList = action.payload.data.passengers;
        const subTotal = passengersList
          ?.map((passenger) => parseInt(passenger?.totalFare))
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0);
        const grandTotal =
          subTotal -
          (action.payload.data.coupon + action.payload.data.specialCoupon) +
          action.payload.data.platformFee +
          action.payload.data.ait;
        const isCurrentTicket = action.payload.data.isCurrentTicket;

        return {
          ...state,
          table_data: {
            [action.payload.table_index]: {
              ...state.table_data[action.payload.table_index],
              isCurrentTicket: isCurrentTicket,
              subTotal: subTotal,
              grandTotal: grandTotal,
              passengers: passengersList,
              coupon: action.payload.data.coupon,
              specialCoupon: action.payload.data.specialCoupon,
              platformFee: action.payload.data.platformFee,
              ait: action.payload.data.ait,
              supplierPnr: action.payload.data.supplierPnr,
              airlinePnr: action.payload.data.airlinePnr,
              bookingId: action.payload.data.bookingId,
            },
          },
        };

      //This action will shifting table item to other table
      case "SHIFT_TABLE_ELEMENT":
        // selected element
        const targetElement = state.table_data[
          action.payload.sourceTable
        ].passengers.find(
          (item) => item.bookingPassengerId === action.payload.targetElementId,
        );

        //new source table
        const newSourceTable = state.table_data[
          action.payload.sourceTable
        ].passengers.filter(
          (element) =>
            element.bookingPassengerId !== action.payload.targetElementId,
        );
        // new remaining source table set new leadPax
        if (targetElement.isLeadPax === true) {
          const newSourceTableAdt = newSourceTable.find(
            (item) => item.type === "ADT",
          );
          if (newSourceTableAdt) {
            newSourceTableAdt.isLeadPax = true;
            [...newSourceTable, newSourceTableAdt];
          }
        }

        const newSourceTableSubTotal = newSourceTable
          .map((passenger) => parseInt(passenger.totalFare))
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0);

        //new target table
        const newTargetTable =
          state?.table_data[action.payload.targetTable]?.passengers ?? [];

        // target element push target table
        const t = newTargetTable.find(
          (item) =>
            item.bookingPassengerId === targetElement.bookingPassengerId,
        );

        if (!t) {
          // isLeadPax logic

          if (newTargetTable.length <= 0) {
            if (targetElement.type === "ADT") {
              targetElement.isLeadPax = true;
            }
          } else {
            const newT = newTargetTable?.find(
              (item) => item.isLeadPax === true,
            );

            if (Boolean(newTargetTable.length > 0) && newT) {
              targetElement.isLeadPax = false;
            } else if (
              Boolean(newTargetTable.length > 0) &&
              !newT &&
              targetElement.type === "ADT"
            ) {
              targetElement.isLeadPax = true;
            }
          }
          newTargetTable.push(targetElement);
        }
        //new target table total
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
        const item_id = action.payload.bookingPassengerId;
        const field = action.payload.target_field;
        const value = action.payload.value;
        const table_index = action.payload.table_index;
        const foundElement = state.table_data[table_index]?.passengers?.find(
          (item) => item.bookingPassengerId === item_id,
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

      //UPDATE table element action
      case "UPDATE_LEAD_PAX_TABLE_ELEMENT":
        const elementId = action.payload.bookingPassengerId;
        const targetField = action.payload.target_field;
        const checkedValue = action.payload.value;
        const table_idx = action.payload.table_index;

        const remainingAdtIsLeadPax = state.table_data[table_idx]?.passengers
          ?.filter((item) => item.type === "ADT")
          .find((item) => item.isLeadPax === true);
        if (remainingAdtIsLeadPax) {
          remainingAdtIsLeadPax[targetField] = false;
        }

        const fndElement = state.table_data[table_idx]?.passengers?.find(
          (item) => item.bookingPassengerId === elementId,
        );

        if (fndElement.type === "ADT" && fndElement[targetField] === false) {
          fndElement[targetField] = checkedValue;
        }
        return { ...state };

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
              airlinePnr: action.payload.value,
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
