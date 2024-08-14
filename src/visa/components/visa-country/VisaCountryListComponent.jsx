import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  CreateOrBackToList,
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import useTableColumn from '../../../shared/hooks/useTableColumn';

export const VisaCountryListComponent = () => {
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useGetQuery(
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
              navigate('/visa-country-list/create', {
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

  const columnsData = [
    {
      key: 'visaCountryName',
      header: () => <span>Visa Country Name</span>
    },
    {
      key: 'visaCountryCode',
      header: () => <span>Country</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },

    {
      key: 'isActive',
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
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: visaTypeActionFn
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Service Providing Country Setup  List'}
        motherMenu="Visa Service Configuration"
        pageContent={
          'Service Providing Country Setup  List : Visa Service Configuration'
        }
      />

      <CreateOrBackToList path={'/visa-country-list/create'} />

      <CustomTable
        isLoading={isLoading}
        columns={columnData}
        data={data}
        title="Service Providing Country Setup List"
      />
    </Fragment>
  );
};
