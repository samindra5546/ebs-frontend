// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Badge, Spinner, Tab, Tabs } from 'react-bootstrap';
import { BsEye } from 'react-icons/bs';
import {
  MdCancel,
  MdCheckCircle,
  MdDelete,
  MdForwardToInbox,
  MdModeEditOutline
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import EmailStatusIcon, {
  EMAIL_STATUS
} from '@purchaseInventory/components/EmailStatusIcon';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { format } from '@/shared/utils/dateFns';
import { actionTestKey } from '@/utilities/testIds';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';
import { API as REQUISITION_API } from '@requisition/api/endpoints';
import useRequisitionGET from '@requisition/hooks/useGet';

// --- local ---
import {
  PURCHASE_ORDER_STATUS,
  PURCHASE_ORDER_STATUS_LABEL,
  PURCHASE_ORDER_STATUS_VARIANT,
  isPurchaseOrderDraft,
  isPurchaseOrderEditable,
  isPurchaseOrderSubmitted
} from './purchaseOrderStatus';

const LIST_TAB = {
  ALL: 'all',
  APPROVAL: 'approval'
};

const STATUS_BY_TAB = {
  [LIST_TAB.ALL]: null,
  [LIST_TAB.APPROVAL]: PURCHASE_ORDER_STATUS.APPROVED
};

const PURCHASE_REQUISITION_PARAMS = { requisitionType: 1 };

const withoutStatus = (values) =>
  Object.fromEntries(
    Object.entries(values ?? {}).filter(([key]) => key !== 'Status')
  );

const TRUNCATED_CELL_STYLE = { maxWidth: '12rem' };

const buildListUrl = (pageNumber, pageSize, tab) => {
  const status = STATUS_BY_TAB[tab];
  return `${API.PURCHASE_ORDER_LIST}?PageNumber=${pageNumber}&PageSize=${pageSize}${
    status ? `&Status=${status}` : ''
  }`;
};

const PurchaseOrderManagementList = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.purchaseOrder;

  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(LIST_TAB.ALL);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleSearchFieldsValue = (payload) => {
    const dateRangeError = validateDateRange(
      payload?.FromDate,
      payload?.ToDate
    );
    if (dateRangeError) {
      notifyError(dateRangeError);
      return;
    }

    setSearchValues({
      ...payload,
      ...(payload?.FromDate ? { FromDate: formatDate(payload.FromDate) } : {}),
      ...(payload?.ToDate ? { ToDate: formatDate(payload.ToDate) } : {})
    });
  };

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const isSearching = useIsSearching(searchValues);

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );
  const supplierOptions = supplierRes?.data ?? [];

  const { data: statusRes } = useGET(
    API.DROPDOWN_LPO_STATUS,
    null,
    hasViewPermission
  );
  const statusOptions = statusRes?.data ?? [];

  const { data: requisitionRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_APPROVED_REQUISITION_DROPDOWN__URL,
    queryParams: PURCHASE_REQUISITION_PARAMS
  });
  const requisitionOptions = (requisitionRes?.data ?? []).map((option) => {
    const code = option?.code || option?.requisitionCode || option?.name;
    return { id: code, name: code };
  });

  const approvalSearchValues = withoutStatus(searchValues);

  const { data, isLoading, refetch } = useGET(
    buildListUrl(isSearching ? 1 : page, size, activeTab),
    activeTab === LIST_TAB.APPROVAL ? approvalSearchValues : searchValues,
    hasViewPermission
  );

  const { data: allCountRes, refetch: refetchAllCount } = useGET(
    buildListUrl(1, 1, LIST_TAB.ALL),
    searchValues,
    hasViewPermission
  );

  const { data: approvalCountRes, refetch: refetchApprovalCount } = useGET(
    buildListUrl(1, 1, LIST_TAB.APPROVAL),
    approvalSearchValues,
    hasViewPermission
  );

  // `undefined` until the count request answers (e.g. coming back to this page,
  // where nothing is cached): the badge shows a placeholder instead of a false 0.
  const tabCount = {
    [LIST_TAB.ALL]: allCountRes?.data?.totalRecords,
    [LIST_TAB.APPROVAL]: approvalCountRes?.data?.totalRecords
  };

  const refetchAll = () => {
    refetch();
    refetchAllCount();
    refetchApprovalCount();
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    setPage(1);
  };

  const dateRender = (value) =>
    value ? format(new Date(value), 'dd MMM, yyyy') : '-';

  const netAmountRender = (value, item) =>
    `${item?.displayCurrencyCode ?? item?.currencyCode ?? ''} ${amountFormatter(
      value
    )}`.trim();

  const textRender = (value) =>
    value ? (
      <span
        className="d-inline-block text-truncate align-middle"
        style={TRUNCATED_CELL_STYLE}
        title={value}>
        {value}
      </span>
    ) : (
      '-'
    );

  const statusRender = (value, item) => (
    <Badge
      className="badge-md"
      bg={PURCHASE_ORDER_STATUS_VARIANT[value] ?? 'secondary'}>
      {item?.statusName ?? PURCHASE_ORDER_STATUS_LABEL[value] ?? value}
    </Badge>
  );

  const headings = [
    { label: 'PO No', key: 'poNo' },
    { label: 'PO Date', key: 'dateOrdered', render: dateRender },
    { label: 'Vendor', key: 'supplierName', render: textRender },
    { label: 'PR No', key: 'requisitionNo', render: textRender },
    { label: 'RFQ No', key: 'rfqNo', render: textRender },
    { label: 'CS No', key: 'csNo', render: textRender },
    {
      label: 'Net Amount',
      key: 'netPayable',
      className: 'text-end',
      render: netAmountRender
    },
    {
      label: 'Status',
      key: 'status',
      className: 'text-center',
      render: statusRender
    },
    {
      label: 'Mail',
      key: 'emailStatus',
      className: 'text-center',
      render: (value, item) => (
        <EmailStatusIcon
          emailStatus={value}
          emailStatusName={item?.emailStatusName}
          lastEmailError={item?.lastEmailError}
        />
      )
    }
  ];

  const [deletingId, setDeletingId] = useState(null);

  const onDeleteSuccess = (message) => {
    notifySuccess(message);
    setDeletingId(null);
    refetchAll();
  };

  const onDeleteError = (error) => {
    setDeletingId(null);
    errorMessageHandler(error);
  };

  const { mutate: deletePurchaseOrder } = useDelete(
    API.PURCHASE_ORDER_DEL,
    onDeleteSuccess,
    onDeleteError
  );

  const { mutate: changePurchaseOrderStatus, isLoading: statusChanging } =
    useMutation(
      ({ id, status, remarks }) =>
        purchaseInventoryAxiosInstance.post(
          `${API.PURCHASE_ORDER_CHANGE_STATUS}/${id}`,
          { status, ...(remarks ? { remarks } : {}) }
        ),
      {
        onSuccess: (response) => {
          notifySuccess(
            response?.data?.message || 'Status updated successfully'
          );
          refetchAll();
        },
        onError: (error) => errorMessageHandler(error)
      }
    );

  // ReSend: e-mails the PO to the vendor again. Disabled with a spinner while
  // the request runs, then the list reloads so the Mail column updates.
  const [resendingId, setResendingId] = useState(null);

  const { mutate: resendPurchaseOrderEmail } = useMutation(
    (id) =>
      purchaseInventoryAxiosInstance.post(
        `${API.PURCHASE_ORDER_SEND_EMAIL}/${id}`
      ),
    {
      onSuccess: (response) => {
        notifySuccess(response?.data?.message || 'E-mail sent');
        refetchAll();
      },
      onError: (error) =>
        notifyError(
          error?.response?.data?.message || 'Failed to send the e-mail'
        ),
      onSettled: () => setResendingId(null)
    }
  );

  const handleResend = (item) => {
    if (!item?.id || resendingId) return;
    setResendingId(item.id);
    resendPurchaseOrderEmail(item.id);
  };

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };
  const handleDetails = (item) => {
    navigate('details', { state: { data: item } });
  };
  const handleEdit = (item) => {
    navigate('update', { state: { data: item, mode: 'update' } });
  };

  const handleDelete = async (item) => {
    if (!item?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${item?.poNo}", you won't be able to revert this!`,
      isWarning: true
    });
    if (confirmed) {
      setDeletingId(item.id);
      deletePurchaseOrder(item.id);
    }
  };

  const handleApprove = async (item) => {
    if (!item?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Are you sure you want to approve "${item?.poNo}"?`
    });
    if (confirmed) {
      changePurchaseOrderStatus({
        id: item.id,
        status: PURCHASE_ORDER_STATUS.APPROVED
      });
    }
  };

  const handleReject = async (item) => {
    if (!item?.id) return;

    const { isConfirmed, value } = await Swal.fire({
      title: 'Reject Purchase Order',
      text: `Please enter the reason for rejecting "${item?.poNo}".`,
      icon: 'warning',
      input: 'textarea',
      inputPlaceholder: 'Enter remarks',
      inputAttributes: { maxlength: '500', 'aria-label': 'Remarks' },
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Reject',
      reverseButtons: true,
      inputValidator: (remarks) =>
        remarks?.trim() ? undefined : 'Remarks are required to reject.'
    });

    if (isConfirmed) {
      changePurchaseOrderStatus({
        id: item.id,
        status: PURCHASE_ORDER_STATUS.REJECTED,
        remarks: value.trim()
      });
    }
  };

  const detailsAction = {
    icon: <BsEye color="white" size={16} />,
    handler: handleDetails,
    bgColor: 'btn-success',
    tooltip: 'Details',
    componentCode: AccountingComponentCode.View,
    isShow: () => true
  };

  const rowActions = [
    detailsAction,
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: (item) => isPurchaseOrderEditable(item?.status)
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      disableHandler: (item) => deletingId === item?.id,
      isShow: (item) => isPurchaseOrderDraft(item?.status)
    },
    {
      icon: <MdCheckCircle color="white" size={16} />,
      handler: handleApprove,
      bgColor: 'btn-success',
      tooltip: 'Approve',
      componentCode: AccountingComponentCode.Update,
      disableHandler: () => statusChanging,
      isShow: (item) => isPurchaseOrderSubmitted(item?.status)
    },
    {
      icon: <MdCancel color="white" size={16} />,
      handler: handleReject,
      bgColor: 'btn-danger',
      tooltip: 'Reject',
      componentCode: AccountingComponentCode.Update,
      disableHandler: () => statusChanging,
      isShow: (item) => isPurchaseOrderSubmitted(item?.status)
    },
    {
      icon: (item) =>
        resendingId === item?.id ? (
          <Spinner animation="border" size="sm" variant="light" />
        ) : (
          <MdForwardToInbox color="white" size={16} />
        ),
      handler: handleResend,
      bgColor: 'btn-info',
      tooltip: 'ReSend',
      componentCode: AccountingComponentCode.Update,
      disableHandler: () => Boolean(resendingId),
      // Sent to Vendor, and the mail has not gone out successfully.
      isShow: (item) =>
        Number(item?.status) === PURCHASE_ORDER_STATUS.SENT_TO_VENDOR &&
        Number(item?.emailStatus) !== EMAIL_STATUS.SENT
    }
  ];

  const permissionByCode = {
    [AccountingComponentCode.View]: hasViewPermission,
    [AccountingComponentCode.Update]: hasUpdatePermission,
    [AccountingComponentCode.Delete]: hasDeletePermission
  };

  const actionRender = (_value, item) => (
    <div className="d-flex justify-content-center">
      {rowActions
        .filter(
          (action) =>
            permissionByCode[action.componentCode] !== false &&
            action.isShow(item)
        )
        .map((action, index) => (
          <CommonTooltip key={action.tooltip} text={action.tooltip}>
            <button
              type="button"
              aria-label={action.tooltip}
              data-testid={`table-action-${actionTestKey(action, index)}`}
              className={`btn shadow btn-xs sharp me-1 ${action.bgColor}`}
              disabled={action.disableHandler?.(item)}
              onClick={() => action.handler(item)}>
              {typeof action.icon === 'function'
                ? action.icon(item)
                : action.icon}
            </button>
          </CommonTooltip>
        ))}
    </div>
  );

  const tableHeadings = [
    ...headings,
    {
      label: 'Action',
      key: 'action',
      className: 'text-center',
      render: actionRender
    }
  ];

  const searchFields = [
    {
      label: 'Status',
      name: 'Status',
      type: 'dropdown',
      options: statusOptions,
      dataLabel: 'name',
      dataValue: 'id',
      isSearchable: true,
      isClearable: true
    },
    {
      label: 'Supplier',
      name: 'SupplierId',
      type: 'dropdown',
      options: supplierOptions,
      dataLabel: 'name',
      dataValue: 'id',
      isSearchable: true,
      isClearable: true
    },
    {
      label: 'Requisition No',
      name: 'RequisitionNo',
      type: 'dropdown',
      options: requisitionOptions,
      dataLabel: 'name',
      dataValue: 'id',
      isSearchable: true,
      isClearable: true
    },
    {
      label: 'From Date',
      name: 'FromDate',
      type: 'date'
    },
    {
      label: 'To Date',
      name: 'ToDate',
      type: 'date'
    }
  ];

  const renderTabTitle = (title, count) => (
    <span className="d-inline-flex align-items-center gap-2">
      {title}
      <Badge pill bg="secondary">
        {count ?? '…'}
      </Badge>
    </span>
  );

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetchAll}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetchAll}
              />
            )}

            <div className="card-body">
              <Tabs
                activeKey={activeTab}
                onSelect={handleTabChange}
                className="mb-3">
                <Tab
                  eventKey={LIST_TAB.ALL}
                  title={renderTabTitle('All Orders', tabCount[LIST_TAB.ALL])}
                />
                <Tab
                  eventKey={LIST_TAB.APPROVAL}
                  title={renderTabTitle(
                    'Approval',
                    tabCount[LIST_TAB.APPROVAL]
                  )}
                />
              </Tabs>

              {hasViewPermission ? (
                <div className="dep-rules-table">
                  <CommonTable
                    headings={tableHeadings}
                    data={data?.data}
                    isLoading={isLoading}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetchAll}
                    enableSearch={false}
                  />
                </div>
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

export default PurchaseOrderManagementList;
