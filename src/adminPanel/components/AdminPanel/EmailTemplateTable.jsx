import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';

const EmailTemplateTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  setId,
  id
}) => {
  const [emailTemplateId, setEmailTemplateId] = useState('');

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/EmailTemplate/Delete',
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        refetch();
      }
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setEmailTemplateId(id);
          deleteMutate(id);
        }
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'notificationAreaName',
      headerName: 'Notification Area'
    },
    {
      field: 'subject',
      headerName: 'Subject'
    },
    {
      field: 'notificationReceiverName',
      headerName: 'Receiver'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setId(row?.id)}
              disabled={id === row?.id}
              className="btn btn-success shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && emailTemplateId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setEmailTemplateId(row?.id);
                  deleteHandler(row?.id);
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
    <div className="table-container">
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default EmailTemplateTable;
