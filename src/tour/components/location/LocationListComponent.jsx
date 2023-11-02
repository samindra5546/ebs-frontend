import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { LocationColumns } from '../common/TableColumnsHelper';

const LocationListComponent = () => {
  const navigate = useNavigate();

  const { data } = useTourQuery(
    ['location-list'],
    `/locations?pageNumber=${1}&pageSize=${1000}`
  );
  return (
    <Fragment>
      <PageTitle
        activeMenu={'Location List'}
        motherMenu="Location"
        pageContent={'Location List : Location'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/location')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={LocationColumns}
        data={data?.content}
        title="Location List"
      />
    </Fragment>
  );
};

export default LocationListComponent;
