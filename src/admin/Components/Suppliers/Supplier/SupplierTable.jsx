import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const SupplierTable = ({
  allSupplier,
  page,
  setPage,
  size,
  setSize,
  supplierUpdateHandler,
  allSupplierLoading,
  refetch,
  reset,
  setSupplierId: setSupplierIdFromParent,
}) => {
  const [supplierId, setSupplierId] = useState("");

  // Supplier Delete mutation
  const { mutate: supplierDeleteMutate, isLoading: supplierDeleteLoading } =
    useMutation(
      () => globalAxiosInstance.delete(`/api/Supplier/Delete/${supplierId}`),
      {
        enabled: !!supplierId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
          reset();
          setSupplierIdFromParent("");
        },
        onError: handleOnErrorValidationMessage,
      }
    );
  const supplierDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierId(id);
          supplierDeleteMutate();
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
            <th scope="col">Supplier Name</th>
            <th scope="col">Type</th>
            <th scope="col">Currency</th>
            <th scope="col">Description</th>
            <th scope="col">Code</th>
            <th scope="col">Short Code</th>
            <th scope="col" className="text-center">
              Color
            </th>
            <th scope="col">Auto Ticket</th>
            <th scope="col">Status</th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allSupplierLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allSupplier?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allSupplier?.data?.data?.map((item, idx) => {
                const {
                  name,
                  supplierTypeName,
                  currencyName,
                  description,
                  supplierCode,
                  supplierShortCode,
                  id: supplier_id,
                  supplierColorCode,
                  isActive,
                  isAutoTicket,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{supplierTypeName}</td>
                    <td>{currencyName}</td>
                    <td>{description}</td>
                    <td>{supplierCode}</td>
                    <td>{supplierShortCode}</td>

                    <td className="text-center">
                      <input
                        type="color"
                        className=""
                        disabled
                        defaultValue={supplierColorCode ?? ""}
                      />
                    </td>
                    <td>
                      {isAutoTicket ? (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-success me-1"></i> Yes
                        </div>
                      ) : (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i> No
                        </div>
                      )}
                    </td>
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
                          onClick={() => supplierUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          supplierDeleteLoading && supplierId === supplier_id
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

      {!!allSupplier?.data?.totalRecords && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
              name="page"
              id="page"
              className="form-select"
              onChange={(e) => setSize(e.target.value)}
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
      )}
    </>
  );
};

export default SupplierTable;
