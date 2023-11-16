import React, { Fragment, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import CreateOrEditPackage from './CreateOrEditPackage';
import { CreateOrBackToList } from '../common/CustomTourTableActions';

const PackagePage = () => {
  const { state } = useLocation();
  const [packageId, setPackageId] = useState(state?.packageId);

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
      <CreateOrBackToList path="/package/list" title="Back to List" />

      <CreateOrEditPackage packageId={packageId} />
    </Fragment>
  );
};

export default PackagePage;
