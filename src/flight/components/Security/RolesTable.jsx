import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import TablePagination from '../Common/TableComponents/TablePagination';
import Loader from '../SharedLayouts/Loader';
import TableEmptyMessage from '../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../SharedLayouts/TableLoaderSkeleton';
import useFlightDelete from '../../hooks/useFlightDelete';

const RolesTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch,
  reset,
  roleId: roleIdFromParent,
  setRoleId: setRoleIdFromParent
}) => {
  const [roleId, setRoleId] = useState('');

  // role Delete mutation
  const { mutate: roleDeleteMutate, isLoading: roleDeleteLoading } =
    useFlightDelete({
      endpoint: '/api/Role/Delete',
      enabled: !!roleId,
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        // notifySuccess(response.data.message);
        refetch();
        reset();
        setRoleIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    });

  const deleteHandler = (id) => {
    // setOpen(true);
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setRoleId(id);
          roleDeleteMutate(id);
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              SL
            </th>
            <th scope="col" className="w-50">
              Role Name
            </th>
            <th scope="col" className="text-center" style={{ width: '7%' }}>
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
                const { name, id: role_id } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => updateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                          disabled={item?.id === roleIdFromParent}>
                          <i className="fas fa-edit"></i>
                        </button>
                        {roleDeleteLoading && roleId === role_id ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(role_id);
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
    </>
  );
};

export default RolesTable;
