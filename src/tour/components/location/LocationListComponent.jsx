import React, { Fragment, useState } from 'react';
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
import useUrlPagination from '../../../shared/hooks/useUrlPagination';

const LocationListComponent = () => {
  const [locationData, setLocationData] = useState({});
  const { page, size, setPagination, rollbackPageByRecords } =
    useUrlPagination();
  const { data, isLoading, refetch } = useGetQuery(
    [`location-list ${page} ${size}`],
    `/locations?page=${page}&size=${size}`,
    {
      enabled: !!page || !!size,
      onSuccess: (res) => {
        rollbackPageByRecords(res?.totalElements);
        setLocationData(res?.content);
        setPagination({
          pageNumber: page,
          pageSize: size,
          totalElements: res?.totalElements
        });
      }
    }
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
      <PageTitle activeMenu={'Location List'} motherMenu="Location" />

      <CreateOrBackToList
        path="/location-list/create"
        type={'create'}
        refetch={refetch}
      />

      <CustomTable
        isLoading={isLoading}
        columns={tourLocationColumn}
        data={locationData}
        title="Location List"
        serverPagination={true}
      />
    </Fragment>
  );
};

export default LocationListComponent;
