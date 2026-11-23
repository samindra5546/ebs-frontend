// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdCancel, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  datePickerFieldNames,
  formatDateParams
} from '@reconciliation/Utils/dateParams';
import { RESOLVE_PANEL_STYLE } from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import { amountColumn, countColumn } from '../utils/topUpDisplay';
import { periodText } from '../components/TopUpRunCard';
import TopUpReasonModal from '../components/TopUpReasonModal';
import { TopUpStatusPill } from '../components/TopUpRunStatus';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import {
  BUCKET,
  RUN_STATUS,
  bucketCount,
  detailsPath,
  openCountOf,
  runField,
  statusOf
} from '../utils/topUpRun';

const TEXT_PARAM_KEYS = ['search'];
const OPTIONAL_COLUMNS = [
  'previouslyMatched',
  'suspense',
  'hold',
  'voucherCount',
  'createdDate'
];
const CANCELLABLE = [
  RUN_STATUS.UPLOADED,
  RUN_STATUS.DRAFT,
  RUN_STATUS.PENDING_APPROVAL,
  RUN_STATUS.APPROVED
];

const isCancelBlocked = (run) =>
  run?.canCancel === false || !CANCELLABLE.includes(statusOf(run));

const RunToCancel = ({ run }) => (
  <>
    <div className="rounded p-2 mb-2" style={RESOLVE_PANEL_STYLE}>
      <div className="fw-semibold text-break">
        {run?.runLabel || 'Top-up reconciliation'}
      </div>
      <div className="text-muted">
        {[run?.topUpPeriod, run?.statusName].filter(Boolean).join(' · ')}
      </div>
    </div>
    The reconciliation will be cancelled. Its files are released, so the same
    top-up list and statements can be uploaded again.
  </>
);

