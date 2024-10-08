import React, { useState } from 'react';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';

const B2CServiceTable = ({
  data,
  setId,
  dataLoading,
  refetch,
  page,
  size,
  b2cServiceId
}) => {
  const [b2cDeleteServiceId, setB2cDeleteServiceId] = useState('');
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Name',
      headerClasses: ' sticky-col-left',
      bodyClasses: ' sticky-col-left'
    },
    {
      field: 'serviceName',
      headerName: 'Service Name',
      renderCell: ({ value }) => {
        return convertToTitleCase(value);
      }
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        return value
          ? value?.replace(/<[^>]*>|&[a-z0-9#]+;/gi, ' ').slice(0, 15) +
              '...'
          : 'N/A';
      }
    },
    {
      field: 'platformTypeName',
      headerName: 'Platform Type'
    },
    {
      headerName: 'Banner Image',
      field: 'bannerPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },
    {
      headerName: 'Icon',
      field: 'iconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      headerName: 'Featured Icon',
      field: 'featuredIconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      headerName: 'Active Featured Icon',
      field: 'activeFeaturedIconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt="Active Featured Icon"
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      field: 'isFeatured',
      headerName: 'Featured',
      bodyClasses: 'text-center ',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> YES
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> NO
          </div>
        )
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
              disabled={row?.id === b2cServiceId}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {b2cServiceDeleteLoading && b2cDeleteServiceId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setB2cDeleteServiceId(row?.id);
                  b2cServiceDeleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Delete mutation
  const { mutate: b2cServiceDeleteMutate, isLoading: b2cServiceDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/B2CService/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        setB2cDeleteServiceId('');
      }
    });

  const b2cServiceDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setB2cDeleteServiceId(id);
          b2cServiceDeleteMutate(id);
        }
      });
    }
  };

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

export default B2CServiceTable;
