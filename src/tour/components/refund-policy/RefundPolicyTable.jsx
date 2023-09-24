import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import Loader from "../../../admin/Components/SharedLayouts/Loader";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";

export const RefundPolicyTable = ({
  allRefundPolicies,
  page,
  size,
  refundPolicyUpdateHandler,
  refundPolicyDeleteHandler,
  allRefundPoliciesLoading,
  // refetch,
  reset,
  setRefundPolicyId: setRefundPolicyIdFromParent,
}) => {
  // const [refundPolicyId, setRefundPolicyId] = useState(0);
  const [refundPolicyDeleteLoading, setRefundPolicyDeleteLoading] =
    useState(false);

  // Refund Policy Delete mutation
  // const {
  //   mutate: refundPolicyDeleteMutate,
  //   isLoading: refundPolicyDeleteLoading,
  // } = useMutation(
  //   () =>
  //     globalAxiosInstance.delete(`/api/RefundPolicy/Delete/${refundPolicyId}`),
  //   {
  //     enabled: !!refundPolicyId,
  //     onSuccess: (response) => {
  //       Swal.fire("Deleted!", `${response.data.message}`, "success");
  //       refetch();
  //       reset();
  //       setRefundPolicyIdFromParent("");
  //     },
  //     onError: handleOnErrorValidationMessage,
  //   },
  // );

  // const refundPolicyDeleteHandler = (id) => {
  //   if (id) {
  //     // deleteConfirmation().then((result) => {
  //     //   if (result.isConfirmed) {
  //     //     setRefundPolicyId(id);
  //     //     refundPolicyDeleteMutate();
  //     //   }
  //     // });
  //     setRefundPolicyId(id);
  //     console.log(allRefundPolicies[id]);
  //     delete allRefundPolicies[refundPolicyId];
  //     setRefundPolicies(allRefundPolicies);
  //   }
  // };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Refund Policy Name
            </th>
            <th scope="col" className="w-25">
              Refund Policy Type
            </th>
            <th scope="col" className="w-25">
              Refund Percentage
            </th>
            <th scope="col" className="w-25">
              Prior Days
            </th>
            <th scope="col" className="w-25">
              Max. Refund Adjustment Days
            </th>
            {/* <th scope="col" className="">
                Status
              </th> */}
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {!allRefundPolicies?.length ? (
            <TableEmptyMessage />
          ) : (
            allRefundPolicies?.map((item, index) => {
              const { id, name, policyMethods } = item;
              // console.log(item);
              return (
                <tr key={index}>
                  <th className="text-center">
                    {(page - 1) * size + (index + 1)}
                  </th>
                  <td>{name}</td>
                  <td>
                    {policyMethods.map((policyType, idx) => (
                      <span
                        className="badge badge-pill badge-primary m-1"
                        key={idx + 1}
                      >
                        {policyType?.policyType}
                      </span>
                    ))}
                  </td>
                  <td>
                    {policyMethods.map((policyType, idx) => (
                      <span
                        className="badge badge-pill badge-primary m-1"
                        key={idx + 1}
                      >
                        {policyType?.percentage}
                      </span>
                    ))}
                  </td>
                  <td>
                    {policyMethods.map((policyType, idx) => (
                      <span
                        className="badge badge-pill badge-primary m-1"
                        key={idx + 1}
                      >
                        {policyType?.priorDays}
                      </span>
                    ))}
                  </td>
                  <td>
                    {policyMethods.map((policyType, idx) => (
                      <span
                        className="badge badge-pill badge-primary m-1"
                        key={idx + 1}
                      >
                        {policyType?.adjustmentDays}
                      </span>
                    ))}
                  </td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => refundPolicyUpdateHandler(item)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      <button
                        className="btn btn-danger shadow btn-xs sharp"
                        onClick={() => {
                          refundPolicyDeleteHandler(id);
                        }}
                      >
                        <i className="fa fa-trash"></i>
                      </button>
                      {/*{Boolean(*/}
                      {/*  refundPolicyDeleteLoading && refundPolicyId === id,*/}
                      {/*) ? (*/}
                      {/*  <Loader roleDeleteLoading />*/}
                      {/*) : (*/}
                      {/*  <button*/}
                      {/*    className="btn btn-danger shadow btn-xs sharp"*/}
                      {/*    onClick={() => {*/}
                      {/*      refundPolicyDeleteHandler(id);*/}
                      {/*    }}*/}
                      {/*  >*/}
                      {/*    <i className="fa fa-trash"></i>*/}
                      {/*  </button>*/}
                      {/*)}*/}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </Table>

      {/*<TablePagination*/}
      {/*  totalPages={allRefundPolicies?.data?.totalPages}*/}
      {/*  totalRecords={allRefundPolicies?.data?.totalRecords}*/}
      {/*/>*/}
    </>
  );
};
