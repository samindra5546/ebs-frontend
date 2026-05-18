import React from 'react';
import PageTitle from '../components/SharedLayouts/PageTitle';

const PointsLedger = () => {
  return (
    <div>
      <PageTitle
        activeMenu="Points Ledger"
        motherMenu="Loyalty Usage Report"
        isBack={true}
      />
      <div className=" m-0 mx-auto ">Test</div>
    </div>
  );
};

export default PointsLedger;
