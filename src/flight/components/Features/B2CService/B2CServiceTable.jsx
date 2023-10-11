import React, { useState } from "react";
import TablePagination from "../../Common/TableComponents/TablePagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import Loader from "../../SharedLayouts/Loader";
import useFlightDelete from "../../../hooks/useFlightDelete";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";

const B2CServiceTable = ({ data, setId, dataLoading, refetch, page, size }) => {
  const [b2cDeleteServiceId, setB2cDeleteServiceId] = useState("");
  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center sticky-col-left",
      bodyClasses: "text-center fw-bold sticky-col-left",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "name",
      headerName: "Name",
      headerClasses: " sticky-col-left",
      bodyClasses: " sticky-col-left",
    },
    {
      headerName: "Icon Url",
      field: "iconUrl",
      renderCell: ({ value }) =>
        value ? (
          <a href={value} target="_blank" rel="noopener noreferrer">
            Click to view
          </a>
        ) : (
          <span>Not Available</span>
        ),
    },
    {
      headerName: "Background Url",
      field: "backgroundUrl",
      renderCell: ({ value }) =>
        value ? (
          <a href={value} target="_blank" rel="noopener noreferrer">
            Click to view
          </a>
        ) : (
          <span>Not Available</span>
        ),
    },

    {
      field: "isFeatured",
      headerName: "Featured",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> YES
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> NO
          </div>
        ),
    },
    {
      field: "action",
      headerClasses: "w-10 text-center",
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setId(row?.id)}
            className="btn btn-primary shadow btn-xs sharp me-1"
          >
            <i className="fas fa-pencil-alt"></i>
          </button>

          {b2cServiceDeleteLoading && b2cDeleteServiceId === row?.id ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                setB2cDeleteServiceId(row?.id);
                b2cServiceDeleteHandler(row?.id);
              }}
            >
              <i className="fa fa-trash"></i>
            </button>
          )}
        </div>
      ),
    },
  ];

  // currency coversrion Delete mutation
  const { mutate: b2cServiceDeleteMutate, isLoading: b2cServiceDeleteLoading } =
    useFlightDelete({
      endpoint: "/api/B2CService/Delete",
      enabled: !!b2cDeleteServiceId,
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
        reset();
        setB2cDeleteServiceId("");
      },
    });

  const b2cServiceDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setB2cDeleteServiceId(id);
          b2cServiceDeleteMutate(id);
        }
      });
    }
  };

  return (
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default B2CServiceTable;
