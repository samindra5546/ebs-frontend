import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../../SharedLayouts/Toaster";

const UserTable = ({
  allUsers,
  page,
  setPage,
  size,
  setSize,
  userUpdateHandler,
  allUserLoading,
  refetch,
  reset,
  setUserId: setUserIdFromParent,
}) => {
  const [userId, setUserId] = useState("");

  // user Delete mutation
  const { mutate: userDeleteMutate, isLoading: userDeleteLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/User/Delete/${userId}`),

      {
        onSuccess: () => {
          Swal.fire("Deleted!", "Entry has been deleted.", "success");
          refetch();
          reset();
          setUserIdFromParent("");
        },
        onError: ({ response }) => {
          notifyError(response.data.message);
        },
      }
    );

  // password reset mutation
  const { mutate: passwordResetMutate, isLoading: passwordResetLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.post("/api/User/ResetUserPasswordByAdmin", payload),
      {
        onSuccess: () => {
          Swal.fire("Reset Password!", "Password has been reset.", "success");
          refetch();
        },
        onError: ({ response }) => {
          notifyError(response.data.message);
        },
      }
    );

  const userDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setUserId(id);
          userDeleteMutate();
        }
      });
    }
  };

  const passwordResetHandler = async (id, userName = "") => {
    if (!!id) {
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

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="">
              User Name
            </th>
            <th scope="col" className="">
              User Email
            </th>
            <th scope="col" className="">
              User Role
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="">
              Super Admin
            </th>
            <th scope="col" className="text-center" style={{ width: "10%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allUserLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allUsers?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allUsers?.data?.map((item, idx) => {
                const {
                  userName,
                  email,
                  roleName,
                  isActive,
                  isSuperAdmin,
                  id: user_id,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{userName}</td>
                    <td>{email}</td>
                    <td>{roleName}</td>
                    <td>
                      {isActive ? (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-success me-1"></i>{" "}
                          Active
                        </div>
                      ) : (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i>{" "}
                          Inactive
                        </div>
                      )}
                    </td>
                    <td>
                      {isSuperAdmin ? (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-success me-1"></i> YES
                        </div>
                      ) : (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i> NO
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => userUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        <button
                          onClick={() =>
                            passwordResetHandler(user_id, userName)
                          }
                          className="btn btn-warning shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-key"></i>
                        </button>
                        {Boolean(userDeleteLoading && userId === user_id) ? (
                          <Loader userDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              userDeleteHandler(user_id);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
      {allUsers?.data?.length > 0 && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
              name="page"
              id="page"
              className="form-select"
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          <ReactPagination
            currentPage={page}
            setCurrentPage={setPage}
            totalPages={allUsers?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default UserTable;
