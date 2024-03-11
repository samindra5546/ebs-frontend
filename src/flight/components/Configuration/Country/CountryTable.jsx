import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightDelete from '../../../hooks/useFlightDelete';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';

const CountryTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch,
  id,
  reset,
  setCountryId: setCountryIdFromParent
}) => {
  const [countryId, setCountryId] = useState('');

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
    endpoint: '/api/Country/Delete',
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
      setCountryId('');
      refetch();
      reset();
      setCountryIdFromParent('');
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCountryId(id);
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
      headerName: 'Country Name'
    },
    {
      field: 'shortCode',
      headerName: 'Code'
    },
    {
      field: 'nationality',
      headerName: 'Nationality'
    },

    {
      field: 'action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => updateHandler(row?.id)}
            disabled={id === row?.id}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-edit"></i>
          </button>
          {deleteLoading && countryId === row?.id ? (
            <Loader />
          ) : (
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                deleteHandler(row?.id);
                setCountryId(row?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
};

export default CountryTable;
