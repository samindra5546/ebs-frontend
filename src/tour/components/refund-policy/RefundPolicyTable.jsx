import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination';
import Loader from '../../../admin/Components/SharedLayouts/Loader';
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton';
import { useTourDelete } from '../../tour-api/tourQueryClient';

export const RefundPolicyTable = ({
  allRefundPolicies,
  refundPoliciesLoading,
  page,
  size,
  refundPolicyUpdateHandler,
  refetch,
  reset,
  showTableHandler
}) => {
  const [refundPolicyId, setRefundPolicyId] = useState('');

  // Refund Policy Delete mutation
  const {
    mutate: refundPolicyDeleteMutate,
    isLoading: refundPolicyDeleteLoading
  } = useTourDelete(`/refundPolicies/delete`, {
    enabled: !!refundPolicyId,
    onSuccess: (data) => {
      console.log(data);
      Swal.fire('Deleted!', data?.data, 'success');
      refetch();
      reset();
    },
    onError: (response) => {
      Swal.fire(
        'Not Deleted!',
        `${response?.response?.data?.message}`,
        'error'
      );
    }
  });

  const refundPolicyDeleteHandler = (id) => {
    console.log({ id });
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setRefundPolicyId(id);
          refundPolicyDeleteMutate(id);
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" className="w-25 text-center">
              Refund Policy Title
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
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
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
                const { id, name, policyMethods, status } = item;
                return (
                  <tr key={index}>
                    <th className="text-center">
                      {(page - 1) * size + (index + 1)}
                    </th>
                    <td className="text-center">{name}</td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <td
                          className={`d-block align-items-center ${
                            idx === policyMethods.length - 1
                              ? ``
                              : ` border-bottom`
                          }`}
                          key={idx + 1}>
                          {policyMethod?.policyTypeName}
                        </td>
                      ))}
                    </td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <td
                          className={`d-block align-items-center ${
                            idx === policyMethods.length - 1
                              ? ``
                              : ` border-bottom`
                          }`}
                          key={idx + 1}>
                          {policyMethod?.percentage}%
                        </td>
                      ))}
                    </td>
                    <td className="text-center">
                      {policyMethods.map((policyMethod, idx) => (
                        <td
                          className={`d-block align-items-center ${
                            idx === policyMethods.length - 1
                              ? ``
                              : ` border-bottom`
                          }`}
                          key={idx + 1}>
                          {policyMethod?.priorDays}
                        </td>
                      ))}
                    </td>
                    <td className="text-center p-0">
                      {policyMethods.map((policyMethod, idx) => (
                        <td
                          className={`d-block align-items-center ${
                            idx === policyMethods.length - 1
                              ? ``
                              : ` border-bottom`
                          }`}
                          key={idx + 1}>
                          {policyMethod?.adjustmentDays}
                        </td>
                      ))}
                    </td>
                    <td>
                      <i
                        className={
                          status
                            ? 'fa fa-circle me-1 text-success'
                            : `fa fa-circle me-1 text-danger`
                        }></i>
                      {status ? 'Active' : 'Inactive'}
                    </td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => {
                            refundPolicyUpdateHandler(item);
                            showTableHandler();
                          }}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-pencil-alt"></i>
                        </button>

                        {Boolean(
                          refundPolicyDeleteLoading && refundPolicyId === id
                        ) ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              refundPolicyDeleteHandler(id);
                            }}>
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
