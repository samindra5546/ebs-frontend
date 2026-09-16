// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useGET from '@accounting/hooks/use-get.hook';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import { REPORT_TYPES } from '@accounting/utils/activityReportColumns';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import FeederBalanceFilter from './FeederBalanceFilter';
import FeederBalanceList from './FeederBalanceList';

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;

/**
 * Feeder Activity Report - page shell.
 *
 * Deliberately thin, matching `EmployeeWiseBalance`: it owns only the query
 * params, the paging and the two accordions. The filter form and the result
 * table (with its dynamic columns and exports) are separate components, so
 * neither has to know about the other's internals - unlike the
 * Supplier/Customer equivalents, which are single ~850-line files.
 */
const FeederWiseBalance = () => {
  const {
    myFilters: hostFilterParams,
    rowIdentity: comeBackIdentity,
    isDeepNavigation,
    navigateTo,
    goBack
  } = useReportNavigation('feederWiseBalanceFilter');

  const {
    report: { FEEDER_BAL_TXT },
    feeder: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [page, setPage] = useState(DEFAULT_PAGE);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [params, setParams] = useState({});

  // Summary vs Details (Debit/Credit split). Held OUTSIDE `params` on purpose:
  // `params` is the request body, and the two views are two different
  // endpoints rather than one endpoint with a mode flag - so this must never
  // reach the payload. It is applied on Preview, alongside the filters it was
  // picked with, not the moment the radio moves.
  const [reportType, setReportType] = useState(REPORT_TYPES.SUMMARY);

  const activeBranch = getActiveBranch();

  // Payment Mode (Account Sub Types) selection narrows the Recon GL list, same
  // cascade as the Supplier/Customer/Employee Activity Reports.
  const [selectedPaymentModes, setSelectedPaymentModes] = useState([]);
  const accountSubTypesQuery = selectedPaymentModes?.length
    ? selectedPaymentModes.map((id) => `&accountSubTypes=${id}`).join('')
    : '';

  // Recon GLs configured for Feeder (reconGlFor = 7) in the active branch.
  // Lives here rather than in the filter because the result table needs the
  // same list to label its dynamic columns.
  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}?isOnlyReconGL=false&reconGlFor=${postingKeyTypes.Feeder}&branchIds=${activeBranch?.branchId}${accountSubTypesQuery}`,
    null,
    !!activeBranch?.branchId
  );

  const reconGlOptions = useMemo(
    () =>
      reconGLList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        code: item?.code
      })) ?? [],
    [reconGLList]
  );

  const applyIncomingParams = (incoming) => {
    setParams(incoming);
    setPage(incoming?.pageNumber ?? DEFAULT_PAGE);
    setSize(incoming?.pageSize ?? DEFAULT_SIZE);
  };

  // Arrived by drilling in from the Feeder Wise Summary Report.
  useEffect(() => {
    if (!isEmptyObject(hostFilterParams)) applyIncomingParams(hostFilterParams);
  }, [hostFilterParams]);

  // Arrived via the summary report's right-click "open in new tab", which
  // encodes the filters into the URL instead of router state. Guarded: `data`
  // is absent on a normal visit, and JSON.parse('null') yields null rather than
  // throwing, so both need checking before use.
  const [queryParams] = useSearchParams();
  useEffect(() => {
    const encoded = queryParams.get('data');
    if (!encoded) return;

    try {
      const parsed = JSON.parse(decodeURIComponent(encoded));
      if (parsed && !isEmptyObject(parsed)) applyIncomingParams(parsed);
    } catch (error) {
      console.error('Unreadable filter data in URL', error);
    }
  }, [queryParams]);

  const handleFilterSubmit = ({
    toDate = '',
    fromDate = '',
    accountIds = [],
    reconGlIds = [],
    isIgnoreZero = true,
    reportType: selectedReportType = REPORT_TYPES.SUMMARY
  }) => {
    setPage(DEFAULT_PAGE);
    setSize(DEFAULT_SIZE);
    setReportType(selectedReportType);
    setParams({
      toDate: formatDate(toDate),
      fromDate: formatDate(fromDate),
      accountIds: accountIds?.map((item) => item.value),
      reconGlIds: reconGlIds?.map((item) => item.value),
      isIgnoreZero,
      pageSize: DEFAULT_SIZE,
      pageNumber: DEFAULT_PAGE
    });
  };

  // Paging changes `params`, which is what the list watches - so a page change
  // is a refetch, not a client-side slice.
  const handlePageChange = (pageNumber) => {
    setParams((prev) => ({ ...prev, pageNumber }));
    setPage(pageNumber);
  };

  const handlePageSizeChange = (pageSize) => {
    setParams((prev) => ({ ...prev, pageSize }));
    setSize(pageSize);
  };

  const handleResultsLoaded = () => {
    setIsFilterOpen(false);
    setIsResultOpen(true);
  };

  /**
   * A balance cell drills through to the General Ledger report for that feeder,
   * scoped to the recon GL that was clicked. A roll-up column ("Total Dr"/
   * "Total Cr") carries its contributing ids in brackets inside its own name,
   * so clicking one opens the ledger for all of them at once.
   */
  const handleDrillDown = (row, reconGlName) => {
    let reconGlIds = [];

    if (reconGlName?.toLowerCase()?.startsWith('total')) {
      const match = reconGlName?.match(/\[(.*?)\]/);
      reconGlIds = match ? match[1].split(',').map(Number) : [];
    } else {
      const found = row?.reconGlWiseBalances?.find(
        (item) => item?.reconGlName === reconGlName
      )?.reconGlId;
      reconGlIds = found !== undefined ? [found] : [];
    }

    navigateTo('/general-ledger-report', {
      targetFilterKey: 'generalLedgerReportFilter',
      targetFilters: {
        feederId: row?.accountId,
        feederName: row?.accountName,
        feederNumber: row?.code,
        accountNumber: row?.code,
        documentTypeIds: [],
        reconGlIds,
        fromDate: params?.fromDate,
        toDate: params?.toDate,
        filteringAccountType: postingKeyTypes.Feeder
      },
      selfFilters: params,
      selfRowIdentity: row?.accountId
    });
  };

  const filteringParams = !isEmptyObject(params)
    ? {
        ...params,
        fromDate: params?.fromDate || '',
        toDate: params?.toDate || ''
      }
    : undefined;

  return (
    <>
      <AccPageTitle
        activeMenu={FEEDER_BAL_TXT}
        motherMenu={TITLE_TEXT}
        {...(isDeepNavigation ? { isBackCallback: goBack } : {})}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isFilterOpen ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader
                  onClick={() => !isLoading && setIsFilterOpen(!isFilterOpen)}>
                  <span className="fs-5 fw-bold">{FEEDER_BAL_TXT} Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <FeederBalanceFilter
                    setFields={handleFilterSubmit}
                    reconGlOptions={reconGlOptions}
                    filteringParams={filteringParams}
                    onPaymentModeChange={setSelectedPaymentModes}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isResultOpen ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader
                  onClick={() => !isLoading && setIsResultOpen(!isResultOpen)}>
                  <span className="fs-5 fw-bold">{FEEDER_BAL_TXT}</span>
                </AccordionHeader>
                <AccordionBody>
                  <FeederBalanceList
                    params={params}
                    page={page}
                    size={size}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    reconGlOptions={reconGlOptions}
                    reportType={reportType}
                    titleText={FEEDER_BAL_TXT}
                    highlightValue={comeBackIdentity}
                    onLoaded={handleResultsLoaded}
                    onLoadingChange={setIsLoading}
                    onDrillDown={handleDrillDown}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default FeederWiseBalance;
