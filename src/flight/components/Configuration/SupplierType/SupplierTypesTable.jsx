import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';

import { useMutation } from '@tanstack/react-query';
import Swal from 'sweetalert2';
import flightAPI from '../../../helpers/flightAPI';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

const SupplierTypeTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch,
  reset,
  supplierTypeId: supplierTypeIdFromParent,
  setSupplierTypeId: setSupplierTypeIdFromParent
}) => {
  const [supplierTypeId, setSupplierTypeId] = useState('');

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () => flightAPI.delete(`/api/SupplierType/Delete/${supplierTypeId}`),
    {
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setSupplierTypeIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierTypeId(id);
          deleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Fragment>
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: '3%' }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Name
              </th>
              <th scope="col" className="w-25">
                Description
              </th>
              <th scope="col" className="text-center" style={{ width: '5%' }}>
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
                  const { name = '', description = '', id = '' } = item;
                  return (
                    <tr key={idx}>
                      <th className="text-center">
                        {(page - 1) * size + (idx + 1)}
                      </th>
                      <td>{name}</td>
                      <td>{description}</td>

                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            onClick={() => updateHandler(item?.id)}
                            className="btn btn-primary shadow btn-xs sharp me-1"
                            disabled={item?.id === supplierTypeIdFromParent}>
                            <i className="fas fa-edit"></i>
                          </button>
                          {deleteLoading && supplierTypeId === id ? (
                            <Loader deleteLoading />
                          ) : (
                            <button
                              className="btn btn-danger shadow btn-xs sharp"
                              onClick={() => {
                                deleteHandler(id);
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
          totalPages={data?.totalPages}
          totalRecords={data?.totalRecords}
        />
      </Fragment>
    </>
  );
};

export default SupplierTypeTable;
