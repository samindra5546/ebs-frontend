import { format } from 'date-fns';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { useEffect, useState } from 'react';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonTooltip from '../../../accounting/components/common/CommonTooltip';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import amountFormatter from '../../../accounting/utils/other-text';
import { createDocDef } from '../../../accounting/utilities/pdfBaseConfiguration';
import { exportToExcel } from '../../../accounting/utils/exportToExcel';
import { vfs_fonts } from '../../../accounting/utilities/vfs_fonts';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import { getSearchFields, headings } from './AssetDetailsReport.config';

const PDF_HEADER = [
  'Asset Name',
  'GL Name',
  'Parent GL',
  'Asset Code',
  'Cost/Unit',
  'Base Price',
  'Payment Mode',
  'Acquisition Date',
  'Supplier',
  'Brand',
  'Model',
  'Serial No',
  'Dep. Rate',
  'Acc. Depreciation',
  'WDV'
];


const PDF_COLUMN_WIDTHS = [
  110, 85, 95, 65, 60, 60, 55, 60, 95, 55, 65, 75, 45, 65, 60
];

const AssetDetailsReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetDetailsReport;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const searchFields = getSearchFields(assetGroupOptions);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_DETAILS_REPORT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleSearchFieldsValue = (payload) => setSearchValues(payload);

  const formatPdfDate = (value) => {
    if (!value) return '';
    try {
      return format(new Date(value), 'dd MMM, yyyy');
    } catch {
      return value;
    }
  };

  const printPdf = () => {
    const header = PDF_HEADER.map((text) => ({
      text,
      bold: true,
      fillColor: '#eeeeee'
    }));

    const reportRows = data?.data?.data ?? [];

    const rows = reportRows.map((item) => [
      item?.assetName ?? '',
      item?.glName ?? '',
      item?.parentGl ?? '',
      item?.assetCode ?? '',
      amountFormatter(item?.costPerUnit),
      amountFormatter(item?.basePrice),
      item?.paymentModeName ?? '',
      formatPdfDate(item?.acquisitionDate),
      item?.supplierName ?? '',
      item?.brand ?? '',
      item?.model ?? '',
      item?.serialNo ?? '',
      item?.depreciationRate ?? '',
      amountFormatter(item?.accumulatedDepreciation),
      amountFormatter(item?.writtenDownValue)
    ]);

    const docDef = createDocDef(
      {
        pageSize: 'A3',
        pageOrientation: 'landscape',
        pageMargins: [20, 30, 20, 30],
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              widths: PDF_COLUMN_WIDTHS,
              body: [header, ...rows]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${LIST}.pdf`);
  };

  const excelExportColumns = (item) => ({
    'Asset Name': item?.assetName ?? '',
    'GL Name': item?.glName ?? '',
    'Parent GL': item?.parentGl ?? '',
    'Asset Code': item?.assetCode ?? '',
    'Cost/Unit': item?.costPerUnit ?? '',
    'Base Price': item?.basePrice ?? '',
    'Payment Mode': item?.paymentModeName ?? '',
    'Acquisition Date': formatPdfDate(item?.acquisitionDate),
    Supplier: item?.supplierName ?? '',
    Brand: item?.brand ?? '',
    Model: item?.model ?? '',
    'Serial No': item?.serialNo ?? '',
    'Dep. Rate': item?.depreciationRate ?? '',
    'Acc. Depreciation': item?.accumulatedDepreciation ?? '',
    WDV: item?.writtenDownValue ?? ''
  });

  const handleExportExcel = () => {
    const reportRows = data?.data?.data ?? [];
    exportToExcel(reportRows, LIST, setExcelLoading, excelExportColumns, true);
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            {hasDownloadPermission && (
              <div className="d-flex justify-content-end align-items-center gap-2 mt-3 me-3">
                <CommonTooltip text={'PDF'}>
                  <button
                    type="button"
                    onClick={printPdf}
                    className="btn btn-success shadow sharp me-1"
                    disabled={isLoading}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'Excel'}>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="btn btn-info shadow sharp me-1"
                    disabled={isLoading || excelLoading}>
                    <SiMicrosoftexcel className="fs-3" />
                  </button>
                </CommonTooltip>
              </div>
            )}

            <div className="card-body">
              {hasViewPermission ? (
                   <div className="dep-rules-table">
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                />
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetDetailsReport;
