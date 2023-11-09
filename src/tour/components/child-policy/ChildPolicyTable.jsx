import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage';
import Loader from '../../../admin/Components/SharedLayouts/Loader';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton';
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination';
import { useTourDelete } from '../../tour-api/tourQueryClient';

export const ChildPolicyTable = ({
  allChildPolicy,
  page,
  size,
  cpUpdateHandler,
  allChildPolicyLoading,
  refetch,
  reset,
  setChildPolicyId: setChildPolicyIdFromParent,
  cpListTableHideHandler,
  setIsFeeApplicable,
  setCpEditorData
}) => {
  const [childPolicyId, setChildPolicyId] = useState('');

  // service Delete mutation
  const { mutate: cpDeleteMutate, isLoading: cpDeleteLoading } = useTourDelete(
    `/childPolicies/delete`,
    {
      enabled: !!childPolicyId,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data}`, 'success');
        refetch();
        reset();
        setChildPolicyIdFromParent('');
      },
      onError: (response) => {
        Swal.fire('Deleted!', `${response?.response?.data?.message}`, 'error');
      }
    }
  );

  const cpDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setChildPolicyId(id);
          cpDeleteMutate(id);
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center w-5">
              SL
            </th>
            <th scope="col" className="w-25">
              Child Policy Title
            </th>
            <th scope="col" className="w-25">
              Child Policy Type
            </th>
            <th scope="col" className="w-25">
              Max Age (Up to years)
            </th>
            <th scope="col" className="w-25">
              Fee Percentage
            </th>
            <th scope="col" className="w-25">
              Status
            </th>
            <th scope="col" className="w-25">
              Action
            </th>
          </tr>
        </thead>

        {allChildPolicyLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allChildPolicy?.content?.length ? (
              <TableEmptyMessage />
            ) : (
              allChildPolicy?.content?.map((item, idx) => {
                const {
                  id,
                  policyTitle,
                  policyDescription,
                  policyTypeField,
                  policyTypeValue,
                  maxAge,
                  feePercentage,
                  isActive
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{policyTitle}</td>
                    <td>{policyTypeValue}</td>
                    <td>{maxAge}</td>
                    <td>{feePercentage}%</td>
                    <td>
                      <i
                        className={
                          isActive
                            ? 'fa fa-circle me-1 text-success'
                            : `fa fa-circle me-1 text-danger`
                        }></i>
                      {isActive ? 'Active' : 'Inactive'}
                    </td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => {
                            cpUpdateHandler(item);
                            setCpEditorData(policyDescription);
                            cpListTableHideHandler();
                            setIsFeeApplicable(
                              policyTypeField === 'PARTIAL_FEE'
                            );
                          }}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(cpDeleteLoading && childPolicyId === id) ? (
                          <Loader cpDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              cpDeleteHandler(id);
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
        totalPages={allChildPolicy?.totalPages}
        totalRecords={allChildPolicy?.totalElements}
      />
    </>
  );
};
