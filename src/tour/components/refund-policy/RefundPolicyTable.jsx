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

const RefundPolicyTable = ({
                        allRefundPolicies: allRefundPolicies,
                        page,
                        size,
                        refundPolicyUpdateHandler,
                        allRefundPoliciesLoading,
                        refetch,
                        reset,
                        setRefundPolicyId: setRefundPolicyIdFromParent,
                      }) => {
  const [refundPolicyId, setRefundPolicyId] = useState("");

  // compnay Delete mutation
  // const { mutate: refundPolicyDeleteMutate, isLoading: refundPolicyDeleteLoading } =
  //   useMutation(
  //     () => globalAxiosInstance.delete(`/api/Company/Delete/${refundPolicyId}`),
  //     {
  //       enabled: !!refundPolicyId,
  //       onSuccess: (response) => {
  //         Swal.fire("Deleted!", `${response.data.message}`, "success");
  //         refetch();
  //         reset();
  //         setRefundPolicyIdFromParent("");
  //       },
  //       onError: handleOnErrorValidationMessage,
  //     },
  //   );
  // const refundPolicyDeleteHandler = (id) => {
  //   if (id) {
  //     deleteConfirmation().then((result) => {
  //       if (result.isConfirmed) {
  //         setRefundPolicyId(id);
  //         refundPolicyDeleteMutate();
  //       }
  //     });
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
            Refund Policy Title
          </th>
          <th scope="col" className="w-25">
            Refund Policy Description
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

        </tbody>
      </Table>

      {/*<TablePagination*/}
      {/*  totalPages={allRefundPolicies?.data?.totalPages}*/}
      {/*  totalRecords={allRefundPolicies?.data?.totalRecords}*/}
      {/*/>*/}
    </>
  );
};

export default RefundPolicyTable;
