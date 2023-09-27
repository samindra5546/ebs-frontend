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
  refundPoliciesLoading,
  page,
  size,
  refundPolicyUpdateHandler,
  refetch,
  reset,
  showTableHandler,
}) => {
  const [refundPolicyId, setRefundPolicyId] = useState("");

  // Refund Policy Delete mutation
  const {
    mutate: refundPolicyDeleteMutate,
    isLoading: refundPolicyDeleteLoading,
  } = useMutation(
    () =>
      globalAxiosInstance.delete(
        `http://localhost:8089/api/v1/refundPolicies/delete/${refundPolicyId}`,
      ),
    {
      enabled: !!refundPolicyId,
      onSuccess: () => {
        Swal.fire("Deleted!", `Entry has been deleted`, "success");
        refetch();
        reset();
      },
      onError: handleOnErrorValidationMessage,
    },
  );

  const refundPolicyDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setRefundPolicyId(id);
          refundPolicyDeleteMutate();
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
            <th scope="col" className="w-25 text-center">
              Refund Policy Name
            </th>
            <th scope="col" className="w-25 text-center">
              Description
            </th>
            <th scope="col" className="w-25 text-center">
              Refund Policy Type
            </th>
            <th scope="col" className="w-25 text-center">
              Percentage
            </th>
            <th scope="col" className="w-25 text-center">
              Prior Days
            </th>
            <th scope="col" className="w-25 text-center">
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
        {refundPoliciesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allRefundPolicies?.content ? (
              <TableEmptyMessage />
            ) : (
              allRefundPolicies?.content?.map((item, index) => {
                const { id, name, description, policyMethods } = item;
                return (
                  <tr key={index}>
                    <th className="text-center">
                      {(page - 1) * size + (index + 1)}
                    </th>
                    <td className="text-center">{name}</td>
                    <td className="text-center">{description}</td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <b
                          className="m-1 d-block align-items-center border-bottom"
                          key={idx + 1}
                        >
                          {policyMethod?.policyTypeName}
                        </b>
                      ))}
                    </td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <b
                          className="m-1 d-block align-items-center border-bottom"
                          key={idx + 1}
                        >
                          {policyMethod?.percentage}%
                        </b>
                      ))}
                    </td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <b
                          className="m-1 d-block align-items-center border-bottom"
                          key={idx + 1}
                        >
                          {policyMethod?.priorDays}
                        </b>
                      ))}
                    </td>
                    <td className="text-center">
                      {policyMethods.map((policyType, idx) => (
                        <b
                          className="m-1 d-block align-items-center border-bottom"
                          key={idx + 1}
                        >
                          {policyType?.adjustmentDays}
                        </b>
                      ))}
                    </td>

                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => {
                            refundPolicyUpdateHandler(item);
                            showTableHandler();
                          }}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>

                        {Boolean(
                          refundPolicyDeleteLoading && refundPolicyId === id,
                        ) ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              refundPolicyDeleteHandler(id);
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

      <TablePagination
        totalPages={allRefundPolicies?.totalPages}
        totalRecords={allRefundPolicies?.totalElements}
      />
    </>
  );
};
