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
import { notifyError } from "../../SharedLayouts/Toaster";

const PaymentMethodTable = ({
  allPaymentMethods,
  page,
  setPage,
  size,
  setSize,
  paymentMethodUpdateHandler,
  allPaymentMethodLoading,
  refetch,
  reset,
  setPaymentMethodId: setPaymentMethodIdfromParent,
}) => {
  const [paymentMethodId, setPaymentMethodId] = useState("");

  // organization Delete mutation
  const {
    mutate: paymentMethodDeleteMutate,
    isLoading: paymentMethodDeleteLoading,
  } = useMutation(
    () =>
      globalAxiosInstance.delete(
        `/api/PaymentMethod/Delete/${paymentMethodId}`
      ),

    {
      enabled: !!paymentMethodId,
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
        reset();
        setPaymentMethodId("");
        setPaymentMethodIdfromParent("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );
  const paymentMethodDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodId(id);
          paymentMethodDeleteMutate();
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
            <th scope="col" className="w-50">
              Name
            </th>
            <th scope="col" className="">
              Logo
            </th>
            <th scope="col" className="">
              channel
            </th>
            <th scope="col" className="">
              Priority
            </th>
            <th scope="col" className="">
              IsCard
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allPaymentMethodLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allPaymentMethods?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allPaymentMethods?.data?.data?.map((item, i) => {
                const {
                  name,
                  logoUrl,
                  channel,
                  isCard,
                  isActive,
                  priority,
                  id,
                } = item;
                return (
                  <tr key={i}>
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{logoUrl}</td>
                    <td>{channel}</td>
                    <td>{priority}</td>
                    <td>
                      {isCard ? (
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
                          onClick={() => paymentMethodUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          paymentMethodDeleteLoading && paymentMethodId === id
                        ) ? (
                          <Loader paymentMethodDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              paymentMethodDeleteHandler(id);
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
      {allPaymentMethods?.data?.data?.length > 0 && (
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
            totalPages={allPaymentMethods?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default PaymentMethodTable;
