import React from "react";
import { Controller, useWatch } from "react-hook-form";
import CustomTable from "../../../Common/TableComponents/CustomTable";

const SplitTicketFormTable = ({
  control,
  setValue,
  ticketIndex,
  totalTickets,
}) => {
  const splitTicket = useWatch({
    name: "splitTicket",
    control,
    defaultValue: [],
  });

  const passengersInfo = splitTicket[ticketIndex]?.passengersInfoSplitETicket;

  const shiftPassengerToOtherTable = (targetIndex, targetTableIndex) => {
    const sourceTable = [...passengersInfo];
    const movedItem = sourceTable.splice(targetIndex, 1)[0];
    if (!movedItem) return;

    const targetTable = [
      ...(splitTicket[targetTableIndex]?.passengersInfoSplitETicket ?? []),
    ];

    const existingLeadPax = targetTable.find((pax) => pax.isLeadPax);
    if (
      !existingLeadPax &&
      movedItem?.type === "ADT" &&
      movedItem?.isLeadPax !== true
    ) {
      movedItem.isLeadPax = true;
    }

    targetTable.push(movedItem);

    setValue(
      `splitTicket[${targetTableIndex}].passengersInfoSplitETicket`,
      targetTable,
    );
    setValue(
      `splitTicket[${ticketIndex}].passengersInfoSplitETicket`,
      sourceTable,
    );
  };

  const switchLeadPax = (index) => {
    const sourceTable = [...passengersInfo];

    const currentLeadPax = sourceTable.findIndex((pax) => pax.isLeadPax);
    setValue(
      `splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].isLeadPax`,
      true,
    );
    setValue(
      `splitTicket[${ticketIndex}].passengersInfoSplitETicket[${currentLeadPax}].isLeadPax`,
      false,
    );
  };

  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => index + 1,
    },
    {
      field: "eTicketNumber",
      headerName: "e-Ticket Number",
    },
    {
      field: "passengerName",
      headerName: "Name",
    },
    {
      field: "type",
    },
    {
      field: "passportNumber",
    },
    {
      field: "passportExpiry",
    },
    {
      field: "isLeadPax",
      headerName: "Lead Pax",
      headerClasses: "w-5",
      bodyClasses: "text-center",
      renderCell: ({ value, row, index }) => {
        return (
          <Controller
            control={control}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].isLeadPax`}
            defaultValue={value}
            render={({ field: { value } }) => {
              return row?.type === "ADT" ? (
                <input
                  className="form-check-input"
                  type="radio"
                  role="button"
                  checked={value}
                  onChange={() => switchLeadPax(index)}
                />
              ) : (
                <h6 className="m-0">N/A</h6>
              );
            }}
          />
        );
      },
    },
    {
      field: "phone",
      renderCell: ({ value, index }) => {
        return (
          <Controller
            control={control}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].phone]`}
            defaultValue={value}
            render={({ field, fieldState: { error } }) => {
              return (
                <input
                  type="tel"
                  className={`form-control table-input ${
                    error ? "border-danger" : ""
                  }`}
                  placeholder="Phone Number"
                  {...field}
                />
              );
            }}
          />
        );
      },
    },
    {
      field: "email",
      renderCell: ({ value, index }) => {
        return (
          <Controller
            control={control}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].email]`}
            defaultValue={value}
            render={({ field, fieldState: { error } }) => {
              return (
                <input
                  type="email"
                  className={`form-control table-input ${
                    error ? "border-danger" : ""
                  }`}
                  placeholder="Email"
                  {...field}
                />
              );
            }}
          />
        );
      },
    },
    {
      field: "actions",
      bodyClasses: "text-center",
      renderCell: ({ index }) => {
        return (
          <div>
            {totalTickets > 1 ? (
              new Array(totalTickets).fill(null).map((_, targetTableIndex) => {
                return (
                  targetTableIndex !== ticketIndex && (
                    <h6
                      key={targetTableIndex}
                      className="c-pointer text-decoration-underline text-center"
                      onClick={() =>
                        shiftPassengerToOtherTable(index, targetTableIndex)
                      }
                    >
                      Move To{" "}
                      {targetTableIndex === 0
                        ? "Original Ticket"
                        : `Ticket ${targetTableIndex}`}
                    </h6>
                  )
                );
              })
            ) : (
              <h6>N/A</h6>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <CustomTable columns={columns} data={passengersInfo} tableLoading={false} />
  );
};

export default SplitTicketFormTable;
