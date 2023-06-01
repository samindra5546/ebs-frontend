import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import CustomPagination from "../../SharedLayouts/CustomPagination";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const UserTable = ({
  allUsers,
  page,
  setPage,
  size,
  setSize,
  userUpdateHandler,
  allUserLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");

  // service Delete mutation
  const { mutate: serviceDeleteMutate, isLoading: userDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/User/Delete?UserId=${userId}`),

      {
        enabled: !!userId,
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );
  const serviceDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setUserId(id);
    } else {
      setUserId("");
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={serviceDeleteMutate}
        />
      )}
      {Boolean(allUserLoading) ? (
        <Loader allUserLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center">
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
              <th scope="col" className="text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allUsers?.data?.data?.map(
              (
                {
                  userName,
                  emailId,
                  roleName,
                  isActive,
                  isSuperAdmin,
                  id: user_id,
                },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{userName}</td>
                  <td>{emailId}</td>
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
                        onClick={() => userUpdateHandler(user_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(userDeleteLoading && userId === user_id) ? (
                        <Loader userDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            serviceDeleteHandler(user_id);
                          }}
                        >
                          <i className="fa fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </Table>
      )}
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
            name="page"
            id="page"
            className="form-control"
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>
        <CustomPagination
          page={page}
          setPage={setPage}
          pagination={allUsers?.data?.totalPages}
          previous={allUsers?.data?.hasPreviousPage}
          next={allUsers?.data?.hasNextPage}
        />
        {/* <ReactPagination
          pageCount={allRoles?.data?.totalPages}
          page={page}
          setPage={setPage}
        /> */}
        {/* <PaginationControl
          page={page}
          between={1}
          total={Math.ceil(allRoles?.data?.totalRecords / page)}
          limit={1}
          changePage={(page) => {
            setPage(page);
            console.log(page);
          }}
          ellipsis={1}
        /> */}
      </div>
    </>
  );
};

export default UserTable;
