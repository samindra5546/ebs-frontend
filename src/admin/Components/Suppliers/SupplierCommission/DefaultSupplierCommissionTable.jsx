import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const DefaultSupplierCommissionTable = ({
  allSupplier,
  page,
  setPage,
  size,
  setSize,
  supplierUpdateHandler,
  allSupplierLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState("");

  // Supplier Delete mutation
  const { mutate: supplierDeleteMutate, isLoading: supplierDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/Supplier/Delete?SupplierId=${serviceId}`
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
  const supplierDeleteHandler = (id) => {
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
          mutate={supplierDeleteMutate}
        />
      )}
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col">Supplier Type</th>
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
            {allSupplier?.data?.data?.map(
              (
                {
                  supplierName,
                  supplierTypeName,
                  currencyName,
                  supplierDescription,
                  supplierCode,
                  supplierShortCode,
                  id: supplier_id,
                  supplierColorCode,
                  isActive,
                },
                idx
              ) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{supplierName}</td>
                  <td>{supplierTypeName}</td>
                  <td>{currencyName}</td>
                  <td>{supplierDescription}</td>

                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => supplierUpdateHandler(supplier_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        supplierDeleteLoading && serviceId === supplier_id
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
              )
            )}
          </tbody>
        )}
      </Table>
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
          totalPages={allSupplier?.data?.totalPages}
        />
      </div>
    </>
  );
};

export default DefaultSupplierCommissionTable;
