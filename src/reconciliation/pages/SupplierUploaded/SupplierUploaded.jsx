// --- third-party packages ---
import { useMemo, useState } from 'react';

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
import useIsSearching from '@accounting/hooks/useIsSearching';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import formatDate from '@accounting/utils/formatDate';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Options for the `Status` query param.
 *
 * Deliberately EMPTY: the endpoint takes an int32 and Swagger renders it as an
 * enum, but the member values were not supplied. The filter field renders only
 * once this has entries (see `searchFields` below), so filling it in is the
 * single edit needed - nothing else has to change.
 *
 *   [{ id: 1, name: 'Pending' }, { id: 2, name: 'Processed' }, ...]
 */
const STATEMENT_STATUS_OPTIONS = [];

/**
 * Supplier Uploaded Statements - route `supplier-uploaded`.
 *
 * Reads `StatementUpload/GetAll` - `SupplierCode`, `IssueDateFrom`,
 * `IssueDateTo`, `Status`, `PageNumber`, `PageSize`. `CommonFilterFields`
 * passes each field's `name` straight through as a request param, so the field
 * names below are WIRE names, not display names; they are camelCase because
 * ASP.NET Core's query-string binding is case-insensitive.
 */
const SupplierUploaded = () => {
  const { hasViewPermission } = useAccessPermission();

  const { TITLE_TEXT, SUPPLIER_UPLOADED_TITLE_TEXT, SUPPLIER_UPLOADED_LIST } =
    BREADCRUMB_TEXT.supplierUploaded;

  /**
   * Open on landing, unlike every other list screen here (Feeder, Employee,
   * ... all default this closed).
   *
   * Deliberate: this table is only useful once a supplier is chosen, and with
   * the panel collapsed the page offers no clue that a filter exists - the
   * user just sees an empty table. Showing the controls makes the next action
   * obvious. It is still collapsible; the card header's toggle becomes a
   * close button while open.
   *
   * Side effect worth knowing: the supplier dropdown's own request is gated on
   * this, so the option list now loads on mount rather than on first open.
   * That is the point - the field would otherwise be empty at the moment the
   * user first looks at it.
   */
  const [searchLayout, setSearchLayout] = useState(true);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // While a filter is active the request must start from page 1 - otherwise a
  // narrowed result set is read from whatever page the user was on.
  const isSearching = useIsSearching(searchValues);

  const { data, isFetching, refetch } = useGET(
    `${API.STATEMENT_UPLOAD_LIST}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // The supplier dropdown's own source - the same list the upload screen uses.
  // Only fetched while the filter panel is open.
  const { data: suppliersResponse } = useGET(
    API.SUPPORTED_SUPPLIERS,
    null,
    hasViewPermission && searchLayout
  );

  /**
   * `supplierCode` is both the value and the label - the response ships
   * `supplierId: null` and `supplierName: null`, so the code is the only field
   * carrying data. Same mapping as the upload screen.
   */
  const supplierOptions = useMemo(
    () =>
      (suppliersResponse?.data ?? [])
        .filter((item) => item?.supplierCode)
        .map((item) => ({
          id: item.supplierCode,
          name: item?.supplierName
            ? `${item.supplierName} (${item.supplierCode})`
            : item.supplierCode
        })),
    [suppliersResponse]
  );

  /**
   * ⚠ ASSUMED column set - no response sample for `StatementUpload/GetAll` yet.
   *
   * Derived from what the upload request sends plus the filter params, which
   * is the most that can be inferred. Correct the `accessorKey`s here once the
   * real shape is known; nothing else on the page depends on them.
   */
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
        header: 'Supplier Code',
        accessorKey: 'supplierCode',
        filterFn: 'customFilter'
      },
      {
        header: 'File Name',
        accessorKey: 'fileName',
        filterFn: 'customFilter'
      },
      {
        header: 'Issue Date From',
        accessorKey: 'issueDateFrom',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Issue Date To',
        accessorKey: 'issueDateTo',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      },
      {
        header: 'Status',
        // `statusName` preferred over the raw int, with a fallback so a
        // response that only carries `status` still renders something -
        // the same name/value pairing the accounting tables use.
        accessorKey: 'statusName',
        cell: ({ getValue, row }) => getValue() ?? row?.original?.status ?? '',
        filterFn: 'customFilter'
      },
      {
        header: 'Remarks',
        accessorKey: 'remarks',
        enableColumnFilter: false
      },
      {
        header: 'Uploaded At',
        accessorKey: 'createdAt',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      }
    ],
    [page, size]
  );

  const searchFields = useMemo(
    () => [
      {
        label: 'Supplier',
        name: 'supplierCode',
        // `isSearchable` (not type: 'searchableDropdown') is what
        // CommonFilterFields recognises for a react-select filter.
        isSearchable: true,
        options: supplierOptions,
        dataLabel: 'name',
        dataValue: 'id'
      },
      {
        label: 'Issue Date From',
        name: 'issueDateFrom',
        type: 'datePicker',
        // CommonFilterFields' built-in `date` branch passes this; routing a
        // `datePicker` through the generic branch does not, so it is set here.
        canEdit: true
      },
      {
        label: 'Issue Date To',
        name: 'issueDateTo',
        type: 'datePicker',
        canEdit: true
      },
      // Appears only once the enum values are known - see
      // STATEMENT_STATUS_OPTIONS. A dropdown with nothing in it is worse than
      // no dropdown.
      ...(STATEMENT_STATUS_OPTIONS.length > 0
        ? [
            {
              label: 'Status',
              name: 'status',
              isSearchable: true,
              options: STATEMENT_STATUS_OPTIONS,
              dataLabel: 'name',
              dataValue: 'id'
            }
          ]
        : [])
    ],
    [supplierOptions]
  );

  /**
   * Which filter params hold a date - read off the fields themselves rather
   * than hardcoded, so renaming one only means editing it in one place.
   */
  const dateParamKeys = useMemo(
    () =>
      searchFields
        .filter((field) => field?.type === 'datePicker')
        .map((field) => field?.name),
    [searchFields]
  );

  /**
   * Formats every date param to `yyyy-MM-dd` before it reaches the request.
   *
   * The picker hands back a Date OBJECT, and axios serialises one with
   * `toISOString()` - a full UTC timestamp. That is not just cosmetic noise:
   * ISO conversion shifts the calendar day for any user not on UTC. Picking
   * 17 Sep in Dhaka (UTC+6) sends `2026-09-16T18:00:00.000Z`, so the filter
   * silently asks for the WRONG DAY. `formatDate` uses date-fns `format`,
   * which reads the local calendar date, so what was picked is what goes.
   *
   * A date that will not format (invalid) is dropped rather than sent as an
   * empty string - `CommonFilterFields` has already stripped empty values by
   * this point, and re-introducing one would reach the API as `&param=`.
   */
  const handleSearchFieldsValue = (values) => {
    const next = { ...(values ?? {}) };

    dateParamKeys.forEach((key) => {
      if (!next[key]) return;

      const formatted = formatDate(next[key]);
      if (formatted) next[key] = formatted;
      else delete next[key];
    });

    setSearchValues(next);
  };

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={SUPPLIER_UPLOADED_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_UPLOADED_LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              // Read-only screen: without this the header renders an Add
              // button whose `handleAdd` is undefined and throws on click.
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
                  data={data?.data?.data ?? []}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isFetching}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  isHeaderSticky={true}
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

export default SupplierUploaded;
