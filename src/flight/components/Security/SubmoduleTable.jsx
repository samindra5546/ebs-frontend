import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import flightAPI from '../../helpers/flightAPI';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../helpers/validationMessageHandler';
import TablePagination from '../Common/TableComponents/TablePagination';
import Loader from '../SharedLayouts/Loader';
import TableEmptyMessage from '../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../SharedLayouts/TableLoaderSkeleton';

const SubmoduleTable = ({
  allSubmodules,
  page,
  size,
  submoduleUpdateHandler,
  allSubmodulesLoading,
  refetch,
  reset,
  submoduleId: submoduleIdFromParent,
  setSubmoduleId: setSubmoduleIdFromParent
}) => {
  const [submoduleId, setSubmoduleId] = useState('');

  // submodule Delete mutation
  const { mutate: submoduleDeleteMutate, isLoading: submoduleDeleteLoading } =
    useMutation(() => flightAPI.delete(`/api/Submodule/Delete/${submoduleId}`), {
      enabled: !!submoduleId,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setSubmoduleIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    });
  const submoduleDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSubmoduleId(id);
          submoduleDeleteMutate();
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
            <th scope="col" className="w-25">
              Submodule Name
            </th>
            <th scope="col" className="w-25">
              Module Name
            </th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>

        {allSubmodulesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allSubmodules?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allSubmodules?.data?.data?.map((item, idx) => {
                const { name, moduleName, id: submodule_id } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{moduleName}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => submoduleUpdateHandler(item)}
                          disabled={submoduleIdFromParent === submodule_id}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {submoduleDeleteLoading && submoduleId === submodule_id ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              submoduleDeleteHandler(submodule_id);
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
        totalPages={allSubmodules?.data?.totalPages}
        totalRecords={allSubmodules?.data?.totalRecords}
      />
    </>
  );
};

export default SubmoduleTable;
