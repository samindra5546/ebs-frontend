// --- third-party packages ---
import React, { Fragment, useCallback, useMemo, useState } from 'react';
import {
  BsCashCoin,
  BsGraphDownArrow,
  BsGraphUpArrow,
  BsTools
} from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';

// --- @assetManagement module ---
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { nameWithCode } from '../AssetDisposal/AssetDisposal.config';
import {
  DETAIL_AMOUNT_FIELDS,
  DETAIL_FIELDS,
  detailColumns,
  emptyFieldKeys,
  sumField,
  toExcelDecoration
} from './AssetList.config';
import UnitDepreciationModal from './components/UnitDepreciationModal';
import UnitMaintenanceModal from './components/UnitMaintenanceModal';
import UnitOtherCostModal from './components/UnitOtherCostModal';
import UnitRevaluationModal from './components/UnitRevaluationModal';
import useAssetTreeDetails from './useAssetTreeDetails';

const TOTAL_LABEL = 'Total';

const AssetListDetails = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetList;

  const location = useLocation();
  const selection = location.state?.data ?? {};
  const { assetTypeName, assetGroupName, assetGroupCode, assetName } =
    selection;
  const hasSelection = Boolean(selection?.assetGroupId);

  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { rows, totalPages, totalRecords, isLoading } = useAssetTreeDetails(
    selection,
    { page, size },
    hasViewPermission
  );

  const [filteredRows, setFilteredRows] = useState(null);
  const [visibleColumnIds, setVisibleColumnIds] = useState(null);
  const [excelLoading, setExcelLoading] = useState(false);
  const [revaluationUnit, setRevaluationUnit] = useState(null);
  const [maintenanceUnit, setMaintenanceUnit] = useState(null);
  const [otherCostUnit, setOtherCostUnit] = useState(null);
  const [depreciationUnit, setDepreciationUnit] = useState(null);

  const handleFilteredDataChange = useCallback((data) => {
    setFilteredRows(data ?? []);
  }, []);

  const shownRows = filteredRows ?? rows;

  const emptyColumnIds = useMemo(
    () => emptyFieldKeys(DETAIL_FIELDS, rows),
    [rows]
  );

  // Opened from an asset group that has no asset names: the group is the
  // last crumb instead of a name.
  const groupLabel = nameWithCode(assetGroupName, assetGroupCode);
  const heading = assetName ?? groupLabel;
  const title = `${LIST} — ${heading ?? ''}`;
  const pathParts = [assetTypeName, assetName ? groupLabel : null].filter(
    Boolean
  );
  const path = pathParts.join(' › ');
  const assetTotal = totalRecords ?? rows.length;
  const unitCount = `${assetTotal} ${assetTotal === 1 ? 'asset' : 'assets'}`;

  const footerRows = useMemo(
    () => [
      {
        sl: TOTAL_LABEL,
        ...Object.fromEntries(
          DETAIL_AMOUNT_FIELDS.map((field) => [
            field.key,
            amountFormatter(sumField(shownRows, field.key))
          ])
        )
      }
    ],
    [shownRows]
  );

  const exportFields = DETAIL_FIELDS.filter(
    (field) => !visibleColumnIds || visibleColumnIds.includes(field.key)
  );

  const totalsFor = (fields, formatAmount) => {
    const labelField = fields.find((field) => field.kind !== 'amount');
    return {
      ...(labelField && { [labelField.key]: TOTAL_LABEL }),
      ...Object.fromEntries(
        fields
          .filter((field) => field.kind === 'amount')
          .map((field) => [
            field.key,
            formatAmount(sumField(shownRows, field.key))
          ])
      )
    };
  };

  const handleExcel = () => {
    const decoration = toExcelDecoration(exportFields);

    exportStyledXL({
      treeData: shownRows,
      filename: getFormattedFileName(title),
      decorationStyle: decoration,
      extraRow: [totalsFor(exportFields, (amount) => amount)],
      topHeaders: [
        [
          {
            title,
            colspan: decoration.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        [
          {
            title: `${path} · ${unitCount}`,
            colspan: decoration.length,
            align: 'center'
          }
        ],
        []
      ],
      setIsLoading: setExcelLoading
    });
  };

  // Per-unit actions.
  const actionIcons = [
    {
      icon: <BsGraphUpArrow color="white" size={16} />,
      handler: (unit) => setRevaluationUnit(unit),
      bgColor: 'btn-primary',
      tooltip: 'Asset Revaluation',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <BsTools color="white" size={16} />,
      handler: (unit) => setMaintenanceUnit(unit),
      bgColor: 'btn-warning',
      tooltip: 'Asset Maintenance',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <BsCashCoin color="white" size={16} />,
      handler: (unit) => setOtherCostUnit(unit),
      bgColor: 'btn-info',
      tooltip: 'Other Cost',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <BsGraphDownArrow color="white" size={16} />,
      handler: (unit) => setDepreciationUnit(unit),
      bgColor: 'btn-danger',
      tooltip: 'Asset Depreciation',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    }
  ];

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;

    if (!hasSelection) {
      return (
        <div className="text-center text-muted py-5">
          No asset selected. Go back to the list and choose one.
        </div>
      );
    }

    return (
      <DataTable
        columns={detailColumns}
        actionIcons={actionIcons}
        data={rows}
        isLoading={isLoading}
        page={page}
        setPage={setPage}
        size={size}
        setSize={setSize}
        totalPages={totalPages}
        totalRecords={totalRecords}
        showColFilter={false}
        isHeaderSticky
        footerRows={footerRows}
        defaultHiddenColumns={emptyColumnIds}
        onVisibleColumnsChange={setVisibleColumnIds}
        onFilteredDataChange={handleFilteredDataChange}
      />
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[heading || BREADCRUMB_TEXT.assetList.VIEW]}
        isBack
      />

      <UnitRevaluationModal
        unit={revaluationUnit}
        onClose={() => setRevaluationUnit(null)}
      />

      <UnitMaintenanceModal
        unit={maintenanceUnit}
        onClose={() => setMaintenanceUnit(null)}
      />

      <UnitOtherCostModal
        unit={otherCostUnit}
        onClose={() => setOtherCostUnit(null)}
      />

      <UnitDepreciationModal
        unit={depreciationUnit}
        onClose={() => setDepreciationUnit(null)}
      />

      <div className="card">
        <CommonCardHeader
          title={
            <>
              <span className="d-block">{title}</span>
              {hasSelection && (
                <span className="d-block mt-1" style={{ fontSize: '0.95rem' }}>
                  {pathParts.map((part) => (
                    <Fragment key={part}>
                      <span className="fw-semibold">{part}</span>
                      <span className="text-muted mx-2">›</span>
                    </Fragment>
                  ))}
                  <span className="fw-semibold">{heading}</span>
                  <span className="text-muted ms-2">· {unitCount}</span>
                </span>
              )}
            </>
          }
          disabledAdd
          disabledFilter
        />

        {hasDownloadPermission && hasSelection && (
          <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
            <CommonTooltip text={'Excel'}>
              <button
                type="button"
                onClick={handleExcel}
                className="btn btn-info shadow sharp me-1"
                disabled={isLoading || excelLoading || !shownRows.length}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>
        )}

        <div className="card-body">{renderBody()}</div>
      </div>
    </>
  );
};

export default AssetListDetails;
