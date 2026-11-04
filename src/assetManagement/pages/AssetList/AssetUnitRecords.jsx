// --- third-party packages ---
import React from 'react';
import { useLocation, useParams } from 'react-router-dom';

// --- @assetManagement module ---
import { nameWithCode } from '@assetManagement/Utils/assetCommon';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';

// --- local ---
import UnitDepreciationTable from './components/UnitDepreciationTable';
import UnitMaintenanceTable from './components/UnitMaintenanceTable';
import UnitOtherCostTable from './components/UnitOtherCostTable';
import UnitRevaluationTable from './components/UnitRevaluationTable';

const RECORD_TYPES = {
  revaluation: { title: 'Asset Revaluation', Table: UnitRevaluationTable },
  maintenance: { title: 'Asset Maintenance', Table: UnitMaintenanceTable },
  'other-cost': { title: 'Other Cost', Table: UnitOtherCostTable },
  depreciation: { title: 'Asset Depreciation', Table: UnitDepreciationTable }
};

const AssetUnitRecords = () => {
  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetList;

  const { type } = useParams();
  const unit = useLocation().state?.unit;
  const record = RECORD_TYPES[type];
  const unitLabel =
    nameWithCode(unit?.assetName, unit?.unitCode) || unit?.unitCode || '';
  const title = `${record?.title ?? ''} — ${unitLabel}`;

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[record?.title || BREADCRUMB_TEXT.assetList.VIEW]}
        isBack
      />

      <div className="card">
        <CommonCardHeader title={title} disabledAdd disabledFilter />
        <div className="card-body">
          {record && unit ? (
            <record.Table unit={unit} />
          ) : (
            <div className="text-center text-muted py-5">
              No unit selected. Go back to the list and choose one.
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AssetUnitRecords;
