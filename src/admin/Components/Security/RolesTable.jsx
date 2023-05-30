import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import CustomPagination from "../SharedLayouts/CustomPagination";
import { PaginationControl } from "react-bootstrap-pagination-control";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { useMutation } from "@tanstack/react-query";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import CustomLoading from "../SharedLayouts/CustomLoading";
import Loader from "../SharedLayouts/Loader";
import ConfirmModal from "../SharedLayouts/ConfirmModal";
import ReactPagination from "../SharedLayouts/ReactPagination";
// import "bootstrap/dist/css/bootstrap.min.css";

const RolesTable = ({
  allRoles,
  page,
  setPage,
  size,
  setSize,
  roleUpdateHandler,
  allRolesLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [roleId, setRoleId] = useState("");

  // role Delete mutation
  const { mutate: roleDeleteMutate, isLoading: roleDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/Role/Delete?RoleId=${roleId}`),

      {
        enabled: !!roleId,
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
  const roleDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setRoleId(id);
    } else {
      setRoleId("");
    }
  };
  // if (roleDeleteLoading || allRolesLoading) {
  //   return <Loader roleDeleteLoading />;
  // }
  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={roleDeleteMutate}
        />
      )}
      {Boolean(allRolesLoading) ? (
        <Loader allRolesLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center">
                SL
              </th>
              <th scope="col" className="w-50">
                Role Name
              </th>
              <th scope="col" className="">
                Status
              </th>
              <th scope="col" className="text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allRoles?.data?.data?.map(
              ({ roleName, isActive, roleId: role_id }, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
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
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => roleUpdateHandler(role_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(roleDeleteLoading && roleId === role_id) ? (
                        <Loader roleDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            roleDeleteHandler(role_id);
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
          pagination={allRoles?.data?.totalPages}
          previous={allRoles?.data?.hasPreviousPage}
          next={allRoles?.data?.hasNextPage}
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

export default RolesTable;
