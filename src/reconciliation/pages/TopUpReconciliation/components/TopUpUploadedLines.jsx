// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Nav } from 'react-bootstrap';
import { MdSearch } from 'react-icons/md';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

// --- other modules ---
import DataTable from '@accounting/components/common/DataTable/DataTable';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import { useDebounce } from '@/shared/hooks/useDebounce';

// --- local ---
import { amountColumn, textColumn } from '../utils/topUpDisplay';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import { LINES_QUERY_OPTIONS, runField } from '../utils/topUpRun';

const TOPUP_TAB = 'topup';
const STATEMENT_FILE_TYPE = 2;
const PAGE_SIZES = [10, 20, 50, 100, 200, 500];

const takesPartColumn = (accessorKey, offLabel) => ({
  header: 'Reconciled',
  accessorKey,
  meta: { align: 'center' },
  enableColumnFilter: false,
  cell: ({ getValue }) =>
    getValue() === false ? (
      <span className="odoo-badge odoo-badge--muted">{offLabel}</span>
    ) : (
      <span className="odoo-badge odoo-badge--success">Yes</span>
    )
});

const TopUpUploadedLines = ({ run }) => {
  const runId = run?.id;
  const statementFiles = useMemo(
    () =>
      (Array.isArray(runField(run, 'files'))
        ? runField(run, 'files')
        : []
      ).filter((file) => Number(file?.fileType) === STATEMENT_FILE_TYPE),
    [run]
  );

  const [activeTab, setActiveTab] = useState(TOPUP_TAB);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(50);
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput.trim(), 500);

  useEffect(() => setPage(1), [search, activeTab]);

  const { names: lineStatusNames } = useTopUpEnum('LineStatuses');
  const { names: bankLineStatusNames } = useTopUpEnum('BankLineStatuses');

  const isTopUpTab = activeTab === TOPUP_TAB;
  const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
  const url = isTopUpTab
    ? `${API.TOPUP_RUN_TOPUP_LINES}?runId=${runId}${searchParam}&pageNumber=${page}&pageSize=${size}`
    : `${API.TOPUP_RUN_BANK_LINES}?runId=${runId}&fileId=${activeTab}${searchParam}&pageNumber=${page}&pageSize=${size}`;

  const { data, isFetching } = useGET(
    url,
    null,
    Boolean(runId),
    LINES_QUERY_OPTIONS
  );
  const lines = data?.data ?? null;

  const rows = useMemo(
    () =>
      (lines?.data ?? []).map((line) => ({
        ...line,
        statusName:
          (isTopUpTab ? lineStatusNames : bankLineStatusNames).get(
            String(line?.status)
          ) ?? ''
      })),
    [lines, isTopUpTab, lineStatusNames, bankLineStatusNames]
  );

  const columns = useMemo(() => {
    const sl = {
      header: 'SL',
      accessorKey: 'sl',
      size: 50,
      cell: ({ row }) => row.index + 1 + size * (page - 1),
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    };
    if (isTopUpTab)
      return [
        sl,
        textColumn('Deposit Ref.', 'depositReference', 200),
        textColumn('Admin Ref.', 'adminReference', 160),
        textColumn('Agent Code', 'agencyCode'),
        textColumn('Agent Name', 'agentName', 200),
        {
          header: 'Created On',
          accessorKey: 'createdOn',
          cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
          enableColumnFilter: false
        },
        {
          header: 'Approved On',
          accessorKey: 'approvedOn',
          cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
          enableColumnFilter: false
        },
        amountColumn('Requested', 'requestedAmount'),
        amountColumn('Charge', 'chargeAmount'),
        amountColumn('Top-up Amount', 'topUpAmount'),
        textColumn('Deposit Name', 'depositName'),
        textColumn('List Status', 'listStatus'),
        takesPartColumn('isAccepted', 'View only'),
        textColumn('Line Status', 'statusName')
      ];
    return [
      sl,
      {
        header: 'Date',
        accessorKey: 'transactionDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      textColumn('Reference', 'reference', 180),
      textColumn('Description', 'description', 260),
      amountColumn('Deposit', 'amount'),
      amountColumn('Charge', 'chargeAmount'),
      amountColumn('Withdraw', 'withdrawAmount'),
      amountColumn('Balance', 'runningBalance'),
      textColumn('Statement Status', 'statementStatus'),
      takesPartColumn('isDeposit', 'View only'),
      textColumn('Line Status', 'statusName')
    ];
  }, [isTopUpTab, page, size]);

  const tabs = [
    { key: TOPUP_TAB, label: 'Top-up List' },
    ...statementFiles.map((file, index) => ({
      key: String(file?.id),
      label:
        [file?.bankName, file?.bankAccountNo].filter(Boolean).join(' · ') ||
        file?.fileName ||
        `Statement ${index + 1}`
    }))
  ];

  return (
    <div>
      <p className="fs-12 text-muted mb-2">
        Every row of each file is kept. Rows marked &ldquo;View only&rdquo; -
        withdrawals, failed or refunded payments and top-ups whose status is not
        accepted - never appear in the tabs.
      </p>
      <Nav
        variant="pills"
        className="mb-2 flex-nowrap overflow-auto"
        activeKey={activeTab}
        onSelect={(key) => key && setActiveTab(key)}>
        {tabs.map((tab) => (
          <Nav.Item key={tab.key} style={{ flexShrink: 0 }}>
            <Nav.Link
              eventKey={tab.key}
              className="py-1 text-nowrap"
              data-testid={`topup-uploaded-tab-${tab.key}`}>
              {tab.label}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>
      <div className="position-relative mb-2">
        <MdSearch
          className="position-absolute text-muted"
          size="1.2rem"
          style={{ left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
          aria-hidden="true"
        />
        <input
          type="search"
          className="form-control ps-5"
          placeholder="Search by reference, agent or description..."
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
      </div>
      <DataTable
        key={activeTab}
        columns={columns}
        data={rows}
        page={page}
        size={size}
        setPage={setPage}
        setSize={setSize}
        isLoading={isFetching}
        totalPages={lines?.totalPages}
        totalRecords={lines?.totalRecords}
        pageSizeOptions={PAGE_SIZES}
        isHeaderSticky={true}
      />
    </div>
  );
};

export default TopUpUploadedLines;
