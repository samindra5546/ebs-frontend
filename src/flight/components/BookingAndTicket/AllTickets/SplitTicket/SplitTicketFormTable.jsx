import React from "react";
import { Controller, useFieldArray, useWatch } from "react-hook-form";
import PhoneNumberInputController from "../../../Common/FormComponents/PhoneNumberInputController";
import TextInputController from "../../../Common/FormComponents/TextInputController";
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

  console.log(splitTicket);

  const { fields: passengersInfo, replace: passengersReplace } = useFieldArray({
    control,
    name: `splitTicket[${ticketIndex}].passengersInfoSplitETicket`,
  });

  const shiftPassengerToOtherTable = (targetIndex, targetTableIndex) => {
    const sourceTable = passengersInfo.slice();
    const movedItem = sourceTable.splice(targetIndex, 1)[0];
    if (!movedItem) return;

    const targetTable = [
      ...(splitTicket[targetTableIndex]?.passengersInfoSplitETicket ?? []),
    ];

    const leadPaxExists = targetTable.some((pax) => pax.isLeadPax === true);
    if (
      !leadPaxExists &&
      Boolean(
        movedItem.type === "ADT" ||
          movedItem.type === "CHD" ||
          movedItem.type === "CNN",
      ) &&
      !movedItem.isLeadPax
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
    passengersReplace(
      passengersInfo.map((passenger, psgIndex) => ({
        ...passenger,
        isLeadPax: psgIndex === index,
      })),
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
    // {
    //   field: "passportExpiry",
    // },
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
              return (
                <input
                  className="form-check-input"
                  type="radio"
                  role="button"
                  disabled={
                    row?.type !== "ADT" &&
                    row?.type !== "CHD" &&
                    row?.type !== "CNN"
                  }
                  checked={value}
                  onChange={() => switchLeadPax(index)}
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
          <TextInputController
            control={control}
            defaultValue={value}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].email]`}
            placeholder="Enter Email"
            hideErrorMessage
          />
        );
      },
    },
    {
      field: "phone",
      renderCell: ({ value, index }) => {
        return (
          <PhoneNumberInputController
            control={control}
            defaultValue={value}
            name={`splitTicket[${ticketIndex}].passengersInfoSplitETicket[${index}].phone]`}
            countryCodeKey="phoneCountryCode"
            hideErrorMessage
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
    <CustomTable
      columns={columns}
      data={passengersInfo}
      tableLoading={false}
      responsive={false}
    />
  );
};

export default SplitTicketFormTable;
