// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  buildApprovalCsColumns,
  buildPendingCsColumns,
  getPendingCsSearchFields
} from './comparativeStatementSetup.constants';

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

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );

  // One call per tab, and only the open tab's call is made: Prepare CS reads
  // GetPending, Approval reads GetAll (every statement, whatever its status).
  const isPrepareTab = tab === TAB.PREPARE;
  const endpoint = isPrepareTab
    ? API.PENDING_COMPARATIVE_STATEMENT
    : API.LIST_COMPARATIVE_STATEMENT;

  const {
    data: listRes,
    isLoading,
    refetch
  } = useGET(
    `${endpoint}?PageNumber=${page}&PageSize=${size}`,
    filters,
    hasViewPermission
  );

  const rows = listRes?.data?.data ?? [];
  const totalRecords = listRes?.data?.totalRecords;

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
  // Prepare CS opens the entry page; every Approval row opens the read-only
  // view of that statement (its id is the CS id).
  const handleAction = (row) =>
    isPrepareTab
      ? navigate('entry', { state: { data: row, rfqId: row?.rfqId } })
      : navigate('view', { state: { data: row, id: row?.id } });

  // A draft is edited on the entry page, loaded from its saved statement.
  const handleEdit = (row) =>
    navigate('entry', {
      state: { data: row, rfqId: row?.rfqId, csId: row?.id }
    });

  const columns = useMemo(
    () =>
      (isPrepareTab ? buildPendingCsColumns : buildApprovalCsColumns)({
        page,
        size,
        onAction: handleAction,
        onEdit: handleEdit
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [page, size, isPrepareTab]
  );

  const handleTabSelect = (key) => {
    setTab(key);
    setPage(1);
    setFilters({});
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
                    <Tab eventKey={TAB.PREPARE} title="Prepare CS" />
                    <Tab eventKey={TAB.APPROVAL} title="Approval" />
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
                        data={rows}
                        isLoading={isLoading}
                        page={page}
                        setPage={setPage}
                        size={size}
                        setSize={setSize}
                        totalPages={listRes?.data?.totalPages}
                        totalRecords={totalRecords}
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
