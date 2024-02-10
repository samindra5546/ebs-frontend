import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import flightAPI from '../../../helpers/flightAPI';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';

const SpecialOffersTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  id,
  setId
}) => {
  const [SpecialOfferId, setSpecialOfferId] = useState('');

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () => flightAPI.delete(`/api/SpecialOffer/Delete/${SpecialOfferId}`),
    {
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        refetch();
      },
      onError: handleOnErrorValidationMessage
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSpecialOfferId(id);
          deleteMutate();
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
      field: 'name',
      headerName: 'Name',
      headerClasses: ' sticky-col-left',
      bodyClasses: ' sticky-col-left'
    },
    {
      field: 'serviceCodeName',
      headerName: 'Service Name',
      renderCell: ({ value }) => {
        return convertToTitleCase(value);
      }
    },

    {
      field: 'platformTypeName',
      headerName: 'Platform Type'
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        return value
          ? value?.replace(/<[^>]*>|&[A-Za-z0-9#]+;/gi, ' ').slice(0, 15) +
              '...'
          : 'N/A';
      }
    },

    {
      headerName: 'Image',
      field: 'imageUrl',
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
      headerName: 'Blog Resource Path',
      field: 'webUrl',
      renderCell: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      field: 'isTrending',
      headerName: 'Is Trending',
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
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center ',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )
    },
    {
      field: 'action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setId(row?.id)}
            className="btn btn-primary shadow btn-xs sharp me-1"
            disabled={row?.id === id}>
            <i className="fas fa-edit"></i>
          </button>

          {deleteLoading && SpecialOfferId === row?.id ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                setSpecialOfferId(row?.id);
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

export default SpecialOffersTable;

