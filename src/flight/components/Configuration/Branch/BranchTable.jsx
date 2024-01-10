import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import TablePagination from '../../Common/TableComponents/TablePagination';
import CustomTable from '../../Common/TableComponents/CustomTable';
import useFlightDelete from '../../../hooks/useFlightDelete';

const BranchTable = ({
  allBranch,
  page,
  size,
  updateHandler,
  refetch,
  reset,
  dataLoading
}) => {
  // Delete mutation
  const { mutate: branchDeleteMutate, isLoading: branchDeleteLoading } =
    useFlightDelete({
      endpoint: `/api/Branch/Delete`,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      }
    });

  // delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          branchDeleteMutate(id);
        }
      });
    }
  };

  // Table Columns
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
      headerName: <>Branch Name</>
    },
    {
      field: 'branchCode',
      headerName: <>Branch Code</>
    },
    {
      field: 'shortName',
      headerName: <>Short Name</>
    },
    {
      field: 'currency',
      headerName: <>Currency</>
    },
    {
      field: 'companyName',
      headerName: <>Company Name</>
    },
    {
      field: 'organizationName',
      headerName: <>Organization Name</>
    },
    {
      field: 'email',
      headerName: <>Email</>
    },
    {
      field: 'notificationEmail',
      headerName: <>Notification Email</>
    },
    {
      field: 'contactnumber',
      headerName: <>Contact Number</>
    },
    {
      field: 'facebookUrl',
      headerName: <>Facebook</>,
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to facebook
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'instagramUrl',
      headerName: <>Instagram</>,
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to instagram
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'youTubeUrl',
      headerName: <>Youtube</>,
      renderCell: ({ value }) => {
        return value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to youTube
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },
    {
      field: 'address',
      headerName: <>Address</>,
      renderCell: ({ value }) => {
        return value ? (
          <p className="m-0">{value.slice(0, 10) + '...'}</p>
        ) : (
          'N/A'
        );
      }
    },

    {
      field: 'isActive',
      headerName: <>status</>,
      renderCell: ({ row }) => {
        return row.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        );
      }
    },

    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            className="btn btn-primary shadow btn-xs sharp me-1"
            title="Assign to me"
            onClick={() => updateHandler(row?.id)}>
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp me-1"
            title="Archive"
            disabled={branchDeleteLoading}
            onClick={() => deleteHandler(row?.id)}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      <div className="table-container">
        <CustomTable
          columns={columns}
          data={allBranch?.data?.data}
          tableLoading={dataLoading}
        />
        <TablePagination
          totalPages={allBranch?.data?.totalPages}
          totalRecords={allBranch?.data?.totalRecords}
        />
      </div>
    </>
  );
};

export default BranchTable;
