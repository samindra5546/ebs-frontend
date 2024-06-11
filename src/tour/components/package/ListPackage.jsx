import React, { Fragment, useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';

const ListPackage = () => {
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState();

  const { page, size, setPagination } = useUrlPagination();

  const { data, isLoading } = useTourQuery(
    ['package_list', hajjUmrahPackage, page, size],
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
      pageSize: size
    }
  );

  const handleHajjUmrahMode = (value) => {
    localStorage.setItem('__tour_package_filter_by_hajj__', value);
    setPagination({ pageNumber: 1 });
    setHajjUmrahPackage(value);
  };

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
          filterProps={{ placeholder: 'Hello' }}
          columns={PackageListColumns}
          data={data?.content || []}
          title="Package List"
        />
      )}
    </Fragment>
  );
};

export default ListPackage;

