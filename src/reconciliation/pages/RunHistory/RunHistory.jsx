// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import formatDate from '@accounting/utils/formatDate';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * Reconciliation Run History - route `run-history`.
 *
 * Reads `ReconciliationRun/GetAll`. Every param goes out camelCase -
 * `supplierCode`, `issueDateFrom`, `issueDateTo`, `pageNumber`, `pageSize` -
 * which ASP.NET Core's query-string binding accepts, since it is
 * case-insensitive. `CommonFilterFields` passes each field's `name` straight
 * through as a request param, so the field names below are WIRE names, not
 * display names.
 *
 * `status` (1-5) is filtered and displayed from `ENUM_RUN_STATUSES` rather
 * than hardcoded, so the two can never disagree with the backend's own
 * members.
 */
const RunHistory = () => {
  const { hasViewPermission } = useAccessPermission();

  const navigate = useNavigate();

  const { TITLE_TEXT, RUN_HISTORY_TITLE_TEXT, RUN_HISTORY_LIST } =
    BREADCRUMB_TEXT.runHistory;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // While a filter is active the request must start from page 1 - otherwise a
  // narrowed result set is read from whatever page the user was on.
  const isSearching = useIsSearching(searchValues);

  const { data, isFetching, refetch } = useGET(
    `${API.RECONCILIATION_RUN_LIST}?pageNumber=${isSearching ? 1 : page}&pageSize=${size}`,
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
   * Run statuses, for BOTH the filter options and the Status column's label.
   *
   * Deliberately NOT gated on `searchLayout` like the supplier list above:
   * the column needs these names on first paint, whether or not the filter
   * panel was ever opened. It is a small static lookup, so one request.
   */
  const { data: runStatusResponse } = useGET(
    API.ENUM_RUN_STATUSES,
    null,
    hasViewPermission
  );

  const runStatusOptions = useMemo(
    () => toEnumOptions(runStatusResponse),
    [runStatusResponse]
  );

  const runStatusNames = useMemo(
    () => toEnumNameMap(runStatusOptions),
    [runStatusOptions]
  );

  /**
   * `supplierCode` is both the value and the label - the response ships
   * `supplierId: null` and `supplierName: null`, so the code is the only field
   * carrying data. Same mapping as the other reconciliation screens.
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
   * ⚠ ASSUMED column set - no response sample for `ReconciliationRun/GetAll`
   * yet.
   *
   * Inferred from the query params plus what a run record must carry. Correct
   * the `accessorKey`s once the real shape is known; nothing else on the page
   * depends on them.
   *
   * Status IS kept as a column here, unlike on the Uploaded Statement list
   * where it was dropped - there every row is pinned to one value, so the
   * column read identically on every row. A run's status genuinely varies
   * (1-5), which makes it the most informative field in a history.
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
        /**
         * Resolution order: a name the response supplies, else the id looked
         * up in ENUM_RUN_STATUSES, else the raw value.
         *
         * The last fallback matters - the enum request may still be in flight
         * on first paint, and showing `3` briefly beats showing nothing.
         */
        accessorKey: 'statusName',
        cell: ({ getValue, row }) => {
          const status = row?.original?.status;
          return (
            getValue() ?? runStatusNames.get(String(status)) ?? status ?? ''
          );
        },
        filterFn: 'customFilter'
      },
      {
        header: 'Run At',
        accessorKey: 'createdDate',
        cell: ({ getValue }) => dateFormatter(getValue()) || '',
        enableColumnFilter: false
      }
    ],
    [page, size, runStatusNames]
  );

  /**
   * The row's `id` is what `ReconciliationRun/Get/{id}` needs, and it travels
   * as a PATH segment - so the route is built absolutely. Reconciliation
   * routes mount at `path: ''`, which means a relative `navigate` would
   * resolve against the app root rather than this list.
   */
  const handleView = (item) => {
    if (!item?.id) return;
    navigate(`/run-history/${item.id}/details`);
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
    }
  ];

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
      {
        label: 'Status',
        name: 'status',
        isSearchable: true,
        options: runStatusOptions,
        dataLabel: 'name',
        dataValue: 'id'
      }
    ],
    [supplierOptions, runStatusOptions]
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
   * silently asks for the WRONG DAY. `formatDate` reads the local calendar
   * date, so what was picked is what goes.
   *
   * A date that will not format is dropped rather than sent as an empty
   * string - `CommonFilterFields` has already stripped empty values by this
   * point, and re-introducing one would reach the API as `&param=`.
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
        activeMenu={RUN_HISTORY_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={RUN_HISTORY_LIST}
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
    </>
  );
};

export default RunHistory;
