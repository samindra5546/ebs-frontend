// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdEdit, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
import BankStatementFormatViewModal from './BankStatementFormatViewModal';
import FormatStatusBadge from './FormatStatusBadge';

/**
 * Less-used columns - hidden by default, revealable from the table's settings
 * panel. Every field is in the View modal regardless.
 */
const OPTIONAL_COLUMNS = [
  'bankName',
  'sheetIndex',
  'headerRowNumber',
  'rowOrderName',
  'descriptionColumn',
  'referenceColumn',
  'modifiedDate'
];

/**
 * Bank Statement Format - route `bank-statement-format`.
 *
 * Reads `BankStatementFormat/GetAll` - search (string), isActive (boolean),
 * pageNumber, pageSize. `CommonFilterFields` passes each field's `name`
 * straight through as a request param, so the field names below are WIRE
 * names.
 *
 * Row actions: View, which opens the format in a modal fetched by id
 * (`BankStatementFormat/Get/{id}`), and Edit. "New" and Edit both open
 * BankStatementFormatForm (`/create`, `/:id/edit`), which previews a sample
 * file before it saves.
 */
const BankStatementFormat = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const navigate = useNavigate();

  const {
    TITLE_TEXT,
    BANK_STATEMENT_FORMAT_TITLE_TEXT,
    BANK_STATEMENT_FORMAT_LIST
  } = BREADCRUMB_TEXT.bankStatementFormat;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // Not pinned to page 1 while filtering (the other lists' useIsSearching
  // pattern) - that would make every page of a filtered result fetch page 1.
  // A changed filter resets `page` instead, in handleSearchFieldsValue.
  const { data, isFetching, refetch } = useGET(
    `${API.BANK_STATEMENT_FORMAT_LIST}?pageNumber=${page}&pageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  /**
   * The page's rows with the two booleans named. Resolved into the DATA
   * rather than in a cell renderer, so sorting, the column filters and the
   * global search work on the words the user sees.
   */
  const rows = useMemo(
    () =>
      (data?.data?.data ?? []).map((row) => ({
        ...row,
        statusName: row?.isActive ? 'Active' : 'Inactive',
        rowOrderName: row?.isNewestFirst ? 'Newest first' : 'Oldest first'
      })),
    [data]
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
        header: 'Bank Name',
        accessorKey: 'bankName',
        size: 200,
        filterFn: 'customFilter'
      },
      {
        header: 'Bank Code',
        accessorKey: 'bankCode',
        filterFn: 'customFilter',
        meta: { align: 'center' }
      },
      {
        header: 'Sheet Index',
        accessorKey: 'sheetIndex',
        meta: { align: 'center' },
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Header Row',
        accessorKey: 'headerRowNumber',
        meta: { align: 'center' },
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Data Start Row',
        accessorKey: 'dataStartRowNumber',
        meta: { align: 'center' },
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Row Order',
        accessorKey: 'rowOrderName',
        filterFn: 'customFilter'
      },
      {
        header: 'Date Column',
        accessorKey: 'dateColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Description Column',
        accessorKey: 'descriptionColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Debit Column',
        accessorKey: 'debitColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Credit Column',
        accessorKey: 'creditColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Balance Column',
        accessorKey: 'balanceColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Reference Column',
        accessorKey: 'referenceColumn',
        filterFn: 'customFilter'
      },
      {
        header: 'Date Formats',
        accessorKey: 'dateFormats',
        filterFn: 'customFilter'
      },

      {
        header: 'Last Modified',
        accessorKey: 'modifiedDate',
        cell: ({ getValue }) => formatDateWithTime12H(getValue()) || '',
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      },
      {
        header: 'Status',
        accessorKey: 'statusName',
        meta: { align: 'center' },
        cell: ({ row }) => (
          <FormatStatusBadge isActive={row.original?.isActive} />
        ),
        enableSorting: false,
        enableColumnFilter: false,
        enableGlobalFilter: false
      }
    ],
    [page, size]
  );

  const searchFields = useMemo(
    () => [
      {
        label: 'Search',
        name: 'search',
        type: 'text',
        placeholder: 'Search formats'
      },
      {
        // CommonFilterFields' `status` type: Active / Inactive with a
        // boolean `code`, and `false` survives withoutEmptyValues - so
        // Inactive is really sent. Clearing it lists both.
        label: 'Status',
        name: 'isActive',
        type: 'status',
        isClearable: true
      }
    ],
    []
  );

  /**
   * Every way the filter panel reports its values goes through here - Search,
   * Clear, and the raw `getValues()` it sends once when it first opens - so
   * empties are stripped here too, and the page only returns to 1 when the
   * filter actually changed (opening the panel must not move the table).
   */
  const handleSearchFieldsValue = (values) => {
    const next = withoutEmptyValues(values);
    // Free text: trim, and drop it entirely when only whitespace was typed.
    if (typeof next.search === 'string') {
      next.search = next.search.trim();
      if (!next.search) delete next.search;
    }

    if (JSON.stringify(next) === JSON.stringify(searchValues)) return;

    setPage(1);
    setSearchValues(next);
  };

  // Routes are built absolutely - reconciliation routes mount at `path: ''`,
  // where a relative `navigate` would resolve against the app root.
  const handleCreate = () => navigate('/bank-statement-format/create');

  // The edit page loads the format by id, so nothing travels in router state.
  const handleEdit = (item) => {
    if (!item?.id) return;
    navigate(`/bank-statement-format/${item.id}/edit`);
  };

  /** The row whose View modal is open; null while none is. */
  const [viewingFormat, setViewingFormat] = useState(null);

  const handleView = (item) => {
    if (!item?.id) return;
    setViewingFormat(item);
  };

  // `isShow` is mandatory - DataTable renders nothing for an action without it.
  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-info',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_STATEMENT_FORMAT_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_STATEMENT_FORMAT_LIST}
              handleAdd={handleCreate}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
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
                  actionIcons={actionIcons}
                  defaultHiddenColumns={OPTIONAL_COLUMNS}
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

      {viewingFormat && (
        <BankStatementFormatViewModal
          format={viewingFormat}
          onClose={() => setViewingFormat(null)}
        />
      )}
    </>
  );
};

export default BankStatementFormat;
