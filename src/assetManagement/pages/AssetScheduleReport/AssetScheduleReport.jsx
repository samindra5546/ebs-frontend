// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';
import { useCallback, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';

// --- local ---
import {
  buildExcelTotalRow,
  buildFooterRows,
  buildPdfContent,
  columns,
  excelDecoration,
  excelGroupHeaders,
  getSearchFields
} from './AssetScheduleReport.config';

const matchesGlobalFilter = (item, search) => {
  if (!search?.trim()) return true;
  const lowerSearch = search.trim().toLowerCase();
  return Object.values(item ?? {}).some((value) => {
    if (value === null || value === undefined || typeof value === 'object')
      return false;
    return value.toString().toLowerCase().includes(lowerSearch);
  });
};

const AssetScheduleReport = () => {
  const { hasViewPermission, hasDownloadPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.assetScheduleReport;

  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true);
  const [searchValues, setSearchValues] = useState({});
  const [excelLoading, setExcelLoading] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  const { data: financialYearRes } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    hasViewPermission
  );
  const [selectedFiscalYearId, setSelectedFiscalYearId] = useState('');

  const { data: periodRes } = useGET(
    `${ACCOUNTING_API.GetByFinancialYearId}/${selectedFiscalYearId}`,
    null,
    hasViewPermission && Boolean(selectedFiscalYearId)
  );

  const searchFields = getSearchFields({
    financialYearOptions: financialYearRes?.data ?? [],
    periodOptions: selectedFiscalYearId ? (periodRes?.data ?? []) : [],
    hasFiscalYear: Boolean(selectedFiscalYearId),
    onFiscalYearChange: (option) => setSelectedFiscalYearId(option?.id ?? '')
  });

  const { data, isLoading, refetch } = useGET(
    API.ASSET_SCHEDULE_REPORT,
    searchValues,
    hasViewPermission && Boolean(searchValues?.FiscalYearId)
  );

  const report = data?.data;
  const footerRows = useMemo(
    () => buildFooterRows(report?.total),
    [report?.total]
  );

  const title = report?.fiscalYearName
    ? [LIST, report.fiscalYearName, report?.periodName]
        .filter(Boolean)
        .join(' - ')
    : LIST;

  const getExportRows = () =>
    (report?.rows ?? []).filter((row) =>
      matchesGlobalFilter(row, globalFilter)
    );

  const exportTotal = () => (globalFilter?.trim() ? null : report?.total);

  const printPdf = () => {
    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        sideMargin: 20,
        content: [
          { text: title, style: 'header', alignment: 'center' },
          buildPdfContent(getExportRows(), exportTotal())
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(LIST)}.pdf`);
  };

  const handleExportExcel = () => {
    const total = exportTotal();
    exportStyledXL({
      treeData: getExportRows(),
      filename: getFormattedFileName(LIST),
      decorationStyle: excelDecoration,
      extraRow: total ? [buildExcelTotalRow(total)] : [],
      topHeaders: [
        [
          {
            title,
            colspan: excelDecoration.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        excelGroupHeaders.map((group) => ({
          ...group,
          align: 'center',
          bold: true
        }))
      ],
      setIsLoading: setExcelLoading
    });
  };

  const handleSearchFieldsValue = (payload) => {
    setSelectedFiscalYearId(payload?.FiscalYearId ?? '');
    setSearchValues(payload);
    setIsFilterOpen(false);
    setIsPreviewOpen(true);
  };

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="card p-2 mb-3">
        <Accordion activeKey={isFilterOpen ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={() => setIsFilterOpen(!isFilterOpen)}>
              <span className="fs-5 fw-bold">{`${LIST} Filters`}</span>
            </AccordionHeader>
            <AccordionBody>
              {hasViewPermission ? (
                <CommonFilterFields
                  fields={searchFields}
                  getSearchFieldsValue={handleSearchFieldsValue}
                  searchValues={searchValues}
                  refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isPreviewOpen ? '1' : null}>
          <AccordionItem eventKey="1" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={() => setIsPreviewOpen(!isPreviewOpen)}>
              <span className="fs-5 fw-bold">{`${LIST} Preview`}</span>
            </AccordionHeader>
            <AccordionBody>
              {!hasViewPermission && <UnauthorizedError />}
              {hasViewPermission && !searchValues?.FiscalYearId && (
                <div className="text-center fs-5 fw-semibold py-4">
                  Select a Fiscal Year to see the report.
                </div>
              )}
              {hasViewPermission &&
                hasDownloadPermission &&
                searchValues?.FiscalYearId && (
                  <div className="d-flex justify-content-end align-items-center gap-2 mb-3">
                    <CommonTooltip text={'PDF'}>
                      <button
                        type="button"
                        onClick={printPdf}
                        className="btn btn-success shadow sharp me-1"
                        disabled={isLoading || !report?.rows?.length}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>
                    <CommonTooltip text={'Excel'}>
                      <button
                        type="button"
                        onClick={handleExportExcel}
                        className="btn btn-info shadow sharp me-1"
                        disabled={
                          isLoading || excelLoading || !report?.rows?.length
                        }>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip>
                  </div>
                )}
              {hasViewPermission && report?.fiscalYearName && (
                <h4 className="text-center fw-bold mb-3">{title}</h4>
              )}
              {hasViewPermission && searchValues?.FiscalYearId && (
                <DataTable
                  isLoading={isLoading}
                  columns={columns}
                  data={report?.rows ?? []}
                  footerRows={footerRows}
                  onFilteredDataChange={handleFilteredDataChange}
                  canPaginate={false}
                  showColFilter={false}
                  isHeaderSticky={true}
                />
              )}
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default AssetScheduleReport;
