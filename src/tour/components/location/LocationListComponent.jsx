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
    if (!hasFetchedInitially.current) {
      hasFetchedInitially.current = true;
    } else {
      mutate(
        validFilterOptions({
          pageNumber: page,
          pageSize: size,
          ...getValues()
        })
      );
    }
  }, [page, size]);
  return (
    <Fragment>
      <PageTitle activeMenu={'Location List'} motherMenu="Location" />

      <CreateOrBackToList path="/location-list/create" type={'create'} />

      <CustomTable
        isLoading={isLoading}
        filterProps={{
          // name: 'locationName',
          // placeholder: 'Enter location name',
          child: (
            <FilterInputs
              control={control}
              reset={reset}
              onSubmit={handleSubmit(onSubmit)}
            />
          ),
          control,
          resetField
        }}
        onSearch={handleSubmit(onSubmit)}
        columns={tourLocationColumn}
        data={data?.content}
        title="Location List"
        serverPagination
      />
    </Fragment>
  );
};

function FilterInputs({ control, reset, onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <div className="row">
        <div className="col-xl-3 mb-3">
          <CustomInput
            control={control}
            name="locationName"
            label="Location Name"
            placeholder="Enter Location Name"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomInput
            control={control}
            name="countryName"
            label="Country"
            placeholder="Enter Country Name"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomInput
            control={control}
            name="cityName"
            label="City"
            placeholder="Enter City Name"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="activeStatus"
            options={packageStatus}
            label="Status"
            inlineLabel={false}
            isClearable
          />
        </div>

        <div className="form-group mb-3 row gap-2">
          <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2">
            <button type="submit" className="btn btn-primary px-3">
              Filter
            </button>
            <button
              type="reset"
              className="btn btn-danger px-3"
              onClick={() => {
                reset?.();
                onSubmit?.();
              }}>
              Reset
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default LocationListComponent;
