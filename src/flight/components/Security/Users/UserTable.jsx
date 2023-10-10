import React, { useState } from "react";
import Swal from "sweetalert2";
import { deleteConfirmation } from "../../../helpers/swalConfirmations";
import CustomTable from "../../Common/TableComponents/CustomTable";
import TablePagination from "../../Common/TableComponents/TablePagination";
import Loader from "../../SharedLayouts/Loader";
import useFlightDelete from "../../../hooks/useFlightDelete";
import useFlightCreate from "../../../hooks/useFlightCreate";

const UserTable = ({
  allUsers,
  page,
  size,
  userUpdateHandler,
  allUserLoading,
  refetch,
  reset,
  setUserId: setUserIdFromParent,
}) => {
  const [userId, setUserId] = useState("");

  // user Delete mutation
  const { mutate: userDeleteMutate, isLoading: userDeleteLoading } =
    useFlightDelete({
      endpoint: "/api/User/Delete",
      onSuccess: () => {
        Swal.fire("Deleted!", "Entry has been deleted.", "success");
        refetch();
        reset();
        setUserIdFromParent("");
      }
    });

  // password reset mutation
  const { mutate: passwordResetMutate } = useFlightCreate({
    endpoint: "/api/User/ResetUserPasswordByAdmin",
    onSuccess: () => {
      Swal.fire("Reset Password!", "Password has been reset.", "success");
      refetch();
    },
  });

  const userDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setUserId(id);
          userDeleteMutate(id);
        }
      });
    }
  };

  const passwordResetHandler = async (id, userName = "") => {
    if (id) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Password ${!!userName && "for " + userName}?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#9568FF",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, reset it!",
      });

      if (isConfirmed) {
        passwordResetMutate({ id });
      }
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
      field: "userName",
      headerName: "User Name",
    },
    {
      field: "email",
      headerName: "Email",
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
            title="User Update"
            className="btn btn-primary shadow btn-xs sharp me-1"
          >
            <i className="fas fa-pencil-alt"></i>
          </button>
          <button
            onClick={() => passwordResetHandler(row?.id, row?.userName)}
            className="btn btn-warning shadow btn-xs sharp me-1"
            title="Password Reset"
          >
            <i className="fas fa-key"></i>
          </button>
          {userDeleteLoading && userId === row?.id ? (
            <Loader userDeleteLoading />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="User Delete"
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

  return (
    <>
      <CustomTable
        columns={columns}
        data={allUsers?.data}
        tableLoading={allUserLoading}
      />

      <TablePagination
        totalPages={allUsers?.totalPages}
        totalRecords={allUsers?.totalRecords}
      />
    </>
  );
};

export default UserTable;
