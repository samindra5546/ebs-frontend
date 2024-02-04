import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';
import useFlightDelete from '../../../hooks/useFlightDelete';
import CustomTable from '../../Common/TableComponents/CustomTable';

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
  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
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
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setId(row?.id)}
            disabled={id === row?.id}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-edit"></i>
          </button>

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
