import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const RoleWiseMenuTable = ({
  allMenu,
  page,
  setPage,
  size,
  setSize,
  serviceUpdateHandler,
  allMenuLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState("");

  // service Delete mutation
  const { mutate: serviceDeleteMutate, isLoading: serviceDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/Service/Delete?ServiceId=${serviceId}`
        ),

      {
        enabled: !!serviceId,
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
      setServiceId(id);
    } else {
      setServiceId("");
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
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center">
              SL
            </th>
            <th scope="col" className="w-50">
              Menu Name
            </th>
            <th scope="col" className="text-center">
              Add
            </th>
            <th scope="col" className="text-center">
              Edit
            </th>
            <th scope="col" className="text-center">
              View
            </th>
            <th scope="col" className="text-center">
              Delete
            </th>
            <th scope="col" className="text-center">
              Action
            </th>
          </tr>
        </thead>

        <tbody>
          {!Boolean(allMenu?.isSuccess) ? (
            <tr>
              <td colSpan={7} className="text-center fs-5">
                {allMenu?.message}
              </td>
            </tr>
          ) : (
            allMenu?.data?.data?.map(
              (
                { menuText, isAdd, isUpdate, isView, isDelete, menuId },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {/* {(page - 1) * size + (idx + 1)} */}
                    {menuId}
                  </th>
                  <td>{menuText}</td>
                  <td className="text-center">
                    <input
                      id="isAdd"
                      className="form-check-input"
                      type="checkbox"
                      // checked={isAdd}
                    />
                  </td>

                  <td className="text-center">
                    <input
                      id="isUpdate"
                      className="form-check-input"
                      type="checkbox"
                      // checked={isUpdate}
                    />
                  </td>
                  <td className="text-center">
                    <input
                      id="isView"
                      className="form-check-input"
                      type="checkbox"
                      // checked={isView}
                    />
                  </td>
                  <td className="text-center">
                    <input
                      id="isDelete"
                      className="form-check-input"
                      type="checkbox"
                      // checked={isDelete}
                    />
                  </td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => serviceUpdateHandler(menuId)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(serviceDeleteLoading && serviceId === menuId) ? (
                        <Loader roleDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            serviceDeleteHandler(menuId);
                          }}
                        >
                          <i className="fa fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            )
          )}
        </tbody>
      </Table>
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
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
          totalPages={allMenu?.data?.totalPages}
        />
      </div>
      <button className="btn btn-primary w-100 mt-3">Save</button>
    </>
  );
};

export default RoleWiseMenuTable;
