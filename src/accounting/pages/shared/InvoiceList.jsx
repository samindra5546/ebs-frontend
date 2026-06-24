import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Form, Tab, Tabs } from 'react-bootstrap';
import { MdDelete, MdLocalPostOffice, MdModeEditOutline } from 'react-icons/md';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import Modal from 'react-bootstrap/Modal';
import { BsEye, BsShieldCheck, BsShieldSlash } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { useUserContext } from '../../../context/UserProvider';
import {
  notifyError,
  notifySuccess
} from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import {
  formatDateWithMonth,
  getCurrentDate
} from '../../utilities/acc_dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonModal from '../../components/common/CommonModal';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import errorMessageHandler from '../../hooks/errorMessageHandler';

import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';

import useAccessPermission from '../../hooks/useAccessPermission';
import {
  bank_payment_create__path,
  bank_payment_list__path,
  customer_invoice_list__path,
  customer_journal_create__path,
  gl_journal_create__path,
  journal_invoice_list__path,
  supplier_invoice_list__path,
  supplier_journal_create__path,
  general_entry_path,
  general_list_path
} from '../../utilities/pathName';
import {
  accountNameNumberMapOnView,
  postingKeyTypes
} from '../../utils/constants';
import amountFormatter, { checkForConfirmation } from '../../utils/other-text';
import axiosErrorHandler from './../../../requisition/helpers/axiosErrorHandler';

import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import InvoiceListFilters from '../../components/reports/TransactionFilter/InvoiceListFilters';
import DataTable from '../../components/common/DataTable/DataTable';
import {
  buildQueryString,
  getFormattedFileName,
  isEmptyObject
} from '../../utils/commonFunc';
import { exportStyledXL } from '../../utils/exportXL';
import AccPageTitle from '../../components/common/AccPageTitle';
import useLoadingToast from '../../utils/useLoadingToast';
import { getActiveBranch } from '../../../utilities/localStorage';

import 'react-toastify/dist/ReactToastify.css';
import TaxStatusToggler from './TaxStatusToggler';

const unPostedTab = 'unPostedTab';
const postedTab = 'postedTab';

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
  [supplier_invoice_list__path]: {
    type: postingKeyTypes?.Vendor,
    createPath: supplier_journal_create__path,
    excelFileName: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`,
    parentMenu: TITLE_TEXT,
    activeMenu: `${SUPPLIER_TITLE_TEXT} ${INVOICE_LIST}`
  },
  [customer_invoice_list__path]: {
    type: postingKeyTypes?.Customer,
    createPath: customer_journal_create__path,
    excelFileName: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`,
    parentMenu: CUSTOMER_TITLE,
    activeMenu: `${CUSTOMER_TITLE_TEXT} ${INVOICE_LIST}`
  },
  [bank_payment_list__path]: {
    type: postingKeyTypes?.Bank,
    createPath: bank_payment_create__path,
    excelFileName: `${MOTHER_MENU} ${INVOICE_LIST}`,
    parentMenu: MOTHER_MENU,
    activeMenu: `${MOTHER_MENU} ${INVOICE_LIST}`
  },
  [journal_invoice_list__path]: {
    type: postingKeyTypes?.GL,
    createPath: gl_journal_create__path,
    excelFileName: `${JOURNAL} ${INVOICE_LIST}`,
    parentMenu: CONFIG_TITLE_TXT,
    activeMenu: `${JOURNAL} ${INVOICE_LIST}`
  },
  [general_list_path]: {
    type: null,
    createPath: general_entry_path,
    excelFileName: `${VOUCHER_LIST}`,
    parentMenu: VOUCHER_TITLE_TXT,
    activeMenu: VOUCHER_LIST
  }
};

