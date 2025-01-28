import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';

const PromotionalNotificationTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  setId,
  id
}) => {
  const [notificationId, setNotificationId] = useState('');

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/PromotionalPushNotification/Delete',
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        refetch();
      }
    });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Name'
    },
    {
      field: 'targetUserName',
      renderCell: ({ value }) => {
        return convertToTitleCase(value) ?? 'N/A';
      }
    },
    {
      field: 'scheduledTime',
      renderCell: ({ value }) => {
        return value ? prettyDateTime(value, true) : 'N/A';
      }
    },
    {
      field: 'message',
      renderCell: ({ value }) => {
        return (
          <p title={value}>
            {value
              ? value?.replace(/<[^>]*>|&[a-z0-9#]+;/gi, ' ').slice(0, 15) +
                '...'
              : 'N/A'}
          </p>
        );
      }
    },
    {
      headerName: 'Image',
      field: 'bannerUrl',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'100px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      field: 'isNotificationSent',
      renderCell: ({ value }) => (value ? 'Yes' : 'No')
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setId(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={row?.id === id || row?.isNotificationSent}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && notificationId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setNotificationId(row?.id);
                  deleteHandler(row?.id);
                }}
                disabled={row?.isNotificationSent}>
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

export default PromotionalNotificationTable;
