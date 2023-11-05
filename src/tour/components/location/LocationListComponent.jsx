import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourDelete, useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import Swal from 'sweetalert2';
import { createColumnHelper } from '@tanstack/react-table';

const LocationListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, refetch } = useTourQuery(
    ['location-list'],
    `/locations?pageNumber=${1}&pageSize=${1000}`
  );

  const locationActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } = useTourDelete(
      `/locations`,
      {
        onSuccess: () => {
          Swal.fire('Deleted!', 'Location Deleted Successfully', 'success');
          refetch();
        },
        onError: (response) => {
          Swal.fire('Error', response.response.data.message, 'error');
        }
      }
    );

    const deleteHandler = (id) => {
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            deleteMutate(id);
          }
        });
      }
    };

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => {
              navigate('/location', {
                state: tableInstance?.row?.original
              });
            }}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-pencil-alt"></i>
          </button>

          <button
            className="btn btn-danger shadow btn-xs sharp"
            onClick={() => {
              deleteHandler(tableInstance?.row?.original?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      </>
    );
  };

  const LocationColumns = [
    columnHelper.accessor('locationName', {
      header: () => <span>Location Name</span>
    }),
    columnHelper.accessor('countryName', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('latitude', {
      header: () => <span>Latitude</span>
    }),
    columnHelper.accessor('longitude', {
      header: () => <span>Longitude</span>
    }),
    columnHelper.accessor('weather', {
      header: () => <span>Weather Information</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('localCurrency', {
      header: () => <span>Local Currency</span>
    }),
    columnHelper.accessor('localLanguage', {
      header: () => <span>Local Language</span>
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: locationActionFn
    })
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Location List'}
        motherMenu="Location"
        pageContent={'Location List : Location'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/location')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={LocationColumns}
        data={data?.content}
        title="Location List"
      />
    </Fragment>
  );
};

export default LocationListComponent;
