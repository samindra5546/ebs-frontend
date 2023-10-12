import React, { useState } from "react";
import TablePagination from "../../Common/TableComponents/TablePagination";
import CustomTable from "../../Common/TableComponents/CustomTable";
import Loader from "../../SharedLayouts/Loader";
import useFlightDelete from "../../../hooks/useFlightDelete";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";

const HolidayPackagesTable = ({
  data,
  setId,
  dataLoading,
  refetch,
  page,
  size,
}) => {
  const [holidayPackageDeleteId, setHolidayPackageDeleteId] = useState("");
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
      field: "serviceName",
      headerName: "Service Name",
    },
    {
      field: "platformType",
      headerName: "Platform Type",
    },

    {
      headerName: "Image",
      field: "image",
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? "https://via.placeholder.com/150x40"}
              alt=""
              className="rounded d-block"
              width={"100px"}
              height={"40px"}
            />
          </div>
        ) : (
          <span>Not Available</span>
        ),
    },
    {
      headerName: "Web Url",
      field: "webUrl",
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
      field: "description",
      headerName: "Description",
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

          {holidayPackageDeleteLoading && holidayPackageDeleteId === row?.id ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                setHolidayPackageDeleteId(row?.id);
                holidayPackageDeleteHandler(row?.id);
              }}
            >
              <i className="fa fa-trash"></i>
            </button>
          )}
        </div>
      ),
    },
  ];

  // Delete mutation
  const {
    mutate: holidayPackageDeleteMutate,
    isLoading: holidayPackageDeleteLoading,
  } = useFlightDelete({
    endpoint: "/api/HolidayPackage/Delete",
    enabled: !!holidayPackageDeleteId,
    onSuccess: (response) => {
      Swal.fire("Deleted!", `${response.data.message}`, "success");
      refetch();
      reset();
      setHolidayPackageDeleteId("");
    },
  });

  const holidayPackageDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setHolidayPackageDeleteId(id);
          holidayPackageDeleteMutate(id);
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

export default HolidayPackagesTable;
