import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { useMutation } from "@tanstack/react-query";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import Loader from "../SharedLayouts/Loader";
import ConfirmModal from "../SharedLayouts/ConfirmModal";
import ReactPagination from "../SharedLayouts/ReactPagination";
// import "bootstrap/dist/css/bootstrap.min.css";

const ModuleTable = ({
  allModules,
  page,
  setPage,
  size,
  setSize,
  moduleUpdateHandler,
  allModulesLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [moduleId, setModuleId] = useState("");

  // Module Delete mutation
  const { mutate: moduleDeleteMutate, isLoading: moduleDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/Module/Delete?ModuleId=${moduleId}`),

      {
        enabled: !!moduleId,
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
  const moduleDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setModuleId(id);
    } else {
      setModuleId("");
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={moduleDeleteMutate}
        />
      )}
      {Boolean(allModulesLoading) ? (
        <Loader allModulesLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-50">
                Module Name
              </th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allModules?.data?.data?.map(
              ({ moduleName, id: module_id }, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{moduleName}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => moduleUpdateHandler(module_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        moduleDeleteLoading && moduleId === module_id
                      ) ? (
                        <Loader moduleDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            moduleDeleteHandler(module_id);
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
          totalPages={allModules?.data?.totalPages}
        />
      </div>
    </>
  );
};

export default ModuleTable;
