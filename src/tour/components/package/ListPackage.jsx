import React, { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import * as yup from 'yup';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import { CustomInput } from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState();

  const defaultValues = {
    packageName: '',
    packageCode: ''
  };
  const { control, handleSubmit, reset } = useHookForm({
    defaultValues,
    schema: yup.object().shape({
      packageName: yup.string().notRequired(),
      packageCode: yup.string().notRequired()
    })
  });
  const [filterOptions, setFilterOptions] = useState(
    validFilterOptions(defaultValues)
  );

  const { page, size, setPagination } = useUrlPagination();

  const { data, isLoading } = useTourQuery(
    ['package_list', hajjUmrahPackage, page, size, filterOptions],
    `/tourPackages?isHajjUmrah=${hajjUmrahPackage}`,
    {
      onSuccess: (data) => {
        const { content: _, ...rest } = data;
        setPagination(rest);
      },
      enabled: typeof hajjUmrahPackage === 'boolean'
    },
    {
      pageNumber: page,
      pageSize: size,
      ...filterOptions
    }
  );

  function validFilterOptions(filterObject) {
    return Object.keys(filterObject).reduce(function (
      accumulator,
      currentValue
    ) {
      return filterObject[currentValue]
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
    setFilterOptions(validFilterOptions(values));
  }

  useEffect(() => {
    const isHajjMode = localStorage.getItem('__tour_package_filter_by_hajj__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMode));
  }, []);

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
      />

      <CreateOrBackToList path="/package-list/create" title="Create" />

      <Tabs
        onSelect={(eventKey) => handleHajjUmrahMode(eventKey === 'hajj')}
        activeKey={hajjUmrahPackage ? 'hajj' : 'tour'}
        className="custom-tab border-0 ps-2">
        <Tab title="Tour Package" eventKey="tour"></Tab>
        <Tab title="Hajj Package" eventKey="hajj"></Tab>
      </Tabs>

      {/* {!isLoading && (
        <CustomTourTableClient
          columns={PackageListColumns}
          data={data?.content || []}
          title="Package List"
          serverPagination
        />
      )} */}

      {!isLoading && (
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
            control
          }}
          onSearch={handleSubmit(onSubmit)}
          columns={PackageListColumns}
          data={data?.content || []}
          title="Package List"
        />
      )}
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
            name="packageCode"
            label="Package Code"
            placeholder="Enter package code"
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

export default ListPackage;

