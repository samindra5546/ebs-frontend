import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useSecurityDelete from '../../hooks/useSecurityDelete';

const SubmoduleTable = ({
  allSubmodules,
  page,
  size,
  allSubmodulesLoading,
  refetch,
  reset,
  submoduleId: submoduleIdFromParent,
  setSubmoduleId: setSubmoduleIdFromParent
}) => {
  const [submoduleId, setSubmoduleId] = useState('');

  // submodule Delete mutation
  const { mutate: submoduleDeleteMutate, isLoading: submoduleDeleteLoading } =
    useSecurityDelete({
      endpoint: '/api/Submodule/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setSubmoduleIdFromParent('');
      }
    });

  const submoduleDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSubmoduleId(id);
          submoduleDeleteMutate(id);
        }
      });
    }
  };

  const tableColums = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Submodule Name'
    },
    {
      field: 'moduleName',
      headerName: 'Module Name'
    },
    {
      field: 'actions',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setSubmoduleIdFromParent(row?.id)}
              disabled={submoduleIdFromParent === row?.id}
              className="btn btn-success shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {submoduleDeleteLoading && submoduleId === row?.id ? (
              <Loader roleDeleteLoading />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  submoduleDeleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <>
      <SimpleTableBuilder
        columns={tableColums}
        data={allSubmodules?.data?.data}
        tableLoading={allSubmodulesLoading}
      />

      <TablePagination
        totalPages={allSubmodules?.data?.totalPages}
        totalRecords={allSubmodules?.data?.totalRecords}
      />
    </>
  );
};

export default SubmoduleTable;
