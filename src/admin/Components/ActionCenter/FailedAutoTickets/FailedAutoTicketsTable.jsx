import React from "react";

const FailedAutoTicketsTable = () => {
  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "userName",
      headerName: "Full Name",
    },
    {
      field: "email",
      headerName: "User Email",
    },
    {
      field: "roleName",
      headerName: "User Role",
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
      field: "isSuperAdmin",
      headerName: "Super Admin",
      bodyClasses: "text-center",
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
            onClick={() => userUpdateHandler(row)}
            className="btn btn-primary shadow btn-xs sharp me-1"
          >
            <i className="fas fa-pencil-alt"></i>
          </button>
          <button
            onClick={() => passwordResetHandler(row?.id, row?.userName)}
            className="btn btn-warning shadow btn-xs sharp me-1"
          >
            <i className="fas fa-key"></i>
          </button>
          {Boolean(userDeleteLoading && userId === row?.id) ? (
            <Loader userDeleteLoading />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                userDeleteHandler(row?.id);
              }}
            >
              <i className="fa fa-trash"></i>
            </button>
          )}
        </div>
      ),
    },
  ];
  return <div>FailedAutoTicketsTable</div>;
};

export default FailedAutoTicketsTable;
