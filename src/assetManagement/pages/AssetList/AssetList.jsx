// --- third-party packages ---
import React, { useCallback, useMemo, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { MdPictureAsPdf, MdVisibility } from 'react-icons/md';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  enrichAssetTree,
  filterAssetTree,
  flattenAssetTree,
  isViewableNode,
  NODE_LEVEL,
  toExcelDecoration,
  toPdfTable,
  TREE_FIELDS,
  treeColumns
} from './AssetList.config';

const isSummaryRow = (node) => node?.nodeLevel !== NODE_LEVEL.NAME;

const AssetList = () => {
  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetList;

  const navigate = useNavigate();
  const location = useLocation();
  const [highlightRowKey] = useState(() => location.state?.highlightRowKey);

  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { data: treeRes, isLoading } = useGET(
    API.ASSET_LIST_TREE,
    null,
    hasViewPermission
  );

  const treeData = useMemo(
    () => enrichAssetTree(treeRes?.data ?? []),
    [treeRes]
  );

  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  const handleView = (node) => {
    navigate(location.pathname, {
      replace: true,
      state: { highlightRowKey: node?.rowKey }
    });
    navigate('details', {
      state: {
        data: {
          assetTypeName: node?.assetTypeName,
          assetGroupId: node?.assetGroupId ?? node?.id,
          assetGroupName: node?.assetGroupName ?? node?.name,
          assetGroupCode: node?.assetGroupCode ?? node?.code,
          // Only an asset-name row carries a name; a group row has none.
          assetName:
            node?.nodeLevel === NODE_LEVEL.NAME ? node?.name : undefined,
          numberOfAssetUnits: node?.numberOfAssetUnits
        }
      }
    });
  };

  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={18} />,
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: ({ original: node = {} }) =>
        isViewableNode(node) && Boolean(node?.assetGroupId ?? node?.id)
    }
  ];

  const getExportRows = () =>
    flattenAssetTree(filterAssetTree(treeData, globalFilter));

  const handlePdf = () => {
    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: toPdfTable(TREE_FIELDS, getExportRows(), isSummaryRow),
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(LIST)}.pdf`);
  };

  const handleExcel = () => {
    const decoration = toExcelDecoration(TREE_FIELDS).map((column) => ({
      ...column,
      bold: (row) => !row?.assetName
    }));

    exportStyledXL({
      treeData: getExportRows(),
      filename: getFormattedFileName(LIST),
      decorationStyle: decoration,
      topHeaders: [
        [
          {
            title: LIST,
            colspan: decoration.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        []
      ],
      setIsLoading: setExcelLoading
    });
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="card">
        <CommonCardHeader title={LIST} disabledAdd disabledFilter />

        {hasDownloadPermission && (
          <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
            <CommonTooltip text={'PDF'}>
              <button
                type="button"
                onClick={handlePdf}
                className="btn btn-success shadow sharp me-1"
                disabled={isLoading}>
                <MdPictureAsPdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                type="button"
                onClick={handleExcel}
                className="btn btn-info shadow sharp me-1"
                disabled={isLoading || excelLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>
        )}

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={treeColumns}
              data={treeData}
              isTree
              childKey="children"
              isExpanded
              isLoading={isLoading}
              onFilteredDataChange={handleFilteredDataChange}
              canPaginate={false}
              showColFilter={false}
              showColVisibilitySetting={false}
              isHeaderSticky
              actionIcons={actionIcons}
              highlightValue={highlightRowKey}
              highlightKey="rowKey"
              rowClassName={(node) =>
                node?.nodeLevel === NODE_LEVEL.TYPE ? 'fw-bold' : undefined
              }
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>
    </>
  );
};

export default AssetList;
