import pdfMake from 'pdfmake/build/pdfmake.js';
import { useEffect, useState } from 'react';
import { BsFiletypePdf } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonTooltip from '../../../accounting/components/common/CommonTooltip';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import amountFormatter from '../../../accounting/utils/other-text';
import { createDocDef } from '../../../accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../../accounting/utilities/vfs_fonts';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import { getSearchFields, headings } from './AssetDetailsReport.config';

const PDF_HEADER = [
  'Asset Name',
  'GL Name',
  'Parent GL',
  'Asset ID',
  'QTY',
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

const AssetDetailsReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetDetailsReport;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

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

  // No API wired up yet — the table stays empty (No Data Found)
  const data = [];
  const isLoading = false;

  const handleSearchFieldsValue = (payload) => setSearchValues(payload);

  const printPdf = () => {
    const header = PDF_HEADER.map((text) => ({
      text,
      bold: true,
      fillColor: '#eeeeee'
    }));

    const rows = data.map((item) => [
      item?.assetName ?? '',
      item?.glName ?? '',
      item?.parentGl ?? '',
      item?.assetId ?? '',
      item?.qty ?? '',
      amountFormatter(item?.costPerUnit),
      amountFormatter(item?.basePrice),
      item?.paymentMode ?? '',
      item?.acquisitionDate ?? '',
      item?.supplier ?? '',
      item?.brand ?? '',
      item?.model ?? '',
      item?.serialNo ?? '',
      item?.depRate ?? '',
      amountFormatter(item?.accDepreciation),
      amountFormatter(item?.wdv)
    ]);

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              widths: PDF_HEADER.map(() => '*'),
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
              refetch={() => {}}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {!searchLayout && hasDownloadPermission && (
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
              </div>
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={() => {}}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data}
                  isLoading={isLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                />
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
