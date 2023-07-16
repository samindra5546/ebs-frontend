import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../helper/deleteConfirmation";
import Loader from "../SharedLayouts/Loader";
import ReactPagination from "../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../SharedLayouts/Toaster";

const RolesTable = ({
  allRoles,
  page,
  setPage,
  size,
  setSize,
  roleUpdateHandler,
  allRolesLoading,
  refetch,
  reset,
  setRoleId: setRoleIdFromParent,
}) => {
  const [roleId, setRoleId] = useState("");

  // role Delete mutation
  const { mutate: roleDeleteMutate, isLoading: roleDeleteLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/Role/Delete/${roleId}`),

      {
        enabled: !!roleId,
        onSuccess: () => {
          Swal.fire("Deleted!", "Entry has been deleted.", "success");
          // notifySuccess(response.data.message);
          refetch();
          reset();
          setRoleIdFromParent("");
        },
        onError: ({ response }) => {
          notifyError(response.data.message);
        },
      }
    );

  const roleDeleteHandler = (id) => {
    // setOpen(true);
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setRoleId(id);
          roleDeleteMutate();
        }
      });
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
            <th scope="col" className="w-50">
              Role Name
            </th>
            <th scope="col" className="text-center" style={{ width: "7%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allRolesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allRoles?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allRoles?.data?.map((item, idx) => {
                const { name, id: role_id } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => roleUpdateHandler(item)}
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
                );
              })
            )}
          </tbody>
        )}
      </Table>

      {allRoles?.data?.length > 0 && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              name="page"
              id="page"
              className="form-select"
              value={size}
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
            totalPages={allRoles?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default RolesTable;
