// --- third-party packages ---
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tab, Tabs } from 'react-bootstrap';

// --- @accounting module ---
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';
import useGET from '@purchaseInventory/hooks/use-get.hook';

// --- local ---
import {
  buildApprovalCsColumns,
  buildPendingCsColumns,
  getPendingCsSearchFields,
  isAwaitingApproval,
  isPrepareStatus
} from './comparativeStatementSetup.constants';

const ALL_ROWS = 1000;
const TAB = { PREPARE: 'prepare', APPROVAL: 'approval' };

const ComparativeStatementList = () => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.comparativeStatement;

  const [tab, setTab] = useState(TAB.PREPARE);
  const [searchLayout, setSearchLayout] = useState(false);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data: supplierRes } = useGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );

  // Both sources are read whole (and paged here) because each tab is a mix of
  // them: Prepare CS = RFQs still to prepare (GetPending) + drafts / rejected
  // statements (GetAll); Approval = every statement (GetAll) except those.
  const {
    data: pendingRes,
    isLoading: pendingLoading,
    refetch: refetchPending
  } = useGET(
    `${API.PENDING_COMPARATIVE_STATEMENT}?PageNumber=1&PageSize=${ALL_ROWS}`,
    filters,
    hasViewPermission
  );

  const {
    data: allRes,
    isLoading: allLoading,
    refetch: refetchAll
  } = useGET(
    `${API.LIST_COMPARATIVE_STATEMENT}?PageNumber=1&PageSize=${ALL_ROWS}`,
    filters,
    hasViewPermission
  );

  const refetch = () => {
    refetchPending();
    refetchAll();
  };

  const pendingRows = useMemo(() => pendingRes?.data?.data ?? [], [pendingRes]);
  const allRows = useMemo(() => allRes?.data?.data ?? [], [allRes]);

  const prepareRows = useMemo(
    () => [
      ...pendingRows,
      ...allRows.filter((row) => isPrepareStatus(row?.statusName))
    ],
    [pendingRows, allRows]
  );
  const approvalRows = useMemo(
    () => allRows.filter((row) => !isPrepareStatus(row?.statusName)),
    [allRows]
  );

  const isPrepareTab = tab === TAB.PREPARE;
  const tabRows = isPrepareTab ? prepareRows : approvalRows;
  const pageRows = tabRows.slice((page - 1) * size, page * size);

  const handleSearchValues = (values) => {
    const rangeError = validateDateRange(values?.fromDate, values?.toDate);
    if (rangeError) {
      notifyError(rangeError);
      return;
    }

    // Date pickers hand back Date objects; the API expects the serialised form.
    const payload = {
      ...values,
      ...(values?.fromDate ? { fromDate: formatDate(values.fromDate) } : {}),
      ...(values?.toDate ? { toDate: formatDate(values.toDate) } : {})
    };

    setFilters(
      Object.fromEntries(
        Object.entries(payload).filter(
          ([, value]) => value !== '' && value !== null && value !== undefined
        )
      )
    );
  };

  // The row travels in router state (no ids in the URL). The entry page that
  // loads GetComparison/{rfqId} is not built yet.
  const handleAction = (row) =>
    navigate('entry', { state: { data: row, rfqId: row?.rfqId } });

  const columns = useMemo(
    () =>
      (isPrepareTab ? buildPendingCsColumns : buildApprovalCsColumns)({
        page,
        size,
        onAction: handleAction
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, size, isPrepareTab]
  );

  const prepareCount = prepareRows.length;
  const approvalCount = approvalRows.filter((row) =>
    isAwaitingApproval(row?.statusName)
  ).length;

  const handleTabSelect = (key) => {
    setTab(key);
    setPage(1);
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

            {hasViewPermission ? (
              <>
                <div className="card-body pb-0">
                  <Tabs
                    activeKey={tab}
                    onSelect={handleTabSelect}
                    className="mb-0">
                    <Tab
                      eventKey={TAB.PREPARE}
                      title={`Prepare CS (${prepareCount})`}
                    />
                    <Tab
                      eventKey={TAB.APPROVAL}
                      title={`Approval (${approvalCount})`}
                    />
                  </Tabs>
                  <p className="text-muted text-end mb-0 mt-2">
                    {isPrepareTab
                      ? 'RFQs with at least one submitted quotation'
                      : 'Submitted statements waiting for your decision'}
                  </p>
                </div>

                {
                  <>
                    {searchLayout && (
                      <CommonFilterFields
                        fields={getPendingCsSearchFields({
                          supplierOptions: supplierRes?.data ?? []
                        })}
                        getSearchFieldsValue={handleSearchValues}
                        searchValues={filters}
                        refetch={refetch}
                        setSearchPage={setPage}
                      />
                    )}
                    <div className="card-body">
                      <DataTable
                        columns={columns}
                        data={pageRows}
                        isLoading={pendingLoading || allLoading}
                        page={page}
                        setPage={setPage}
                        size={size}
                        setSize={setSize}
                        totalPages={Math.ceil(tabRows.length / size)}
                        totalRecords={tabRows.length}
                        isHeaderSticky={true}
                        testId={`comparative-statement-${tab}-list`}
                      />
                    </div>
                  </>
                }
              </>
            ) : (
              <UnauthorizedError />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ComparativeStatementList;
