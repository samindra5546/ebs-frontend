import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';
import TourPageTitle from '../common/TourPageTitle';
import { CreateOrBackToList } from '../common/CustomTourTableActions';

const ListPackage = () => {
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useTourQuery(
    ['package_list'],
    `/tourPackages`
  );
  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Package List'}
        motherMenu="Package"
        pageContent={'Package List : Package'}
      />

      <CreateOrBackToList path="/package" title="Create" />

      <CustomTourTableClient
        columns={PackageListColumns}
        data={data}
        title="Package List"
      />
    </Fragment>
  );
};

export default ListPackage;
