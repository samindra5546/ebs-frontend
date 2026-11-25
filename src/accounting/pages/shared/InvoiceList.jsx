// --- third-party packages ---
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Badge,
  Button,
  ButtonGroup,
  Form,
  Tab,
  Tabs
} from 'react-bootstrap';
import {
  BsArrowCounterclockwise,
  BsBan,
  BsChatLeftText,
  BsCheckAll,
  BsEye,
  BsShieldCheck,
  BsShieldExclamation,
  BsShieldSlash
} from 'react-icons/bs';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import { CustomOverlay } from '@accounting/components/common/DataTable/TableHelpers';
import Loading from '@accounting/components/common/Loading';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import { buildDimensionNamesOrdered } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import BulkActionBar from '@accounting/components/invoice/BulkActionBar';
import ViewPostedUnPostedInvoiceDetails from '@accounting/components/invoice/ViewPostedUnPostedInvoiceDetails';
import InvoiceListFilters from '@accounting/components/reports/TransactionFilter/InvoiceListFilters';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { toReportPayloadCurrency } from '@accounting/hooks/useDynamicCurrencyOptions';
import {
  dateFormatter,
  formatDateWithMonth,
  getCurrentDate
} from '@accounting/utilities/acc_dateFormatter';
import {
  // bank_payment_create__path,
  // bank_payment_list__path,
  // customer_invoice_list__path,
  // customer_journal_create__path,
  // gl_journal_create__path,
  // journal_invoice_list__path,
  // supplier_invoice_list__path,
  // supplier_journal_create__path,
  general_entry_path,
  general_list_path
} from '@accounting/utilities/pathName';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import {
  buildQueryString,
  getFormattedFileName,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { ActionTypeNames, getSCEIndicator } from '@accounting/utils/constants';
import {
  notifyError,
  notifyInfo,
  notifySuccess
} from '@accounting/utils/customToast';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import ConfirmActionModal from './ConfirmActionModal';
import ReverseEntryModal from './ReverseEntryModal';

const unPostedTab = 'unPostedTab';
const postedTab = 'postedTab';

// Backend `DataSource` enum values (swagger: 1-7, unnamed) whose posted
// vouchers must never offer Reverse Entry (user rule, 2026-11-19). Matched by
// id, never by `dataSourceName`. Number() because ids can arrive as strings.
const NON_REVERSIBLE_DATA_SOURCES = [1];
const isReversibleDataSource = (item) =>
  !NON_REVERSIBLE_DATA_SOURCES.includes(Number(item?.dataSource));

// The voucher's own narration can run long: truncated with a tooltip, same as
// the General Ledger's narration column, so one row cannot stretch the table.
const renderParticularCell = ({ getValue }) => (
  <CustomOverlay body={getValue()} />
);

const {
  glModule: { CONFIG_TITLE_TXT },
  accPayable: { TITLE_TEXT, SUPPLIER_TITLE_TEXT },
  accReceivable: { TITLE_TEXT: CUSTOMER_TITLE, CUSTOMER_TITLE_TEXT },
  chequeManagement: { MOTHER_MENU },
  voucher: { VOUCHER_TITLE_TXT, VOUCHER_LIST }
} = BREADCRUMB_TEXT;

const JOURNAL = 'Journal';
const INVOICE_LIST = 'Invoice List';

const postedTitle = `Voucher Posted ${INVOICE_LIST}`;
const unPostedTitle = `Voucher Un-Posted ${INVOICE_LIST}`;

const postingKeyConfig = {
  // [supplier_invoice_list__path]: {
  //   type: postingKeyTypes?.Vendor,
  //   createPath: supplier_journal_create__path,
  //   excelFileName: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`,
  //   parentMenu: TITLE_TEXT,
  //   activeMenu: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`
  // },
  // [customer_invoice_list__path]: {
  //   type: postingKeyTypes?.Customer,
  //   createPath: customer_journal_create__path,
  //   excelFileName: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`,
  //   parentMenu: CUSTOMER_TITLE,
  //   activeMenu: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`
  // },
  // [bank_payment_list__path]: {
  //   type: postingKeyTypes?.Bank,
  //   createPath: bank_payment_create__path,
  //   excelFileName: `${MOTHER_MENU} ${INVOICE_LIST}`,
  //   parentMenu: MOTHER_MENU,
  //   activeMenu: `${MOTHER_MENU} ${INVOICE_LIST}`
  // },
  // [journal_invoice_list__path]: {
  //   type: postingKeyTypes?.GL,
  //   createPath: gl_journal_create__path,
  //   excelFileName: `${JOURNAL} ${INVOICE_LIST}`,
  //   parentMenu: CONFIG_TITLE_TXT,
  //   activeMenu: `${JOURNAL} ${INVOICE_LIST}`
  // },
  [general_list_path]: {
    type: null,
    createPath: general_entry_path,
    excelFileName: `${VOUCHER_LIST}`,
    parentMenu: VOUCHER_TITLE_TXT,
    activeMenu: VOUCHER_LIST
  }
};

const taxStatusConfig = {
  excluded: { variant: 'danger', label: 'Excluded', icon: <BsShieldSlash /> },
  partial: {
    variant: 'secondary',
    label: 'Partial',
    icon: <BsShieldExclamation />
  },
  included: { variant: 'success', label: 'Included', icon: <BsShieldCheck /> }
};

const statusBadgeConfig = {
  [ActionTypeNames.Pending]: { label: 'Pending', variant: 'warning' },
  [ActionTypeNames.Approved]: { label: 'Approved', variant: 'success' },
  [ActionTypeNames.Rejected]: { label: 'Rejected', variant: 'danger' }
};

const statusColumn = {
  header: 'Status',
  accessorKey: 'status',
  enableSorting: false,
  enableGlobalFilter: false,
  enableColumnFilter: false,
  size: 110,
  meta: { align: 'center', hideInToggler: true },
  cell: ({ getValue }) => {
    const cfg = statusBadgeConfig[getValue()];
    if (!cfg) return null;
    return <Badge bg={cfg.variant}>{cfg.label}</Badge>;
  }
};

function getActionModalTitle(type, postDataLength) {
  if (type === 'reject') return 'Reject Voucher';
  if (type === 'bulkReject') return `Reject ${postDataLength} Voucher(s)`;
  return `Approve ${postDataLength} Voucher(s)?`;
}

function getActionModalDescription(type, actionModalItem, postDataLength) {
  if (type === 'reject') {
    return (
      <>
        Voucher <strong>{actionModalItem?.documentNumber}</strong> will be sent
        back to the initiator (<strong>{actionModalItem?.entryBy}</strong>) for
        correction.
      </>
    );
  }
  if (type === 'bulkReject') {
    return (
      <>
        <strong>{postDataLength}</strong> selected voucher(s) will be sent back
        to their initiators for correction.
      </>
    );
  }
  return (
    <>
      Are you sure you want to approve <strong>{postDataLength}</strong>{' '}
      selected voucher(s)? Once approved, the initiators will be able to post
      them.
    </>
  );
}

export default function InvoiceList() {
  const {
    TransactionsBulkDelete,
    TransactionsBulkPost,
    ApproveRejectVoucher,
    ExportAllTransactions,
    ExportPostedTransactions,
    TaxPermission,
    Update,
    Delete
  } = AccountingComponentCode;

  const { dimensionFields } = useCompanyDimensions();

  const {
    ToggleIgnore,
    DOCUMENT_TYPES_DD,
    ModuleWiseTransactionReport,
    GetModuleWiseTransactionById,
    PostTransaction,
    BulkDelete,
    RejectVoucher,
    RejectVoucherComment,
    ApproveVoucher,
    ProcessReversedVoucher
  } = API;

  const activeBranch = getActiveBranch();

  const location = useLocation();
  const { pathname, state = {} } = location || {};

  const navigate = useNavigate();
  const { userData } = useUserContext();
  // const isInitialized = useRef(false);

  //#region STATES

  const [key, setKey] = useState(null);
  const [isDownloadable, setIsDownloadable] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);
  const [searchValues, setSearchValues] = useState('');
  const [searchLayout, setSearchLayout] = useState(false);
  const [postData, setPostData] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [cModuleWiseTransactionDetails, setCModuleWiseTransactionDetails] =
    useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});

  // dimensionNamesOrdered is derived here (reactively, off dimensionFields),
  // NOT baked into transactionDetails inside fetchShowInfo. dimensionFields
  // comes from a separate, independently-loading query - baking it in at
  // fetch time races that query: if dimensionFields is still empty at that
  // moment, buildDimensionNamesOrdered returns [] and it's stuck that way
  // forever (nothing re-triggers the computation once dimensionFields
  // finishes loading). Deriving it here means it recomputes whenever either
  // input changes, so it can never go stale. Feeds both the on-screen table
  // (InvoiceCommonDetails, via cModuleWiseTransactionDetails) and the PDF
  // (transactionPDFMaker, via voucherDetails) - both already fall back to
  // the old departmentSetupName/airportName/posName fields when
  // dimensionNamesOrdered is nullish, but those fields no longer come back
  // from the API at all, so an empty (not nullish) dimensionNamesOrdered
  // silently rendered nothing.
  // dimensionItem sometimes comes back as null, '', or an empty
  // object/stringified "{}" (no dimensions set on that transaction) - guard
  // against all of them rather than trusting buildDimensionNamesOrdered's own
  // (string-only) falsy check.
  const hasDimensionItem = (dimensionItem) => {
    if (!dimensionItem) return false;
    if (typeof dimensionItem === 'string') {
      const trimmed = dimensionItem.trim();
      return trimmed.length > 0 && trimmed !== '{}';
    }
    if (typeof dimensionItem === 'object')
      return Object.keys(dimensionItem).length > 0;
    return true;
  };

  const withDimensionNames = (items = []) =>
    items.map((item) => ({
      ...item,
      dimensionNamesOrdered: hasDimensionItem(item?.dimensionItem)
        ? buildDimensionNamesOrdered(item?.dimensionItem, dimensionFields)
        : []
    }));

  const enrichedCModuleWiseTransactionDetails = useMemo(
    () => withDimensionNames(cModuleWiseTransactionDetails),
    [cModuleWiseTransactionDetails, dimensionFields]
  );

  const enrichedVoucherDetails = useMemo(
    () => withDimensionNames(voucherDetails),
    [voucherDetails, dimensionFields]
  );

  const [createdById, setCreatedById] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState([]);
  const [isPosted, setIsPosted] = useState(false);
  const [isAllChecked, setIsAllChecked] = useState(false);

  const [show, setShow] = useState(false);
  const [postalEditModal, setPostedEditModal] = useState(false);

  const baseURL = `${ModuleWiseTransactionReport}?branchIds=${activeBranch?.branchId}`;
  const [searchURL, setSearchURL] = useState('');

  // Currency the list is showing, read back off the URL it was fetched with -
  // that also covers the filterState restored on return from the editor, which
  // never re-populates searchValues. The filter omits currencyCode when the
  // branch's own currency is selected, so absent means "as booked". Same rule
  // General.jsx applies to the report detail modals (toReportPayloadCurrency).
  const detailsCurrencyCode = toReportPayloadCurrency(
    new URLSearchParams(searchURL.split('?')[1]).get('currencyCode'),
    activeBranch?.currencyCode
  );

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [updateURL, setUpdateURL] = useState(ToggleIgnore);
  const [showTaxConfirmModal, setShowTaxConfirmModal] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState({});

  const [isChecker, setIsChecker] = useState(false);
  const [status, setStatus] = useState(ActionTypeNames.Pending);
  const [actionModal, setActionModal] = useState(null);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [reverseEntryVoucher, setReverseEntryVoucher] = useState(null);

  // Voucher whose rejection history is on screen - holds the row, so the modal
  // can title itself with the voucher number while the request is in flight.
  const [rejectCommentVoucher, setRejectCommentVoucher] = useState(null);

  const {
    data: { data: rejectComments = [] } = {},
    isLoading: rejectCommentsLoading
  } = useGET(
    RejectVoucherComment,
    { transactionNo: rejectCommentVoucher?.documentNumber },
    Boolean(rejectCommentVoucher?.documentNumber)
  );

  //#endregion

  const handleBackNavigation = () => {
    navigate('/batch-voucher-list', { state: { ...state } });
  };

  const currentPostingKeyCategoryId = postingKeyConfig[pathname]?.type;

  const stringListRemover = (input) => {
    return input
      ?.toString()
      ?.replace(/\b[Ll]ist\b/g, '')
      ?.trim();
  };

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { hasPermission: hasBulkDeletePermission } = useAccessPermission(
    TransactionsBulkDelete
  );

  const { hasPermission: hasBulkPostingPermission } =
    useAccessPermission(TransactionsBulkPost);

  // Not "may enter Checker Mode": opening someone else's batch puts the user
  // in Checker Mode too (the only mode that lists another user's vouchers), so
  // each approve / reject control checks this itself.
  const { hasPermission: hasApproveRejectPermission } =
    useAccessPermission(ApproveRejectVoucher);

  const { hasPermission: hasAllExportPermission } = useAccessPermission(
    ExportAllTransactions
  );

  const { hasPermission: hasPostedExportPermission } = useAccessPermission(
    ExportPostedTransactions
  );

  const { hasPermission: shouldShowTaxColumn } =
    useAccessPermission(TaxPermission);

  const uncheckCheckbox = () => {
    setIsAllChecked(false);
    setPostData([]);
  };

  const postedColumns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        meta: { hideInToggler: true }
      },
      { header: 'Voucher Number', accessorKey: 'documentNumber', size: 120 },
      {
        header: 'Voucher Date',
        accessorKey: 'transDate',
        cell: ({ getValue }) => formatDateWithMonth(getValue()),
        filterFn: 'dateFilter'
      },
      { header: 'Reference No', accessorKey: 'referenceCode' },
      {
        // Shows the account, not the voucher narration: `accName` is
        // precomputed as "Account Name (Account No)" in the `data` useMemo
        // below. A plain accessorKey (rather than an accessorFn combining the
        // two here) keeps the combined string as the single value that the
        // cell, the column filter, the global search and the Excel export all
        // read.
        header: 'First Account Name',
        accessorKey: 'accName',
        filterFn: 'customFilter',
        size: 300
      },
      {
        // The voucher-level narration (`genParticular`), as typed on the
        // voucher. Both tabs: unPostedColumns spreads this list.
        header: 'Particular',
        accessorKey: 'genParticular',
        filterFn: 'customFilter',
        cell: renderParticularCell,
        size: 250
      },
      {
        header: 'Amount',
        accessorKey: 'total',
        cell: ({ getValue }) => amountFormatter(getValue()),
        meta: {
          align: 'right'
        }
      },
      { header: 'Entry User', accessorKey: 'entryBy' },
      { header: 'Data Source', accessorKey: 'dataSourceName', size: 100 }
    ],
    [page, size]
  );

  const onSuccess = (msg) => {
    notifySuccess(msg);
    // setPostData([]);
    uncheckCheckbox();
    refetch();
    setUpdateURL(`${ToggleIgnore}`);
  };

  const { mutate: updateTaxStatus, isLoading: isUpdating } = usePut(
    updateURL,
    onSuccess
  );

  const handleTaxStatusToggle = useCallback(
    (voucher) => {
      if (!voucher?.id || isUpdating) return;
      setSelectedVoucher(voucher);
      setUpdateURL(`${ToggleIgnore}/${voucher?.id}`);
      setShowTaxConfirmModal(true);
    },
    [isUpdating, ToggleIgnore]
  );

  const handleConfirmTaxStatusChange = () => {
    if (!selectedVoucher) return;
    updateTaxStatus({ isIgnore: !Boolean(selectedVoucher?.isIgnore) });
    setShowTaxConfirmModal(false);
    setSelectedVoucher({});
  };

  const handleCancelTaxStatusChange = () => {
    setShowTaxConfirmModal(false);
    setSelectedVoucher({});
    setUpdateURL(`${ToggleIgnore}`);
  };

  const taxColumn = useMemo(
    () => [
      {
        header: 'Tax Status',
        accessorKey: 'isIgnore',
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        cell: ({ row }) => {
          const { isIgnore, isPartialIgnore, taxStatus } = row?.original ?? {};
          const cfg = isIgnore
            ? taxStatusConfig.excluded
            : isPartialIgnore
              ? taxStatusConfig.partial
              : taxStatusConfig.included;

          // A rejected voucher is going back to the maker to be corrected and
          // resubmitted, so its tax status is not something to toggle from the
          // list in the meantime - the change would be made against a voucher
          // that is about to be edited anyway.
          //
          // Gated on tab + filter alone, not on role: the same reasoning holds
          // for the checker who rejected it and the maker who has to fix it.
          // Same condition as the Rejection Reason icon below.
          const isRejectedUnposted =
            key === unPostedTab && status === ActionTypeNames.Rejected;

          return (
            <Button
              onClick={() => handleTaxStatusToggle(row?.original)}
              variant={cfg.variant}
              disabled={isRejectedUnposted}
              title={
                isRejectedUnposted
                  ? 'Tax status cannot be changed while the voucher is rejected'
                  : (taxStatus ?? cfg.label)
              }>
              {cfg.icon} {cfg.label}
            </Button>
          );
        },
        minSize: 180,
        meta: {
          align: 'center',
          hideInToggler: true
        }
      }
    ],
    [handleTaxStatusToggle, key, status]
  );

  // Drives the multi-select ("All") column and the bulk action bar.
  //
  // Rejected vouchers have none: a rejection is final for the checker, so
  // there is nothing left to approve in bulk, and the maker has to open each
  // one to correct it. The checker used to be exempt from the Rejected rule
  // (`|| isChecker`) back when a rejected voucher could be re-approved
  // straight from the list - that is no longer allowed, and with the bulk
  // approve button gone the column selected rows nothing could act on.
  const hasBulkActions = !isPosted && status !== ActionTypeNames.Rejected;

  const handleClose = () => setShow(false);
  const handlePostalEditModalClose = () => setPostedEditModal(false);

  const { data: voucherIdsData } = useGET(DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const voucherIdList = useMemo(
    () => voucherIdsData?.data?.map((item) => item?.id),
    [voucherIdsData?.data]
  );

  const allVoucherIDs = convertArrayToQueryString(
    'voucherCategoryIds',
    voucherIdList
  );

  function convertArrayToQueryString(key, array) {
    if (Array.isArray(array) && array.length > 0) {
      return `${encodeURIComponent(key)}=${array.join(',')}`;
    }
    return '';
  }

  const {
    data: dataFromAPI,
    isLoading,
    refetch
  } = useGET(searchURL, null, !!searchURL);

  const data = useMemo(() => {
    if (!dataFromAPI?.data?.data?.length) return dataFromAPI ?? {};
    return {
      ...dataFromAPI,
      data: {
        ...dataFromAPI.data,
        // Backs the "First Account Name" column - see postedColumns above. Built with
        // filter(Boolean) rather than a template literal so a row missing
        // either half renders "Cash" or "" instead of "Cash (undefined)".
        data: dataFromAPI?.data?.data?.map(
          ({ accName, accountNo, ...rest }) => ({
            ...rest,
            accName: [accName, accountNo && `(${accountNo})`]
              .filter(Boolean)
              .join(' ')
          })
        )
      }
    };
  }, [dataFromAPI]);

  const handleCheckboxChange = useCallback(
    (e) => {
      const isChecked = e.target.checked;
      setIsAllChecked(isChecked);

      if (isChecked) {
        setPostData(
          data?.data?.data?.map((item) => ({
            transNo: item?.documentNumber?.trim()
          }))
        );
      } else {
        setPostData([]);
      }
    },
    [data]
  );

  const selectAllColumn = useMemo(
    () => ({
      header: () => (
        <label className="d-flex align-items-center justify-content-center gap-2">
          <input
            type="checkbox"
            className="form-check-input"
            checked={isAllChecked}
            onChange={handleCheckboxChange}
          />
          All
        </label>
      ),
      accessorKey: 'id',
      cell: ({ row }) => (
        <Form.Check
          checked={postData?.some(
            (post) => post?.transNo === row?.original?.documentNumber?.trim()
          )}
          onChange={(e) => {
            if (e.target.checked) {
              if (
                !postData?.some(
                  (post) => post?.transNo === row?.original?.documentNumber
                )
              ) {
                setPostData((prev) => [
                  ...prev,
                  { transNo: row?.original?.documentNumber?.trim() }
                ]);
              }
            } else {
              setPostData((prev) =>
                prev.filter(
                  (post) =>
                    post?.transNo !== row?.original?.documentNumber?.trim()
                )
              );
            }
          }}
        />
      ),
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      size: 80,
      meta: { align: 'center', hideInToggler: true }
    }),
    [isAllChecked, postData, handleCheckboxChange]
  );

  const unPostedColumns = useMemo(
    () => [
      ...postedColumns,
      statusColumn,
      ...(shouldShowTaxColumn ? taxColumn : []),
      ...(hasBulkActions ? [selectAllColumn] : [])
    ],
    [
      postedColumns,
      taxColumn,
      selectAllColumn,
      shouldShowTaxColumn,
      hasBulkActions
    ]
  );

  useEffect(() => {
    if (!key) return;
    if (!voucherIdList?.length) return;

    let url = '';
    const checkerParam = `&isChecker=${isChecker}`;
    const statusParam = key === unPostedTab ? `&status=${status}` : '';
    const addParams = `&pageNumber=${page}&pageSize=${size}&isPosted=${isPosted}&ignoreYearClose=true${checkerParam}${statusParam}`;

    if (searchValues) {
      if (key === postedTab) {
        const params = new URLSearchParams(searchValues);
        const hasFromDate = params.has('fromDate');
        const hasToDate = params.has('toDate');

        let initialReqURL = `${baseURL}`;

        if (!hasFromDate) initialReqURL += `&fromDate=${getCurrentDate()}`;
        if (!hasToDate) initialReqURL += `&toDate=${getCurrentDate()}`;

        url = `${initialReqURL}&${searchValues}${addParams}`;
      } else {
        url = `${baseURL}&${searchValues}${addParams}`;
      }
    } else {
      const navigationQueryString =
        buildQueryString({
          batchCode: state?.batchFilters?.batchCode,
          userId: state?.batchFilters?.createdUserId,
          referenceCode: state?.searchParams?.batchReference
        }) || '';

      if (key === postedTab) {
        if (navigationQueryString) {
          url = `${baseURL}&${navigationQueryString}`;
        } else {
          url = `${baseURL}&fromDate=${getCurrentDate()}&toDate=${getCurrentDate()}`;
          notifyInfo(
            "Showing today's transactions. Use filters to change the date range."
          );
        }

        url += `&${allVoucherIDs}${addParams}`;
      } else {
        const filterParam = state?.filterState;

        if (filterParam) {
          setSearchURL(
            `${baseURL}&${filterParam}${checkerParam}${statusParam}`
          );
          return;
        }

        url = navigationQueryString
          ? `${baseURL}&${navigationQueryString}&`
          : `${baseURL}&`;
        url += `${allVoucherIDs}${addParams}`;
      }
    }

    if (url) {
      setSearchURL(url);
    }
  }, [key, voucherIdList, page, size, isPosted, isChecker, status]);

  const handleFilteredDataChange = useCallback((_data, filters, search) => {
    setColumnFilters(filters ?? []);
    setGlobalFilter(search ?? '');
  }, []);

  // Mirrors each filterable/globally-searchable column's own value.
  const columnValueGetters = {
    documentNumber: (item) => item?.documentNumber,
    transDate: (item) => dateFormatter(item?.transDate),
    referenceCode: (item) => item?.referenceCode,
    accName: (item) => item?.accName,
    genParticular: (item) => item?.genParticular,
    total: (item) => item?.total,
    entryBy: (item) => item?.entryBy,
    dataSourceName: (item) => item?.dataSourceName
  };

  const matchesColumnFilters = (item, filters) =>
    filters.every(({ id, value }) => {
      if (value === '' || value === undefined || value === null) return true;
      const getValue = columnValueGetters[id];
      if (!getValue) return true;
      const itemValue = getValue(item);
      if (typeof itemValue === 'boolean')
        return String(itemValue) === String(value);
      return itemValue
        ?.toString()
        .toLowerCase()
        .includes(String(value).trim().toLowerCase());
    });

  const globalSearchableGetters = Object.values(columnValueGetters);

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableGetters.some((getValue) =>
      getValue(item)?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  const matchesExportFilters = (item) =>
    matchesColumnFilters(item, columnFilters) &&
    matchesGlobalFilter(item, globalFilter);

  const handleExport = () => {
    const dataArr = (data?.data?.data || []).filter(matchesExportFilters);

    const topHeaders = [
      [
        {
          title: key === postedTab ? postedTitle : unPostedTitle,
          colspan: 8,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      []
    ];

    const decoration = [
      { key: 'documentNumber', label: 'Voucher Number', width: 15 },
      {
        key: 'transDate',
        label: 'Voucher Date',
        render: (row) => formatDateWithMonth(row?.transDate),
        width: 15
      },
      { key: 'referenceCode', label: 'Reference No', width: 15 },
      // Labelled as on screen: `accName` is the First Account Name column, and
      // "Particular" is now the voucher's own `genParticular`.
      { key: 'accName', label: 'First Account Name', width: 35 },
      { key: 'genParticular', label: 'Particular', width: 35 },
      {
        key: 'total',
        label: 'Amount',
        render: (row) => Math.abs(row?.total || 0),
        format: '#,##0.00',
        width: 30
      },
      { label: 'Entry User', key: 'entryBy', width: 30 },
      { label: 'Data Source', key: 'dataSourceName', width: 10 }
    ];

    exportStyledXL({
      topHeaders: topHeaders,
      treeData: dataArr || [],
      filename:
        getFormattedFileName(key === postedTab ? postedTitle : unPostedTitle) ||
        '',
      decorationStyle: decoration,
      setIsLoading: setExcelLoading
    });
  };

  // function handleAddBtn() {
  //   navigate(postingKeyConfig[pathname]?.createPath);
  // }

  // get and show view info
  async function fetchShowInfo(apiEndpoint, rowStatus) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint, {
        params: detailsCurrencyCode
          ? { currencyCode: detailsCurrencyCode }
          : undefined
      });

      setAttachmentFiles(response?.data?.data?.voucherAttachments);

      // dimensionNamesOrdered is derived reactively further up (see
      // enrichedCModuleWiseTransactionDetails/enrichedVoucherDetails) - not
      // baked in here, since dimensionFields can still be loading at this
      // point.
      const transactionDetails =
        response?.data?.data?.moduleWiseTransactionDetails || [];

      setCModuleWiseTransactionDetails(transactionDetails);

      setVoucherDetails(
        transactionDetails?.map((item) => ({
          ...item,
          indicator: getSCEIndicator(item),

          accNo: item?.chartOfAccountNo,
          accName: item?.chartofAccountName,

          drAmount: Math.max(item?.drCrAmount ?? 0, 0),
          crAmount: Math.abs(Math.min(item?.drCrAmount ?? 0, 0))
        }))
      );

      setVoucherInfo({
        ...response?.data?.data,
        entryUser: response?.data?.data?.entryBy,
        postingUser: response?.data?.data?.postingBy,
        postingDate: response?.data?.data?.postedDate,
        voucherType: response?.data?.data?.voucherCategory,
        transNo: response?.data?.data?.documentNumber,
        voucherCategory: response?.data?.data?.voucherCategoryName,
        totalDrCrAmount: response?.data?.data?.total,
        postedVoucherId: response?.data?.data?.id,
        status: response?.data?.data?.status ?? rowStatus
      });

      setCreatedById(response?.data?.data?.createdBy);
    } catch (error) {
      errorMessageHandler(error);
    }
  }

  function editHandler(item) {
    // const path = postingKeyConfig[pathname]?.createPath;

    if (key === unPostedTab) {
      navigate(`${item?.id}`, {
        state: {
          id: item?.id,
          name: key,
          ...state,
          ...(searchValues?.length > 0 && {
            filterState: `${searchValues}&pageNumber=${page}&pageSize=${size}&isPosted=${isPosted}&ignoreYearClose=true`
          })
        }
      });
    } else {
      setPostedEditModal(true);
      const path2 = `${GetModuleWiseTransactionById}/${item?.id}`;
      fetchShowInfo(path2);
    }
  }

  const handleDelete = async (item) => {
    const id = item?.id;
    if (!id) return;
    const confirmed = await checkForConfirmation({
      msg: 'You want to permanently delete this voucher? This action cannot be undone',
      isWarning: true,
      confirmButtonText: 'Yes, delete'
    });
    if (confirmed) handleBulkDelete([id]);
  };

  const handleView = (id, rowStatus) => {
    setShow(true);
    fetchShowInfo(`${GetModuleWiseTransactionById}/${id}`, rowStatus);
  };

  const handleReverseEntry = (item) => {
    setReverseEntryVoucher(item);
  };

  const handleCloseReverseEntryModal = () => {
    setReverseEntryVoucher(null);
  };

  const handleConfirmReverseEntry = (reason, voucher) => {
    reverseEntryMutate({ transactionId: voucher?.id, reason });
  };

  const actionIcons = useMemo(() => {
    // Only meaningful on the un-posted tab filtered to Rejected: that is the
    // one state where a voucher HAS review comments explaining why it came
    // back. Gated on tab + filter alone, not on role - the maker needs the
    // reason to fix it, and the checker to see what was already said.
    const rejectCommentIcon = {
      icon: <BsChatLeftText color="white" size={16} />,
      handler: (item) => setRejectCommentVoucher(item),
      bgColor: 'btn-dark',
      tooltip: 'Rejection Reason',
      isShow: () => key === unPostedTab && status === ActionTypeNames.Rejected
    };

    const viewIcon = {
      icon: <BsEye color="white" size={16} />,
      handler: ({ id, status }) => handleView(id, status),
      bgColor: 'btn-success',
      tooltip: 'View',
      isShow: () => true
    };

    if (isChecker && key === unPostedTab) {
      const approveIcon = {
        icon: <BsCheckAll color="white" size={16} />,
        handler: (item) => handleRowApprove(item),
        bgColor: 'btn-warning',
        tooltip: 'Approve',
        isShow: () =>
          hasApproveRejectPermission && status === ActionTypeNames.Pending
      };
      const rejectIcon = {
        icon: <BsBan color="white" size={16} />,
        handler: (item) => handleRowReject(item),
        bgColor: 'btn-danger',
        tooltip: 'Reject',
        isShow: () =>
          hasApproveRejectPermission &&
          (status === ActionTypeNames.Pending ||
            status === ActionTypeNames.Approved)
      };
      return [viewIcon, rejectCommentIcon, approveIcon, rejectIcon];
    }

    // An already-reversed voucher is settled history - it can't be reversed a
    // second time, edited, or deleted. Only View stays available.
    //
    // DataTable hides an action whose componentCode the user lacks (since
    // 2026-11-17), so the permission flags in isShow below are a second check,
    // kept because Reverse Entry has no componentCode and gates on its own.
    return [
      viewIcon,
      rejectCommentIcon,
      {
        icon: (
          <BsArrowCounterclockwise
            color="var(--btn-secondary-text)"
            size={16}
          />
        ),
        handler: (item) => handleReverseEntry(item),
        bgColor: 'btn-secondary',
        tooltip: 'Reverse Entry',
        isShow: ({ original: item }) =>
          hasBulkPostingPermission &&
          isPosted &&
          !isChecker &&
          !item?.isReversed &&
          isReversibleDataSource(item)
      },
      {
        icon: <MdModeEditOutline color="white" size={16} />,
        handler: (item) => editHandler(item),
        bgColor: 'btn-warning',
        tooltip: 'Edit',
        isShow: ({ original: item }) =>
          hasUpdatePermission &&
          userData?.id === item?.createdBy &&
          !item?.isReversed,
        componentCode: Update
      },
      {
        icon: <MdDelete color="white" size={16} />,
        handler: (item) => handleDelete(item),
        bgColor: 'btn-danger',
        tooltip: 'Delete',
        isShow: ({ original: item }) =>
          hasDeletePermission &&
          key === unPostedTab &&
          userData?.id === item?.createdBy &&
          !item?.isReversed,
        componentCode: Delete
      }
    ];
    // The handlers close over these, so a filter submit or page change must
    // rebuild them: detailsCurrencyCode for View / posted Edit, and
    // searchValues/page/size/state for the filterState Edit hands the editor.
  }, [
    isChecker,
    key,
    status,
    isPosted,
    userData?.id,
    detailsCurrencyCode,
    searchValues,
    page,
    size,
    state,
    hasApproveRejectPermission,
    hasBulkPostingPermission,
    hasUpdatePermission,
    hasDeletePermission
  ]);

  const { mutate: invoicePostMutate, isLoading: invoicePostLoading } = usePost(
    PostTransaction,
    onSuccess,
    errorMessageHandler
  );

  const { mutate: approveMutate, isLoading: approveLoading } = usePost(
    ApproveVoucher,
    onSuccess,
    errorMessageHandler
  );

  const { mutate: rejectMutate, isLoading: rejectLoading } = usePost(
    RejectVoucher,
    onSuccess,
    errorMessageHandler
  );

  // bulk delete
  const { mutate: handleBulkDelete, isLoading: bulkDeleteLoading } = usePost(
    BulkDelete,
    onSuccess,
    errorMessageHandler
  );

  const { mutate: reverseEntryMutate, isLoading: reverseEntryLoading } =
    usePost(
      ProcessReversedVoucher,
      (msg) => {
        onSuccess(msg);
        setReverseEntryVoucher(null);
      },
      errorMessageHandler
    );

  const handleBulkDeleteTransaction = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    const formData = data?.data?.data
      ?.filter((item) =>
        postData?.some((post) => post.transNo === item.documentNumber)
      )
      ?.map((item) => item.id);

    const confirmation = await checkForConfirmation({
      msg: 'You want to permanently delete these vouchers? This action cannot be undone',
      isWarning: true
    });
    if (confirmation) handleBulkDelete(formData);
  };

  function isUserAllowedToDelete() {
    // Arriving via handleVoucherListPageNavigation (Voucher365List.jsx) never
    // populates `searchValues` - that's only ever set by the filter form's
    // own submit handler (getSearchValues) - and `searchValues` can't be
    // seeded from batchFilters here either, since its truthiness also drives
    // which URL-building branch the other effect (above) uses to fetch the
    // list; doing so would break that fetch. So check batchFilters directly
    // first, same comparison the isChecker effect above already uses.
    if (!isEmptyObject(state?.batchFilters)) {
      return userData?.id === state?.batchFilters?.createdUserId;
    }
    const params = new URLSearchParams(searchValues);
    const userId = params.get('userId');
    return userData?.id === userId;
  }

  const handleBulkApprove = () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }
    setActionModal({ type: 'bulkApprove' });
  };

  const handleBulkReject = () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }
    setActionModal({ type: 'bulkReject' });
  };

  const handleRowApprove = (item) => {
    approveMutate({ transactionNos: [item.documentNumber] });
  };

  const handleRowReject = (item) => {
    setActionModal({ type: 'reject', item });
  };

  const handleBulkPosting = async () => {
    if (!postData?.length) {
      notifyError('At least one transaction must be selected!');
      return;
    }

    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to post the selected Vouchers?',
      isWarning: true
    });

    if (confirmation) invoicePostMutate(postData);
  };

  const getSearchValues = (queryString) => {
    const checkerParam = `&isChecker=${isChecker}`;
    const statusParam = key === unPostedTab ? `&status=${status}` : '';
    const paginationParams = `&pageNumber=${page}&pageSize=${size}&isPosted=${isPosted}&ignoreYearClose=true`;
    setSearchValues(queryString);
    setSearchURL(
      `${baseURL}&${queryString}${paginationParams}${checkerParam}${statusParam}`
    );
    setSearchLayout(false);
  };

  const downloadPermissionResolver = () => {
    if (key === unPostedTab && hasAllExportPermission) setIsDownloadable(true);
    else if (key !== unPostedTab && hasPostedExportPermission)
      setIsDownloadable(true);
    else setIsDownloadable(false);
  };

  useEffect(() => {
    downloadPermissionResolver();
  }, [key]);

  // A preset is applied ONCE. This effect also re-runs when userData resolves
  // (for the batchFilters branch below), and without the latch that second run
  // would yank the user back to the preset's tab/filter after they had already
  // clicked elsewhere.
  const hasAppliedPresetRef = useRef(false);

  useEffect(() => {
    if (!isEmptyObject(state?.batchFilters)) {
      setKey(state?.batchFilters?.isPosted ? postedTab : unPostedTab);
      setIsPosted(state?.batchFilters?.isPosted);

      // A batch created by someone else can't be found under Maker Mode
      // (which scopes the query to the logged-in user's own vouchers) - only
      // Checker Mode queries by an arbitrary userId. Wait for userData to
      // resolve before deciding, so a not-yet-loaded id doesn't momentarily
      // read as "different user" and flip into Checker Mode by mistake.
      if (userData?.id) {
        setIsChecker(state?.batchFilters?.createdUserId !== userData.id);
      }
      return;
    }

    // Deep link from elsewhere in the app (currently the dashboard's Unposted
    // Voucher card) asking for a specific mode/tab/filter combination. Unlike
    // `batchFilters` this does NOT lock the tab switcher - it only decides
    // where the user lands.
    const preset = state?.voucherListPreset;
    if (!isEmptyObject(preset) && !hasAppliedPresetRef.current) {
      hasAppliedPresetRef.current = true;

      const landOnPosted = !!preset?.isPosted;
      setKey(landOnPosted ? postedTab : unPostedTab);
      setIsPosted(landOnPosted);
      // The preset asks for Checker Mode to approve, so it is honoured only
      // for a role that may.
      setIsChecker(!!preset?.isChecker && hasApproveRejectPermission);
      if (preset?.status) setStatus(preset.status);
      return;
    }

    if (!key) setKey(unPostedTab);
  }, [
    state?.batchFilters,
    state?.voucherListPreset,
    userData?.id,
    key,
    hasApproveRejectPermission
  ]);

  const handleStatusChange = (newStatus) => {
    setStatus(newStatus);
    uncheckCheckbox();
  };

  useLoadingToast(invoicePostLoading, 'Posting in progress...');

  const statusPills = [
    { label: 'Pending', value: ActionTypeNames.Pending, variant: 'warning' },
    { label: 'Approved', value: ActionTypeNames.Approved, variant: 'success' },
    { label: 'Rejected', value: ActionTypeNames.Rejected, variant: 'danger' }
  ];

  const tabContent = (
    <>
      {/* Status pills + bulk actions — un-posted tab only */}
      {!isPosted && (
        <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
          <div className="d-flex gap-2">
            {statusPills.map(({ label, value, variant }) => (
              <Button
                key={value}
                size="sm"
                variant={status === value ? variant : `outline-${variant}`}
                className="rounded-pill px-3"
                onClick={() => handleStatusChange(value)}>
                {label}
              </Button>
            ))}
          </div>
          <div className="d-flex gap-2">
            <BulkActionBar
              isChecker={isChecker}
              status={status}
              isPosted={isPosted}
              postData={postData}
              isUserAllowedToDelete={isUserAllowedToDelete()}
              hasBulkDeletePermission={hasBulkDeletePermission}
              hasBulkPostingPermission={hasBulkPostingPermission}
              hasApproveRejectPermission={hasApproveRejectPermission}
              invoicePostLoading={invoicePostLoading}
              onDelete={handleBulkDeleteTransaction}
              onPost={handleBulkPosting}
              onApprove={handleBulkApprove}
              onReject={handleBulkReject}
            />
          </div>
        </div>
      )}

      <DataTable
        columns={isPosted ? postedColumns : unPostedColumns}
        data={data?.data?.data ?? []}
        page={page}
        size={size}
        setPage={setPage}
        setSize={setSize}
        isLoading={isLoading}
        totalPages={data?.data?.totalPages}
        totalRecords={data?.data?.totalRecords}
        actionIcons={actionIcons}
        isHeaderSticky={true}
        onFilteredDataChange={handleFilteredDataChange}
      />
    </>
  );

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={postingKeyConfig[pathname]?.activeMenu}
        motherMenu={postingKeyConfig[pathname]?.parentMenu}
        isBackCallback={
          !isEmptyObject(state?.batchFilters) ? handleBackNavigation : null
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <CommonCardHeader
              title={postingKeyConfig[pathname]?.activeMenu}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              handleExport={handleExport}
              enableExport={isDownloadable && !searchLayout}
              excelIsLoading={excelLoading}
              // handleAdd={handleAddBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={true}
              // disabledAdd={!hasAddPermission}
            />

            <Accordion
              activeKey={searchLayout && hasViewPermission ? '0' : null}
              className="mt-3">
              <AccordionItem eventKey="0">
                <AccordionHeader
                  onClick={() => setSearchLayout((prev) => !prev)}>
                  <span className="fs-5 fw-bold">
                    {postingKeyConfig[pathname]?.activeMenu} Filters
                  </span>
                </AccordionHeader>
                <AccordionBody>
                  <InvoiceListFilters
                    currentTab={key}
                    getSearchValues={getSearchValues}
                    voucherTypesData={voucherIdsData?.data ?? []}
                    isChecker={isChecker}
                  />
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="col-lg-12">
          <div
            className="card p-3"
            style={
              isChecker
                ? {
                    boxShadow:
                      'inset 0 0 18px 4px color-mix(in srgb, var(--danger) 40%, transparent)',
                    transition: 'box-shadow 0.3s ease'
                  }
                : { transition: 'box-shadow 0.3s ease' }
            }>
            {hasViewPermission ? (
              <>
                {/* Without approve/reject there is no mode to choose, so the
                    switch is hidden rather than left half-usable. */}
                {hasApproveRejectPermission && (
                  <div className="d-flex justify-content-center mt-3">
                    <ButtonGroup>
                      <Button
                        variant={!isChecker ? 'primary' : 'outline-secondary'}
                        onClick={() => {
                          setIsChecker(false);
                          setStatus(ActionTypeNames.Pending);
                          uncheckCheckbox();
                        }}>
                        Maker Mode
                      </Button>
                      <Button
                        variant={isChecker ? 'warning' : 'outline-secondary'}
                        onClick={async () => {
                          if (isChecker) return;
                          const confirmed = await checkForConfirmation({
                            title: 'Switch to Checker Mode?',
                            msg: 'You are about to enter Checker Mode. In this mode you can approve or reject vouchers submitted by makers.',
                            confirmButtonText: 'Yes, switch'
                          });
                          if (!confirmed) return;
                          setIsChecker(true);
                          setStatus(ActionTypeNames.Pending);
                          uncheckCheckbox();
                        }}>
                        Checker Mode
                      </Button>
                    </ButtonGroup>
                  </div>
                )}

                <Tabs
                  // defaultActiveKey={key}
                  activeKey={key}
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(k) => {
                    if (!isEmptyObject(state?.batchFilters)) return;

                    setKey(k);
                    setIsPosted(k !== unPostedTab);
                    setStatus(ActionTypeNames.Pending);
                    setVoucherInfo({});
                    setVoucherDetails([]);
                    setPostData([]);
                    setIsAllChecked(false);
                    setPage(1);
                    setSize(20);
                  }}>
                  <Tab
                    eventKey={unPostedTab}
                    title="Unposted List"
                    disabled={!isEmptyObject(state?.batchFilters)}>
                    {tabContent}
                  </Tab>
                  <Tab
                    eventKey={postedTab}
                    title="Posted List"
                    disabled={!isEmptyObject(state?.batchFilters)}>
                    {tabContent}
                  </Tab>
                </Tabs>
              </>
            ) : (
              <UnauthorizedError />
            )}
          </div>
        </div>
      </div>

      {/* --- un-posted details modal --- */}
      <CommonModal
        onClose={handleClose}
        size={'xl'}
        show={show}
        className={'modal-width-2xl'}
        bodyClassName="p-0"
        showCloseButton
        title={`${stringListRemover(postingKeyConfig[pathname]?.activeMenu)} Details`}>
        <ViewPostedUnPostedInvoiceDetails
          showBaseCurrency
          cModuleWiseTransactionDetails={enrichedCModuleWiseTransactionDetails}
          voucherInfo={voucherInfo}
          voucherDetails={enrichedVoucherDetails}
          refetch={refetch}
          tabKey={key}
          createById={createdById}
          userData={userData}
          attachmentFiles={attachmentFiles}
          showPostBtn={
            hasBulkPostingPermission &&
            key === unPostedTab &&
            !isChecker &&
            voucherInfo?.status === ActionTypeNames.Approved
          }
          // Only drives the popup's Approve / Reject buttons.
          isChecker={
            hasApproveRejectPermission && isChecker && key === unPostedTab
          }
          onApprove={() => {
            handleClose();
            approveMutate({ transactionNos: [voucherInfo.documentNumber] });
          }}
          onReject={() => {
            setActionModal({
              type: 'reject',
              item: voucherInfo,
              fromViewModal: true
            });
          }}
          closebtn={handleClose}
          showActivityLog
        />
      </CommonModal>

      {/* --- posted details modal --- */}
      <CommonModal
        onClose={handlePostalEditModalClose}
        show={postalEditModal}
        size={'xl'}
        className={'modal-width-2xl'}
        bodyClassName="p-0"
        showCloseButton
        title="Posted Voucher Details">
        <ViewPostedUnPostedInvoiceDetails
          showBaseCurrency
          voucherInfo={voucherInfo}
          cModuleWiseTransactionDetails={enrichedCModuleWiseTransactionDetails}
          voucherDetails={enrichedVoucherDetails}
          refetch={refetch}
          tabKey={key}
          createById={createdById}
          userData={userData}
          attachmentFiles={attachmentFiles}
          disabledNarration={false}
          setPostedEditModal={setPostedEditModal}
          showActivityLog
        />
      </CommonModal>

      {/* Approve / Reject Action Modal */}
      {actionModal && (
        <ConfirmActionModal
          show
          onClose={() => setActionModal(null)}
          cancelCallBack={() => setActionModal(null)}
          confirmCallBack={(reason) => {
            const isReject =
              actionModal.type === 'reject' ||
              actionModal.type === 'bulkReject';
            const transactionNos = actionModal.item
              ? [actionModal.item.documentNumber]
              : postData.map((p) => p.transNo);
            if (isReject) {
              rejectMutate({ transactionNos, reviewComment: reason });
            } else {
              approveMutate({ transactionNos });
            }
            if (actionModal.fromViewModal) handleClose();
            setActionModal(null);
          }}
          title={getActionModalTitle(actionModal.type, postData.length)}
          description={getActionModalDescription(
            actionModal.type,
            actionModal.item,
            postData.length
          )}
          bulletPoints={[]}
          requiresReason={
            actionModal.type === 'reject' || actionModal.type === 'bulkReject'
          }
          confirmLabel={
            actionModal.type === 'reject' || actionModal.type === 'bulkReject'
              ? 'Reject & Send Back'
              : 'Approve'
          }
          confirmVariant={
            actionModal.type === 'reject' || actionModal.type === 'bulkReject'
              ? 'danger'
              : 'success'
          }
        />
      )}

      {/* Tax Status Confirmation Modal */}
      <ConfirmActionModal
        show={showTaxConfirmModal}
        onClose={handleCancelTaxStatusChange}
        voucher={selectedVoucher}
        cancelCallBack={handleCancelTaxStatusChange}
        confirmCallBack={handleConfirmTaxStatusChange}
      />

      {/* Reverse Entry Modal */}
      <ReverseEntryModal
        show={!!reverseEntryVoucher}
        voucher={reverseEntryVoucher}
        isLoading={reverseEntryLoading}
        onClose={handleCloseReverseEntryModal}
        onConfirm={handleConfirmReverseEntry}
      />

      {/* Rejection Reason Modal */}
      <CommonModal
        show={!!rejectCommentVoucher}
        onClose={() => setRejectCommentVoucher(null)}
        showCloseButton
        closeOnEscape
        title={`Rejection Reason - ${rejectCommentVoucher?.documentNumber ?? ''}`}>
        {rejectCommentsLoading ? (
          <Loading />
        ) : rejectComments?.length > 0 ? (
          // Newest first: the API returns them in review order, and the most
          // recent rejection is the one the maker has to act on.
          <div className="d-flex flex-column gap-2">
            {rejectComments.map((comment, index) => (
              <div
                key={`${comment?.reviewDate}-${comment?.reviewTime}-${index}`}
                className="border rounded p-3">
                <p className="mb-2 fs-5">{comment?.reviewComment || '-'}</p>
                <div className="d-flex flex-wrap justify-content-between gap-2 text-muted fs-6">
                  <span>{comment?.reviewedBy || '-'}</span>
                  <span>
                    {dateFormatter(comment?.reviewDate)}
                    {comment?.reviewTime ? ` ${comment.reviewTime}` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted text-center mb-0 py-3">
            No rejection comment found for this voucher.
          </p>
        )}
      </CommonModal>
    </Fragment>
  );
}