export default function InvoiceList() {
  const {
    TransactionsBulkDelete,
    TransactionsBulkPost,
    ExportAllTransactions,
    ExportPostedTransactions,
    TaxPermission,
    Update,
    Delete
  } = AccountingComponentCode;

  const {
    ToggleIgnore,
    DOCUMENT_TYPES_DD,
    ModuleWiseTransactionReport,
    GetModuleWiseTransactionById,
    PostTransaction,
    BulkDelete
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

  const [createdById, setCreatedById] = useState('');
  const [attachmentFiles, setAttachmentFiles] = useState([]);
  const [isPosted, setIsPosted] = useState(false);

  const [show, setShow] = useState(false);
  const [postalEditModal, setPostedEditModal] = useState(false);

  const baseURL = `${ModuleWiseTransactionReport}?branchIds=${activeBranch?.branchId}&currencyCode=${activeBranch?.currencyCode}`;
  const [searchURL, setSearchURL] = useState('');

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [updateURL, setUpdateURL] = useState(ToggleIgnore);
  const [showTaxConfirmModal, setShowTaxConfirmModal] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState({});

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

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { hasPermission: hasBulkDeletePermission } = useAccessPermission(
    TransactionsBulkDelete
  );

  const { hasPermission: hasBulkPostingPermission } =
    useAccessPermission(TransactionsBulkPost);

  const { hasPermission: hasAllExportPermission } = useAccessPermission(
    ExportAllTransactions
  );

  const { hasPermission: hasPostedExportPermission } = useAccessPermission(
    ExportPostedTransactions
  );

  const { hasPermission: shouldShowTaxColumn } =
    useAccessPermission(TaxPermission);

  const [isAllChecked, setIsAllChecked] = useState(false);

  const handleCheckboxChange = (e) => {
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
  };

  const uncheckCheckbox = () => {
    setIsAllChecked(false);
    setPostData([]);
  };

  const postedColumns = [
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
    { header: 'Voucher Number', accessorKey: 'documentNumber' },
    {
      header: 'Voucher Date',
      accessorKey: 'transDate',
      cell: ({ getValue }) => formatDateWithMonth(getValue()),
      filterFn: 'dateFilter'
    },
    { header: 'Reference No', accessorKey: 'referenceCode' },
    {
      header: 'Particular',
      accessorKey: 'accName',
      filterFn: 'customFilter',
      size: 300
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
    { header: 'Data Source', accessorKey: 'dataSourceName' }
  ];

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

  const handleTaxStatusToggle = (voucher) => {
    if (!voucher?.id || isUpdating) return;
    setSelectedVoucher(voucher);
    setUpdateURL(`${ToggleIgnore}/${voucher?.id}`);
    setShowTaxConfirmModal(true);
  };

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

  const taxColumn = [
    {
      header: 'Tax Status',
      accessorKey: 'isIgnore',
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      cell: ({ getValue, row }) => {
        const value = getValue();
        return (
          <Button
            onClick={() => handleTaxStatusToggle(row?.original)}
            variant={value ? 'danger' : 'success'}>
            {value ? (
              <>
                <BsShieldSlash /> Excluded
              </>
            ) : (
              <>
                <BsShieldCheck /> Included
              </>
            )}
          </Button>
        );
      },
      minSize: 180,
      meta: {
        align: 'center',
        hideInToggler: true
      }
    }
  ];

  const unPostedColumns = [
    ...postedColumns,
    ...(shouldShowTaxColumn ? taxColumn : []),
    {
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
      cell: ({ row }) => {
        return (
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
                  setPostData((postData) => [
                    ...postData,
                    { transNo: row?.original?.documentNumber?.trim() }
                  ]);
                }
              } else {
                setPostData((postData) => {
                  const newPostData = [...postData];
                  return newPostData?.filter(
                    (post) =>
                      post?.transNo !== row?.original?.documentNumber?.trim()
                  );
                });
              }
            }}
          />
        );
      },
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false,
      size: 80,
      meta: {
        align: 'center',
        hideInToggler: true
      }
    }
  ];

  const handleClose = () => setShow(false);
  const handlePostalEditModalClose = () => setPostedEditModal(false);

  const { data: voucherIdsData } = useGET(DOCUMENT_TYPES_DD, {
    typeId: currentPostingKeyCategoryId
  });

  const voucherIdList = voucherIdsData?.data?.map((item) => item?.id);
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
        data: dataFromAPI.data.data.map(({ accName, accountNo, ...rest }) => ({
          ...rest,
          accName: `${accName} (${accountNo})`
        }))
      }
    };
  }, [dataFromAPI]);

  useEffect(() => {
    if (!voucherIdList?.length) return;

    // if (!isInitialized.current) {
    //   // const initialReqURL = `${baseURL}`;
    //   // setSearchURL(`${initialReqURL}?${allVoucherIDs}`);
    //   isInitialized.current = true;
    //   return;
    // }

    let url = '';
    const addParams = `&pageNumber=${page}&pageSize=${size}&isPosted=${isPosted}&ignoreYearClose=true`;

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
        }

        url += `&${allVoucherIDs}${addParams}`;
      } else {
        const filterParam = state?.filterState;

        // priority to Current page filter
        if (filterParam) {
          // url = `${baseURL}?${filterParam}`;
          setSearchURL(`${baseURL}&${filterParam}`);
          return;
        }

        url = navigationQueryString
          ? `${baseURL}&${navigationQueryString}&`
          : `${baseURL}&`;
        url += `${allVoucherIDs}${addParams}`;
      }
    }

    if (url) {
      // url += addParams;
      setSearchURL(url);
    }
  }, [key, voucherIdList, page, size, isPosted]);

  const handleExport = () => {
    const dataArr = data?.data?.data || [];

    const topHeaders = [
      [
        {
          title: key === postedTab ? postedTitle : unPostedTitle,
          colspan: 7,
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
      { key: 'accName', label: 'Particular', width: 35 },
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

  function handleAddBtn() {
    navigate(postingKeyConfig[pathname]?.createPath);
  }

  // get and show view info
  async function fetchShowInfo(apiEndpoint) {
    try {
      const response = await accountingAxiosInstance.get(apiEndpoint);

      setAttachmentFiles(response?.data?.data?.voucherAttachments);

      setCModuleWiseTransactionDetails(
        response?.data?.data?.moduleWiseTransactionDetails || []
      );

      setVoucherDetails(
        response?.data?.data?.moduleWiseTransactionDetails?.map((item) => ({
          ...item,
          indicator: `${
            item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accName]
          } (${item[accountNameNumberMapOnView?.get(item?.postingKeyType)?.accNo]})`,

          accNo: item?.chartOfAccountNo,
          accName: item?.chartofAccountName,

          drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
          crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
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
        postedVoucherId: response?.data?.data?.id
      });

      setCreatedById(response?.data?.data?.createdBy);
    } catch (error) {
      axiosErrorHandler(error);
    }
  }

  function editHandler(item) {
    const path = postingKeyConfig[pathname]?.createPath;
    if (key === unPostedTab) {
      navigate(`${path}/${item?.id}`, {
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

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation({
        text: 'You want to permanently delete this voucher? This action cannot be undone'
      }).then((result) => {
        if (result.isConfirmed) {
          handleBulkDelete([id]);
        }
      });
    }
  };

  const handleView = (id) => {
    setShow(true);
    fetchShowInfo(`${GetModuleWiseTransactionById}/${id}`);
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: ({ id }) => handleView(id),
      bgColor: 'btn-success',
      tooltip: 'View',
      isShow: () => true
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: (item) => editHandler(item),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: ({ original: item }) => {
        if (userData?.id === item?.createdBy) {
          return true;
        }
        return false;
      },
      componentCode: Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: (item) => handleDelete(item),
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: ({ original: item }) => {
        if (key === unPostedTab && userData?.id === item?.createdBy) {
          return true;
        }
        return false;
      },
      componentCode: Delete
    }
  ];

  const { mutate: invoicePostMutate, isLoading: invoicePostLoading } = usePost(
    PostTransaction,
    onSuccess,
    errorMessageHandler
  );

  // bulk delete
  const { mutate: handleBulkDelete, isLoading: bulkDeleteLoading } = usePost(
    BulkDelete,
    onSuccess,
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
    const params = new URLSearchParams(searchValues);
    const userId = params.get('userId');
    return userData?.id === Number(userId);
  }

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
    setSearchValues(queryString);
    setSearchURL(`${baseURL}&${queryString}`);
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

  useEffect(() => {
    if (!isEmptyObject(state?.batchFilters)) {
      setKey(state?.batchFilters?.isPosted ? postedTab : unPostedTab);
      setIsPosted(state?.batchFilters?.isPosted);
    } else setKey(unPostedTab);
  }, [state?.batchFilters]);

  useLoadingToast(invoicePostLoading, 'Posting in progress...');

  const myTable = (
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
    />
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
          <div className="card">
            <CommonCardHeader
              title={postingKeyConfig[pathname]?.activeMenu}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              handleExport={handleExport}
              enableExport={isDownloadable && !searchLayout}
              excelIsLoading={excelLoading}
              handleAdd={handleAddBtn}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            <div
              className="px-4 pt-3"
              style={{
                display: searchLayout && hasViewPermission ? 'block' : 'none'
              }}>
              <InvoiceListFilters
                currentTab={key}
                getSearchValues={getSearchValues}
                voucherTypesData={voucherIdsData?.data ?? []}
              />
            </div>

            <div className="p-3">
              {hasViewPermission ? (
                <>
                  <div
                    className="d-flex justify-content-end"
                    style={{
                      gap: '5rem',
                      marginBottom: '-12px',
                      minHeight: '2.5rem'
                    }}>
                    {key === unPostedTab && hasBulkDeletePermission && (
                      <Button
                        disabled={!isUserAllowedToDelete()}
                        size="lg"
                        variant="danger"
                        className="d-flex align-items-center justify-content-center gap-1"
                        onClick={handleBulkDeleteTransaction}>
                        <strong>Delete</strong>
                        <MdDelete color="white" />
                        <strong style={{ fontSize: '0.825rem' }}>
                          {postData?.length > 0 ? `[${postData?.length}]` : ''}
                        </strong>
                      </Button>
                    )}

                    {key === unPostedTab && hasBulkPostingPermission && (
                      <Button
                        disabled={invoicePostLoading}
                        size="lg"
                        variant="primary"
                        className={
                          'd-flex align-items-center justify-content-center gap-1'
                        }
                        onClick={handleBulkPosting}>
                        <strong>Post</strong>
                        <MdLocalPostOffice color="white" />
                        <strong style={{ fontSize: '0.825rem' }}>
                          {postData?.length > 0 ? `[${postData?.length}]` : ''}
                        </strong>
                      </Button>
                    )}
                  </div>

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
                      setVoucherInfo({});
                      setVoucherDetails([]);
                      setPostData([]);
                      setPage(1);
                      setSize(20);
                    }}>
                    <Tab
                      eventKey={unPostedTab}
                      title="Unposted List"
                      disabled={!isEmptyObject(state?.batchFilters)}>
                      {myTable}
                    </Tab>
                    <Tab
                      eventKey={postedTab}
                      title="Posted List"
                      disabled={!isEmptyObject(state?.batchFilters)}>
                      {myTable}
                    </Tab>
                  </Tabs>
                </>
              ) : (
                <UnauthorizedError />
              )}
            </div>

            {/* --- un-posted details modal --- */}
            <CommonModal
              onClose={handleClose}
              size={'xl'}
              show={show}
              className={'modal-width-2xl'}>
              <Modal.Header closeButton>
                <Modal.Title>
                  {stringListRemover(postingKeyConfig[pathname]?.activeMenu)}{' '}
                  Details
                </Modal.Title>
              </Modal.Header>

              <Modal.Body className="p-0">
                <ViewPostedUnPostedInvoiceDetails
                  cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
                  voucherInfo={voucherInfo}
                  voucherDetails={voucherDetails}
                  refetch={refetch}
                  tabKey={key}
                  createById={createdById}
                  userData={userData}
                  attachmentFiles={attachmentFiles}
                  showPostBtn={key === unPostedTab}
                  closebtn={handleClose}
                  showActivityLog
                />
              </Modal.Body>
            </CommonModal>

            {/* --- posted details modal --- */}
            <CommonModal
              onClose={handlePostalEditModalClose}
              show={postalEditModal}
              size={'xl'}
              className={'modal-width-2xl'}>
              <Modal.Header closeButton>
                <Modal.Title>Posted Voucher Details</Modal.Title>
              </Modal.Header>

              <Modal.Body className="p-0">
                <ViewPostedUnPostedInvoiceDetails
                  voucherInfo={voucherInfo}
                  cModuleWiseTransactionDetails={cModuleWiseTransactionDetails}
                  voucherDetails={voucherDetails}
                  refetch={refetch}
                  tabKey={key}
                  createById={createdById}
                  userData={userData}
                  attachmentFiles={attachmentFiles}
                  disabledNarration={false}
                  setPostedEditModal={setPostedEditModal}
                  showActivityLog
                />
              </Modal.Body>
            </CommonModal>

            {/* Tax Status Confirmation Modal */}
            <TaxStatusToggler
              show={showTaxConfirmModal}
              onClose={handleCancelTaxStatusChange}
              voucher={selectedVoucher}
              cancelCallBack={handleCancelTaxStatusChange}
              confirmCallBack={handleConfirmTaxStatusChange}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}

