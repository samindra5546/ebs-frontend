import React, { useState } from "react";
import { Table } from "react-bootstrap";
import { useMutation } from "@tanstack/react-query";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";

const SupplierTable = ({
  allSupplier,
  page,
  setPage,
  size,
  setSize,
  serviceUpdateHandler,
  allSupplierLoading,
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
      {Boolean(allSupplierLoading) ? (
        <Loader allSupplierLoading />
      ) : (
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
              <th scope="col">Status</th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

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
                  <td>{supplierCode}</td>
                  <td>{supplierShortCode}</td>

                  <td className="text-center">
                    <input
                      type="color"
                      className=""
                      disabled
                      value={supplierColorCode}
                    />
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
                        onClick={() => serviceUpdateHandler(supplier_id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        serviceDeleteLoading && serviceId === supplier_id
                      ) ? (
                        <Loader roleDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            serviceDeleteHandler(supplier_id);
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
          totalPages={allSupplier?.data?.totalPages}
        />
      </div>
    </>
  );
};

export default SupplierTable;