const TopUpReconciliationList = ({ uploadedOnly = false }) => {
  const navigate = useNavigate();
  const { hasViewPermission } = useAccessPermission();
  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );
  const { TITLE_TEXT, PAGE_TITLE, LIST } = uploadedOnly
    ? BREADCRUMB_TEXT.topUpUploaded
    : BREADCRUMB_TEXT.topUpReconciliationList;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [cancellingRun, setCancellingRun] = useState(null);

  const { data, isFetching, refetch } = useGET(
    `${API.TOPUP_RUN_LIST}?pageNumber=${page}&pageSize=${size}`,
    uploadedOnly
      ? { ...searchValues, status: RUN_STATUS.UPLOADED }
      : searchValues,
    hasViewPermission
  );

  const {
    options: statusOptions,
    names: statusNames,
    codes: statusCodes
  } = useTopUpEnum('RunStatuses', hasViewPermission);

  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).map((run) => ({
        ...run,
        runLabel: runField(run, 'runNo') ?? '',
        topUpPeriod: periodText(
          runField(run, 'topUpDateFrom'),
          runField(run, 'topUpDateTo')
        ),
        statementPeriod: periodText(
          runField(run, 'statementDateFrom'),
          runField(run, 'statementDateTo')
        ),
        topUpTotal: runField(run, 'topUpTotal'),
        bankTotal: runField(run, 'bankTotal'),
        matched: bucketCount(run, BUCKET.MATCHED),
        previouslyMatched: bucketCount(run, BUCKET.PREVIOUSLY_MATCHED),
        suspense: bucketCount(run, BUCKET.SUSPENSE),
        hold: bucketCount(run, BUCKET.HOLD),
        openCount:
          statusOf(run) === RUN_STATUS.UPLOADED ? undefined : openCountOf(run),
        voucherCount: runField(run, 'voucherCount'),
        statusName: statusNames.get(String(run?.status)) ?? '',
        statusCode: statusCodes.get(String(run?.status)) ?? null
      })),
    [data, statusNames, statusCodes]
  );

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Reconciliation No.',
        accessorKey: 'runLabel',
        filterFn: 'customFilter'
      },
      {
        header: 'Top-up Period',
        accessorKey: 'topUpPeriod',
        size: 200,
        filterFn: 'customFilter'
      },
      {
        header: 'Statement Period',
        accessorKey: 'statementPeriod',
        size: 200,
        filterFn: 'customFilter'
      },
      amountColumn('Top-up Total', 'topUpTotal'),
      amountColumn('Statement Total', 'bankTotal'),
      countColumn('Matched', 'matched'),
      countColumn('Previously Matched', 'previouslyMatched'),
      countColumn('Suspense', 'suspense'),
      countColumn('Hold', 'hold'),
      {
        header: 'Open',
        accessorKey: 'openCount',
        cell: ({ getValue }) =>
          typeof getValue() === 'number' ? (
            <span className={getValue() > 0 ? 'text-danger fw-semibold' : ''}>
              {getValue().toLocaleString()}
            </span>
          ) : (
            ''
          ),
        meta: { align: 'right' },
        enableColumnFilter: false
      },
      countColumn('Vouchers', 'voucherCount'),
      {
        header: 'Status',
        accessorKey: 'statusName',
        cell: ({ getValue, row }) => (
          <TopUpStatusPill code={row.original?.statusCode} name={getValue()} />
        ),
        meta: { align: 'center' },
        filterFn: 'customFilter'
      },
      {
        header: 'Created At',
        accessorKey: 'createdDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableColumnFilter: false
      }
    ],
    [page, size]
  );

  const searchFields = useMemo(
    () => [
      ...(uploadedOnly
        ? []
        : [
            {
              label: 'Status',
              name: 'status',
              isSearchable: true,
              options: statusOptions,
              dataLabel: 'name',
              dataValue: 'id'
            }
          ]),
      {
        label: 'From Date',
        name: 'dateFrom',
        type: 'datePicker',
        canEdit: true
      },
      { label: 'To Date', name: 'dateTo', type: 'datePicker', canEdit: true },
      {
        label: 'Search',
        name: 'search',
        type: 'text',
        placeholder: 'Search reconciliations'
      }
    ],
    [statusOptions, uploadedOnly]
  );

  const dateParamKeys = useMemo(
    () => datePickerFieldNames(searchFields),
    [searchFields]
  );

  const handleSearchFieldsValue = (values) => {
    const next = formatDateParams(values, dateParamKeys);
    TEXT_PARAM_KEYS.forEach((key) => {
      if (typeof next[key] !== 'string') return;
      next[key] = next[key].trim();
      if (!next[key]) delete next[key];
    });
    setSearchValues(next);
  };

  const handleCancelled = () => {
    if (page > 1 && rows.length === 1) {
      setPage(page - 1);
      return;
    }
    refetch();
  };

  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: (item) => item?.id && navigate(detailsPath(item.id)),
      bgColor: 'btn-info',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdCancel color="white" size={16} />,
      handler: (item) =>
        item?.id && !isCancelBlocked(item) && setCancellingRun(item),
      bgColor: 'btn-danger',
      tooltip: 'Cancel',
      componentCode: AccountingComponentCode.RunReconciliation,
      isShow: () => hasRunPermission,
      disableHandler: isCancelBlocked
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={PAGE_TITLE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={true}
            />
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
                setSearchPage={setPage}
              />
            )}
            <div className="card-body">
              {hasViewPermission ? (
                <DataTable
                  columns={columns}
                  data={rows}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isFetching}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  defaultHiddenColumns={OPTIONAL_COLUMNS}
                  actionIcons={actionIcons}
                  isActionSticky={true}
                  isHeaderSticky={true}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      {cancellingRun && (
        <TopUpReasonModal
          title="Cancel Top-up Reconciliation"
          endpoint={API.TOPUP_WORKFLOW_CANCEL}
          buildPayload={(reason) => ({ runId: cancellingRun.id, reason })}
          submitLabel="Cancel Reconciliation"
          busyLabel="Cancelling..."
          dismissLabel="Keep It"
          submitVariant="danger"
          placeholder="Why is this reconciliation being cancelled?"
          successFallback="Reconciliation cancelled"
          failureFallback="The reconciliation could not be cancelled."
          onClose={() => setCancellingRun(null)}
          onDone={handleCancelled}>
          <RunToCancel run={cancellingRun} />
        </TopUpReasonModal>
      )}
    </>
  );
};

export default TopUpReconciliationList;
