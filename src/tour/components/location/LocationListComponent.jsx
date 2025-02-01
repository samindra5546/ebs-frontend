import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { usePostMutation } from '../../../shared/api/Mutations';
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
import useHookForm from '../../../shared/hooks/useHookForm';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';

const packageStatus = [
  {
    label: 'Active',
    value: true
  },
  {
    label: 'Inactive',
    value: false
  }
];

const LocationListComponent = () => {
  const hasFetchedInitially = useRef(false); // To track if the mutation was triggered initially

  const { page, size, setPagination } = useUrlPagination();

  const defaultValues = {
    locationName: '',
    countryName: '',
    cityName: '',
    activeStatus: null
  };
  const { control, handleSubmit, reset, getValues, resetField } = useHookForm({
    defaultValues,
    schema: yup.object().shape({
      locationName: yup.string().notRequired(),
      countryName: yup.string().notRequired(),
      cityName: yup.string().notRequired(),
      activeStatus: yup.string().notRequired()
    })
  });

  const {
    data: { data } = {},
    mutate,
    isLoading
  } = usePostMutation('/locations/search', {
    isDisableToaster: true,
    onSuccess: ({ data }) => {
      const { content: _, ...rest } = data;
      setPagination(rest);
    }
  });

  const locationActionFn = ({ row }) => {
    const navigate = useNavigate();

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/location-list/create', {
                state: row?.original?.id
              });
            }}
          />

          <DeleteAction
            apiEndpoint={`/locations`}
            title={'Location'}
            id={row?.original?.id}
            refetch={() => {
              mutate(
                validFilterOptions({
                  pageNumber: page,
                  pageSize: size,
                  ...getValues()
                })
              );
            }}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    { key: 'locationName', header: () => <span>Location Name</span> },
    { key: 'countryName', header: () => <span>Country</span> },
    { key: 'cityName', header: () => <span>City</span> },
    {
      key: 'description',
      header: () => <span>Description</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },

    {
      key: 'weather',
      header: () => <span>Weather Information</span>,
      cell: (props) => <TableCellLargeText cellValue={props.getValue()} />
    },

    {
      key: 'isActive',
      header: () => <span>Status</span>,
      cell: (props) => <ActiveInactive props={props} />
    },
    { key: 'id', header: () => <span>Action</span>, cell: locationActionFn }
  ];

  const { columnData: tourLocationColumn } = useTableColumn({ columnsData });

  function validFilterOptions(filterObject) {
    return Object.keys(filterObject).reduce(function (
      accumulator,
      currentValue
    ) {
      return filterObject[currentValue] !== ''
        ? {
            ...accumulator,
            [currentValue]: filterObject[currentValue]
          }
        : accumulator;
    }, {});
  }

  // Submit handler for form
  function onSubmit(values) {
    setPagination({
      pageNumber: 1,
      pageSize: size
    });
    mutate(
      validFilterOptions({
        pageNumber: 1, // Reset to the first page
        pageSize: size,
        ...values
      })
    );
  }
  useEffect(() => {
    if (!page && !size) return;

    mutate(
      validFilterOptions({
        pageNumber: page,
        pageSize: size,
        ...getValues()
      })
    );
  }, [page, size]);

  const advanceSearchFields = [
    {
      name: 'locationName',
      placeholder: 'Enter location Name',
      type: 'input',
      label: 'Location Name'
    },
    {
      name: 'countryName',
      label: 'Country Name',
      placeholder: 'Enter Country Name',
      type: 'input'
    },
    {
      name: 'cityName',
      label: 'City Name',
      placeholder: 'Enter City Name',
      type: 'input'
    },

    {
      name: 'activeStatus',
      options: packageStatus,
      label: 'Status',
      type: 'select'
    }
  ];
  return (
    <Fragment>
      <PageTitle activeMenu={'Location List'} motherMenu="Location" />

      <CreateOrBackToList path="/location-list/create" type={'create'} />

      <CustomTable
        isLoading={isLoading}
        fieldArray={advanceSearchFields}
        onSearch={onSubmit}
        columns={tourLocationColumn}
        data={data?.content}
        title="Location List"
        serverPagination
      />
    </Fragment>
  );
};

export default LocationListComponent;
