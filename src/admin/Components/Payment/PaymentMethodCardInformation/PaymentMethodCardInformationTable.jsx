import React, { Fragment, useState } from "react";
import { Table } from "react-bootstrap";

import { useMutation } from "@tanstack/react-query";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../../SharedLayouts/Toaster";
import { defaultConfirmation } from "../../../helper/defaultConfirmation";

const PaymentMethodCardInformationTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  setPage,
  size,
  setSize,
  refetch,
}) => {
  const [paymentMethodCardInfoId, setPaymentMethodCardInfoId] = useState("");

  // PaymentMethodCardInformation Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () =>
      globalAxiosInstance.delete(
        `/api/PaymentMethodCardInformation/Delete/${paymentMethodCardInfoId}`
      ),
    {
      onSuccess: () => {
        Swal.fire("Deleted!", "Entry has been deleted.", "success");
        refetch();
        setPaymentMethodCardInfoId("");
      },
      onError: ({ response }) => {
        notifyError(response.data.message ?? "Something went wrong!");
      },
    }
  );
  // PaymentMethodCardInformation default mutation
  const { mutate: defaultMutate, isLoading: defaultLoading } = useMutation(
    () =>
      globalAxiosInstance.put(
        `/api/PaymentMethodCardInformation/updateIsDefaultProperty?id=${paymentMethodCardInfoId}`
      ),
    {
      onSuccess: () => {
        Swal.fire("Default!", "Entry has been default.", "success");
        refetch();
        setPaymentMethodCardInfoId("");
      },
      onError: ({ response }) => {
        notifyError(response.data.message ?? "Something went wrong!");
      },
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodCardInfoId(id);
          deleteMutate();
        }
      });
    }
  };
  const defaultHandler = (id) => {
    if (id) {
      defaultConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPaymentMethodCardInfoId(id);
          defaultMutate();
        }
      });
    }
  };

  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col">Name</th>
            <th scope="col">Method Name</th>
            <th scope="col">channel</th>
            <th scope="col">Default</th>
            <th scope="col">Status</th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        {dataLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              data?.data?.map((item, idx) => {
                const {
                  id = "",
                  name = "",
                  paymentMethodName = "",
                  channel = "",
                  isDefault = false,
                  isActive = false,
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{paymentMethodName}</td>
                    <td>{channel}</td>

                    <td>
                      {isDefault ? (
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
                          disabled={Boolean(isDefault)}
                          onClick={() => defaultHandler(id)}
                          className="btn btn-warning shadow btn-xs sharp me-1"
                        >
                          <i class="fa-solid fa-gear"></i>
                        </button>
                        <button
                          onClick={() => updateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          deleteLoading && paymentMethodCardInfoId === id
                        ) ? (
                          <Loader deleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(id);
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

      {!!data?.data?.length && (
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
            totalPages={data?.totalPages}
          />
        </div>
      )}
    </Fragment>
  );
};

export default PaymentMethodCardInformationTable;
