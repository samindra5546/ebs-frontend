// --- third-party packages ---
import { useMemo, useState } from 'react';
import { MdDelete, MdDownload, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useDelete from '@reconciliation/hooks/use-delete';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { cancelUploadConfirmation } from '@reconciliation/Utils/confirmations';
import downloadStatement from '@reconciliation/Utils/downloadStatement';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import formatDate from '@accounting/utils/formatDate';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

/**
 * The only upload status this screen lists.
 *
 * Sent as the `Status` query param on every request, so the narrowing happens
 * server-side - filtering the returned page in the browser would instead leave
 * the paging counts describing rows that were never shown.
 *
 * A fixed constraint, not a default: there is no Status filter control, and the
 * Status column was removed with it, because every row here now has the same
 * value and a column that reads identically on every row is noise.
 * `ReconciliationEnum/UploadStatuses` is the lookup for what 2 means.
 */
const STATEMENT_STATUS_FILTER = 2;

/**
 * Supplier Uploaded Statements - route `supplier-uploaded`.
 *
 * Reads `StatementUpload/GetAll` - `supplierCode`, `issueDateFrom`,
 * `issueDateTo`, `status`, `pageNumber`, `pageSize`. Every param goes out
 * camelCase, which ASP.NET Core's query-string binding accepts since it is
 * case-insensitive. `CommonFilterFields` passes each field's `name` straight
 * through as a request param, so the field names below are WIRE names, not
 * display names.
 */
const SupplierUploaded = () => {
  const { hasViewPermission, hasDeletePermission, hasDownloadPermission } =
    useAccessPermission();

  const navigate = useNavigate();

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

  /**
   * The user's filters plus the pinned status.
   *
   * `status` is spread LAST so it cannot be overridden, and it is kept out of
   * `searchValues` on purpose - `useIsSearching` reads that to decide whether
   * to force page 1, and a param the user never set must not count as "a
   * filter is active".
   */
  const listParams = useMemo(
    () => ({ ...searchValues, status: STATEMENT_STATUS_FILTER }),
    [searchValues]
  );

  const { data, isFetching, refetch } = useGET(
    `${API.STATEMENT_UPLOAD_LIST}?pageNumber=${isSearching ? 1 : page}&pageSize=${size}`,
    listParams,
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
      }
    ],
    [supplierOptions]
  );

  const onCancelSuccess = (message) => {
    notifySuccess(message || 'Statement removed');
    refetch();
  };

  const { mutate: cancelUpload } = useDelete(
    API.CANCEL_STATEMENT,
    onCancelSuccess
  );

  // Tracked per row so only the row being fetched shows as busy, rather than
  // disabling every download button on the page.
  const [downloadingId, setDownloadingId] = useState(null);

  /**
   * Download is a direct blob fetch, not a mutation - there is nothing to
   * cache or invalidate, so it does not go through React Query.
   */
  const handleDownload = async (item) => {
    if (!item?.id) return;

    setDownloadingId(item.id);
    try {
      await downloadStatement({
        url: `${API.DOWNLOAD_STATEMENT}/${item.id}`,
        fallbackFileName: item?.fileName
      });
    } catch (error) {
      notifyError(
        error?.response?.data?.message || 'Could not download the statement'
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCancel = (item) => {
    if (!item?.id) return;

    cancelUploadConfirmation({ fileName: item?.fileName }).then((result) => {
      if (result?.isConfirmed) cancelUpload(item.id);
    });
  };

  /**
   * The id is a PATH segment, so the route is built absolutely rather than
   * relatively - reconciliation routes are mounted at `path: ''`, which means
   * a relative `navigate` would resolve against the app root, not this list.
   */
  const handleDetails = (item) => {
    if (!item?.id) return;
    navigate(`/supplier-uploaded/${item.id}/details`);
  };

  /**
   * `isShow` is mandatory - DataTable renders nothing for an action without
   * it (see its actionIcons loop).
   */
  const actionIcons = [
    {
      icon: <MdVisibility color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-info',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdDownload color="white" size={16} />,
      handler: handleDownload,
      bgColor: 'btn-success',
      tooltip: 'Download',
      componentCode: AccountingComponentCode.Download,
      isShow: () => hasDownloadPermission,
      // Only the row in flight, so one slow file does not lock the others.
      disableHandler: (item) => downloadingId === item?.id
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleCancel,
      bgColor: 'btn-danger',
      tooltip: 'Remove',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission
    }
  ];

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

export default SupplierUploaded;
