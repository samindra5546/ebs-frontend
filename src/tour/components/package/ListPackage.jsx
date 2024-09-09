import React, { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import * as yup from 'yup';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { PackageListColumns } from '../common/CustomTourTableColumns';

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

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState();
  const [search, setSearch] = useState(false);

  const defaultValues = {
    packageName: '',
    code: '',
    location: '',
    tourDirection: '',
    packageMode: '',
    tourMode: '',
    categoryId: '',
    salesChannel: '',
    activeStatus: ''
  };
  const { control, handleSubmit, reset, getValues, resetField } = useHookForm({
    defaultValues,
    schema: yup.object().shape({
      packageName: yup.string().notRequired(),
      code: yup.string().notRequired(),
      location: yup.string().notRequired(),
      tourDirection: yup.string().notRequired(),
      packageMode: yup.string().notRequired(),
      tourMode: yup.string().notRequired(),
      categoryId: yup.string().notRequired(),
      salesChannel: yup.string().notRequired(),
      activeStatus: yup.string().notRequired()
    })
  });

  const { page, size, setPagination } = useUrlPagination();

  const {
    data: { data } = {},
    mutate,
    isLoading
  } = usePostMutation('/tourPackages/search', {
    isDisableToaster: true,
    onSuccess: ({ data }) => {
      const { content: _, ...rest } = data;
      setPagination(rest);
    }
  });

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

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_package_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

  function onSubmit(values) {
    setSearch((prev) => !prev);
    setPagination({
      pageNumber: 1,
      pageSize: size
    });
  }

  useEffect(() => {
    if (page && size && hajjUmrahPackage !== undefined) {
      mutate(
        validFilterOptions({
          pageNumber: page,
          pageSize: size,
          isHajjUmrah: hajjUmrahPackage,
          ...getValues()
        })
      );
    }
  }, [page, size, hajjUmrahPackage, search]);

  useEffect(() => {
    const isHajjMode = localStorage.getItem('__tour_package_filter_by_hajj__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMode));
  }, []);

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package List` : `Hajj Package List`
        }
        motherMenu="Package"
      />

      <CreateOrBackToList path="/package-list/create" title="Create" />

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Tour Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      <CustomTable
        serverPagination
        filterProps={{
          name: 'packageName',
          placeholder: 'Enter package name',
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
        isLoading={isLoading}
        onSearch={handleSubmit(onSubmit)}
        columns={PackageListColumns}
        data={data?.content}
        title="Package List"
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

  const { data: dataPackageModeDropdown } = useGetQuery(
    ['package-mode-dropdown'],
    '/tourPackages/packageModes',
    {
      select: (result) =>
        result?.map((packageMode) => ({
          label: packageMode?.displayName,
          value: packageMode?.name
        }))
    }
  );

  const { data: dataTravelModeDropdown } = useGetQuery(
    ['travel-mode-dropdown'],
    '/tourPackages/travelModes',
    {
      select: (result) =>
        result?.map((travelMode) => ({
          label: travelMode?.value,
          value: travelMode?.name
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
            name="code"
            label="Package Code"
            placeholder="Enter package code"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomInput
            control={control}
            name="location"
            label="Location"
            placeholder="Enter location"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="tourDirection"
            options={dataTourDirectionDropdown}
            label="Tour Direction"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="packageMode"
            options={dataPackageModeDropdown}
            label="Package Mode"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="tourMode"
            options={dataTravelModeDropdown}
            label="Tour Mode"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="categoryId"
            options={dataCategoryDropdown}
            label="Package Category"
            inlineLabel={false}
          />
        </div>
        <div className="col-xl-3 mb-3">
          <CustomSelect
            control={control}
            name="salesChannel"
            options={salesChannelDropdown}
            label="Sales Channel"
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

export default ListPackage;

