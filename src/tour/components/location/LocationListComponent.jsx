import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetQuery } from '../../../shared/api/Mutations';
import {
  ActiveInactive,
  CreateOrBackToList,
  DeleteAction,
  EditAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const LocationListComponent = () => {
  const { data, isLoading, refetch } = useGetQuery(
    ['location-list'],
    `/locations`
  );

  const locationActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/location-list/create', {
                state: row?.original
              });
            }}
          />

          <DeleteAction
            apiEndpoint={`/locations`}
            title={'Location'}
            id={row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    { key: 'locationName', header: () => <span>Location Name</span> },
    { key: 'country.name', header: () => <span>Country</span> },
    { key: 'city.cityName', header: () => <span>City</span> },
    {
      key: 'description',
      header: () => <span>Description</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    { key: 'latitude', header: () => <span>Latitude</span> },
    { key: 'longitude', header: () => <span>Longitude</span> },
    {
      key: 'weather',
      header: () => <span>Weather Information</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },
    { key: 'localCurrency', header: () => <span>Local Currency</span> },
    { key: 'localLanguage', header: () => <span>Local Language</span> },
    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    { key: 'id', header: () => <span>Action</span>, cell: locationActionFn }
  ];

  const { columnData: tourLocationColumn } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Location List'}
        motherMenu="Location"
        pageContent={'Location List : Location'}
      />

      <CreateOrBackToList path="/location-list/create" type={'create'} refetch={refetch} />

      <CustomTable
        isLoading={isLoading}
        columns={tourLocationColumn}
        data={data}
        title="Location List"
      />
    </Fragment>
  );
};

export default LocationListComponent;
