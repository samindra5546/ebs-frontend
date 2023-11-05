import React, { useEffect, useState } from "react";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import useUrlPagination from "../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import { useDeleteCheapestFlightData } from "./useCheapestFlightData";

export const CheapestFlightTable = ({
  allCheapestFlights,
  cheapestFlightsLoading,
  cheapestFlightsUpdateHandler,
  refetch,
}) => {
  const { page, size } = useUrlPagination();
  const [cheapestFlightId, setCheapestFlightId] = useState("");

  const {
    mutate: deleteCheapestFlightMutation,
    isSuccess: deleteCheapestFlightSuccess,
    isLoading: deleteLoading,
  } = useDeleteCheapestFlightData();

  useEffect(() => {
    if (deleteCheapestFlightSuccess) {
      refetch();
    }
  }, [deleteCheapestFlightSuccess]);

  const cheapestFlightsDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCheapestFlightId(id);
          deleteCheapestFlightMutation(id);
        }
      });
    }
  };

  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "tripTypeName",
      headerName: "Trip Type",
    },
    {
      field: "originAirportName",
      headerName: "Origin Airport",
    },
    {
      field: "destinationAirportName",
      headerName: "Destination Airport",
    },
    {
      field: "startFromAmount",
      headerName: "Start Fare Amount",
      renderCell: ({ value }) => value?.toLocaleString("en-IN") ?? 0,
    },
    {
      field: "isActive",
      headerName: "Status",
      bodyClasses: "text-center",
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        ),
    },
    {
      field: "action",
      headerClasses: "w-10 text-center",
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => cheapestFlightsUpdateHandler(row)}
            className="btn btn-primary shadow btn-xs sharp me-1"
          >
            <i className="fas fa-pencil-alt"></i>
          </button>
          {deleteLoading && cheapestFlightId === row?.id ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                cheapestFlightsDeleteHandler(row?.id);
              }}
            >
              <i className="fa fa-trash"></i>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={allCheapestFlights?.data}
        tableLoading={cheapestFlightsLoading}
      />

      <TablePagination
        totalPages={allCheapestFlights?.totalPages}
        totalRecords={allCheapestFlights?.totalRecords}
      />
    </>
  );
};
