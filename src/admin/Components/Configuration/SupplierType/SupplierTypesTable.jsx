import React, { Fragment, useState } from "react";
import { Table } from "react-bootstrap";

import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const SupplierTypeTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  setPage,
  size,
  setSize,
  refetch,
}) => {
  const [supplierTypeId, setSupplierTypeId] = useState("");

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    (payload) =>
      globalAxiosInstance.delete(
        `/api/Branch/Delete?BranchId=${supplierTypeId}`
      ),

    {
      enabled: !!supplierTypeId,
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

  const deleteHandler = (id) => {
    setSupplierTypeId(id);
  };

  return (
    <>
      {Boolean(dataLoading) ? (
        <Loader />
      ) : (
        <Fragment>
          <Table responsive className="primary-table-bordered table-bordered">
            <thead className="thead-primary">
              <tr>
                <th scope="col" className="text-center" style={{ width: "3%" }}>
                  SL
                </th>
                <th scope="col" className="w-25">
                  Name
                </th>
                <th scope="col" className="w-25">
                  Description
                </th>
                <th scope="col" className="text-center" style={{ width: "5%" }}>
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {data?.data?.map((item, idx) => {
                const {
                  name = "",
                  description = "",
                  id: branch_id = "",
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{description}</td>

                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => updateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          deleteLoading && supplierTypeId === branch_id
                        ) ? (
                          <Loader deleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(idx);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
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
              totalPages={data?.totalPages}
            />
          </div>
        </Fragment>
      )}
    </>
  );
};

export default SupplierTypeTable;
