// --- third-party packages ---
import React, { Fragment, useCallback, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';

// --- @assetManagement module ---
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { nameWithCode } from '../AssetDisposal/AssetDisposal.config';
import {
  DETAIL_AMOUNT_FIELDS,
  DETAIL_FIELDS,
  detailColumns,
  sumField,
  toExcelDecoration,
  toPdfTable
} from './AssetList.config';
import useAssetTreeDetails from './useAssetTreeDetails';

const TOTAL_LABEL = 'Total';

const AssetListDetails = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetList;

  const location = useLocation();
  const selection = location.state?.data ?? {};
  const { assetTypeName, assetGroupName, assetGroupCode, assetName } =
    selection;
  const hasSelection = Boolean(selection?.assetGroupId && assetName);

  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { rows, isLoading } = useAssetTreeDetails(selection, hasViewPermission);

  const [filteredRows, setFilteredRows] = useState(null);
  const [visibleColumnIds, setVisibleColumnIds] = useState(null);
  const [excelLoading, setExcelLoading] = useState(false);

  const handleFilteredDataChange = useCallback((data) => {
    setFilteredRows(data ?? []);
  }, []);

  const shownRows = filteredRows ?? rows;

  const title = `${LIST} — ${assetName ?? ''}`;
  const pathParts = [
    assetTypeName,
    nameWithCode(assetGroupName, assetGroupCode)
  ].filter(Boolean);
  const path = pathParts.join(' › ');
  const unitCount = `${rows.length} ${rows.length === 1 ? 'asset' : 'assets'}`;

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

  const handlePdf = () => {
    const table = toPdfTable(exportFields, shownRows);
    const totals = totalsFor(exportFields, amountFormatter);
    table.body.push(
      exportFields.map((field) => ({
        text: totals[field.key] ?? '',
        bold: true,
        alignment: field.kind === 'amount' ? 'right' : 'left'
      }))
    );

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        sideMargin: 20,
        content: [
          { text: title, style: 'header', alignment: 'center' },
          {
            text: `${path} · ${unitCount}`,
            alignment: 'center',
            margin: [0, 0, 0, 8]
          },
          {
            fontSize: 7,
            table,
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      title
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(title)}.pdf`);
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
        data={rows}
        isLoading={isLoading}
        canPaginate={false}
        showColFilter={false}
        isHeaderSticky
        footerRows={footerRows}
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
        subMenus={[assetName ?? BREADCRUMB_TEXT.assetList.VIEW]}
        isBack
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
                  <span className="fw-semibold">{assetName}</span>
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
            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={handlePdf}
                className="btn btn-success shadow sharp me-1"
                disabled={isLoading || !shownRows.length}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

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
