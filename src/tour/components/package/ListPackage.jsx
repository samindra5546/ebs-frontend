import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { PackageListColumns } from '../common/CustomTourTableColumns';

const ListPackage = () => {
  const navigate = useNavigate();
  const { data, isLoading, refetch } = useTourQuery(
    ['package_list'],
    `/tourPackages`
  );
  return (
    <Fragment>
      <PageTitle
        activeMenu={'Package List'}
        motherMenu="Package"
        pageContent={'Package List : Package'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={PackageListColumns}
        data={data}
        title="Package List"
      />
    </Fragment>
  );
};

export default ListPackage;
