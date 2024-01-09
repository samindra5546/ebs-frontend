import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import flightAPI from '../../../helpers/flightAPI';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import { notifySuccess } from '../../SharedLayouts/Toaster';

const DefaultSupplierCommissionTable = ({
  allSupplierCommissions,
  page,
  size,
  supplierUpdateHandler,
  allSupplierLoading,
  refetch,
  reset,
  supplierCommissionId: supplierCommissionIdFromParent,
  setSupplierCommissionId: setSupplierCommissionIdFromParent
}) => {
  const [supplierCommissionId, setSupplierCommissionId] = useState('');

  // Supplier Delete mutation
  const {
    mutate: supplierCommissionDeleteMutate,
    isLoading: supplierDeleteLoading
  } = useMutation(
    () =>
      flightAPI.delete(
        `/api/DefaultSupplierCommission/Delete/${supplierCommissionId}`
      ),

    {
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        notifySuccess(response.data.message);
        refetch();
        reset();
        setSupplierCommissionId('');
        setSupplierCommissionIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    }
  );
  const supplierDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierCommissionId(id);
          supplierCommissionDeleteMutate();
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
            <th scope="col">Supplier</th>
            <th scope="col">Commission Type</th>
            <th scope="col">Commission Value</th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>

        {allSupplierLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allSupplierCommissions?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allSupplierCommissions?.data?.data?.map((item, idx) => {
                const {
                  supplierName,
                  commissionType,
                  commissionValue,
                  id: supplier_id
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{supplierName}</td>
                    <td>{commissionType === 'F' ? 'Flat' : 'Percentage'}</td>
                    <td>{commissionValue?.toLocaleString('en-IN')}</td>

                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => supplierUpdateHandler(supplier_id)}
                          disabled={
                            supplierCommissionIdFromParent === supplier_id
                          }
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {supplierDeleteLoading &&
                        supplierCommissionId === supplier_id ? (
                          <Loader supplierDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              supplierDeleteHandler(supplier_id);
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
        totalPages={allSupplierCommissions?.data?.totalPages}
        totalRecords={allSupplierCommissions?.data?.totalRecords}
      />
    </>
  );
};

export default DefaultSupplierCommissionTable;
