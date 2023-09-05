import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";

const AirlinesTable = ({
  allAirlines,
  allAirlinesLoading,
  airlineUpdateHandler,
  refetch,
}) => {
  const { page, size } = useUrlPagination();
  const [airlineId, setAirlineId] = useState("");

  // Delete mutation
  const { mutate: airlineDeleteMutation, isLoading: airlineDeleteLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/Airline/Delete/${airlineId}`),
      {
        onSuccess: () => {
          Swal.fire("Deleted!", "Entry has been deleted.", "success");

          setAirlineId("");
          // notifySuccess(response.data.message);
          refetch();
        },
        onError: handleOnErrorValidationMessage,
      },
    );

  const airlineDeleteHandler = (id) => {
    // setOpen(true);
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setAirlineId(id);
          airlineDeleteMutation();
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
      field: "name",
      headerName: "Airline Name",
    },
    {
      field: "code",
      headerName: "Airline Code",
    },
    {
      field: "isPaymentFirst",
      headerName: "Payment First",
      bodyClasses: "text-center",
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        ),
    },
    {
      field: "action",
      headerClasses: "w-10 text-center",
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => airlineUpdateHandler(row)}
            className="btn btn-primary shadow btn-xs sharp me-1"
          >
            <i className="fas fa-pencil-alt"></i>
          </button>
          {Boolean(airlineDeleteLoading && airlineId === row?.id) ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                airlineDeleteHandler(row?.id);
                setAirlineId(row?.id);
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
        data={allAirlines?.data}
        tableLoading={allAirlinesLoading}
      />

      <TablePagination
        totalPages={allAirlines?.totalPages}
        totalRecords={allAirlines?.totalRecords}
      />
    </>
  );
};

export default AirlinesTable;
