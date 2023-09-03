import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import globalAxiosInstance from "../../../../helper/axiosInterceptor";
import { handleOnErrorValidationMessage } from "../../../../helper/validationMessageHandler";
import TablePagination from "../../Common/TableComponents/TablePagination";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import { notifyError, notifySuccess } from "../../SharedLayouts/Toaster";

const PaymentMethodTypeTable = ({
  allPaymentMethodTypes,
  page,
  setPage,
  size,
  setSize,
  paymentUpdateHandler,
  allPaymentMethodTypesLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [PamentMethodTypeId, setPamentMethodTypeId] = useState("");

  // payment Delete mutation
  const { mutate: paymentDeleteMutate, isLoading: paymentDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/PaymentMethodType/Delete?PamentMethodTypeId=${PamentMethodTypeId}`,
        ),

      {
        enabled: !!PamentMethodTypeId,
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: handleOnErrorValidationMessage,
      },
    );
  const paymentDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setPamentMethodTypeId(id);
    } else {
      setPamentMethodTypeId("");
    }
  };
  if (paymentDeleteLoading || allPaymentMethodTypesLoading) {
    return <Loader roleDeleteLoading />;
  }
  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={paymentDeleteMutate}
        />
      )}
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Payment Method Type
            </th>
            <th scope="col" className="text-center" style={{ width: "7%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allPaymentMethodTypesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allPaymentMethodTypes?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allPaymentMethodTypes?.data?.data?.map(
                ({ roleName, roleId: role_id }, idx) => (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{roleName}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => paymentUpdateHandler(role_id)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          paymentDeleteLoading &&
                            PamentMethodTypeId === role_id,
                        ) ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              paymentDeleteHandler(role_id);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allPaymentMethodTypes?.data?.totalPages}
        totalRecords={allPaymentMethodTypes?.data?.totalRecords}
      />
    </>
  );
};
export default PaymentMethodTypeTable;
