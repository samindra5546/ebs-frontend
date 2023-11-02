import React, { Fragment, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import CreateOrEditPackage from './CreateOrEditPackage';

const PackagePage = () => {
  const { state } = useLocation();
  const [packageId, setPackageId] = useState(state?.packageId);
  const navigate = useNavigate();

  console.log(packageId);

  /**
   * handleUpdate
   * @param {number} id
   */

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !packageId
            ? 'Package List / Package Creation'
            : 'Package List / Update Package '
        }
        motherMenu="Package"
        pageContent={'Package'}
      />
      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package/list')}>
          {'Back to List'}
        </button>
      </div>

      <CreateOrEditPackage packageId={packageId} />
    </Fragment>
  );
};

export default PackagePage;
