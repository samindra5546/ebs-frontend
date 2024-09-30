import React, { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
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
import { CustomInput } from '../../../shared/hook-form-components';

const LocationListComponent = () => {
  const [search, setSearch] = useState(false);

  const { page, size, setPagination } = useUrlPagination();

  const defaultValues = {
    locationName: '',
    code: '',
    location: ''
  };
  const { control, handleSubmit, reset, getValues, resetField } = useHookForm({
    defaultValues,
    schema: yup.object().shape({
      packageName: yup.string().notRequired(),
      code: yup.string().notRequired(),
      activeStatus: yup.string().notRequired()
    })
  });

  const {
    data: { data } = {},
    mutate,
    isLoading
  } = usePostMutation(
    '/locations/search',
    {
      isDisableToaster: true,
      onSuccess: ({ data }) => {
        const { content: _, ...rest } = data;
        setPagination(rest);
      }
    }
    // {
    //   params: {
    //     page,
    //     size
    //   }
    // }
  );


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
            // refetch={refetch}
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

  // Trigger mutation only on page/size change, not search toggle
  useEffect(() => {
    if (page && size !== undefined) {
      mutate(
        validFilterOptions({
          pageNumber: page,
          pageSize: size,
          ...getValues()
        })
      );
    }
  }, [page, size]); // Only runs when page or size changes
  return (
    <Fragment>
      <PageTitle activeMenu={'Location List'} motherMenu="Location" />

      <CreateOrBackToList path="/location-list/create" type={'create'} />

      <CustomTable
        isLoading={isLoading}
        filterProps={{
          name: 'packageName',
          placeholder: 'Enter location name',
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
  const { data: dataTourDirectionDropdown } = useGetQuery(
    ['tour-direction-dropdown'],
    '/tourPackages/tourDirections',
    {
      select: (result) =>
        result?.map((tourDirection) => ({
          label: tourDirection?.value,
          value: tourDirection?.name
        }))
    }
  );

  const { data: dataCategoryDropdown } = useGetQuery(
    ['category-dropdown'],
    '/tourPackages/categoryDropdown'
  );

  const { data: salesChannelDropdown } = useGetQuery(
    ['sales-channel-dropdown'],
    '/tourPackages/salesChannels',
    {
      select: (result) =>
        result?.map((salesChannel) => ({
          label: salesChannel?.value,
          value: salesChannel?.intValue
        }))
    }
  );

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
