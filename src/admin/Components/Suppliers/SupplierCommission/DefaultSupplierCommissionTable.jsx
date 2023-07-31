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
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const DefaultSupplierCommissionTable = ({
  allSupplierCommissions,
  page,
  setPage,
  size,
  setSize,
  supplierUpdateHandler,
  allSupplierLoading,
  refetch,
  reset,
  setSupplierCommissionId: setSupplierCommissionIdFromParent,
}) => {
  const [supplierCommissionId, setSupplierCommissionId] = useState("");

  // Supplier Delete mutation
  const {
    mutate: supplierCommissionDeleteMutate,
    isLoading: supplierDeleteLoading,
  } = useMutation(
    (payload) =>
      globalAxiosInstance.delete(
        `/api/DefaultSupplierCommission/Delete/${supplierCommissionId}`
      ),

    {
      enabled: !!supplierCommissionId,
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        notifySuccess(response.data.message);
        refetch();
        reset();
        setSupplierCommissionId("");
        setSupplierCommissionIdFromParent("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );
  const supplierDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierCommissionId(id);
          supplierCommissionDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col">Supplier</th>
            <th scope="col">Commission Type</th>
            <th scope="col">Commission Value</th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allSupplierLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allSupplierCommissions?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allSupplierCommissions?.data?.data?.map((item, idx) => {
                const {
                  supplierName,
                  commissionType,
                  commissionValue,
                  id: supplier_id,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{supplierName}</td>
                    <td>{commissionType === "F" ? "Fixed" : "Percentage"}</td>
                    <td>{commissionValue}</td>

                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => supplierUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          supplierDeleteLoading &&
                            supplierCommissionId === supplier_id
                        ) ? (
                          <Loader supplierDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              supplierDeleteHandler(supplier_id);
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

      {allSupplierCommissions?.data?.data?.length > 0 && (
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
            totalPages={allSupplierCommissions?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default DefaultSupplierCommissionTable;
