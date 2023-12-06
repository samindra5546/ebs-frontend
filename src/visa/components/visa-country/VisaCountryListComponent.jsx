import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import {
  DeleteAction,
  EditAction
} from '../../../tour/components/common/CustomTourTableActions';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import { useVisaQuery } from '../../visa-api/visaQueryClient';

export const VisaCountryListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useVisaQuery(
    ['visa_country_list'],
    `/visaCountries/list`
  );

  const visaTypeActionFn = (tableInstance) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/visa/visa-country-setup', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Visa Country"
            apiEndpoint={`/visaCountries`}
            id={tableInstance?.row?.original?.visaCountryId}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const visaCountryColumns = [
    columnHelper.accessor('visaCountryName', {
      header: () => <span>Country Name</span>
    }),
    columnHelper.accessor('visaCountryCode', {
      header: () => <span>Country Code</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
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
      header: () => <span>Actions</span>,
      cell: visaTypeActionFn
    })
  ];

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Service Providing Country Setup  List'}
        motherMenu="Visa Service Configuration"
        pageContent={
          'Service Providing Country Setup  List : Visa Service Configuration'
        }
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/visa/visa-country-setup')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={visaCountryColumns}
        data={data}
        title="Service Providing Country Setup List"
      />
    </Fragment>
  );
};
