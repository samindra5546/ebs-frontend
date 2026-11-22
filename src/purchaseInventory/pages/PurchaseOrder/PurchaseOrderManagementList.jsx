// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Badge } from 'react-bootstrap';
import { BsEye } from 'react-icons/bs';
import {
  MdDelete,
  MdModeEditOutline,
  MdCheckCircle,
  MdOutlineCheckCircle,
  MdOutlinePendingActions
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { format } from '@/shared/utils/dateFns';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter, { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  PURCHASE_ORDER_STATUS,
  PURCHASE_ORDER_STATUS_LABEL,
  getNextPurchaseOrderStatus
} from './purchaseOrderStatus';

const PurchaseOrderManagementList = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.purchaseOrder;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  
  const handleSearchFieldsValue = (payload) => {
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

  const { data, isLoading, refetch } = useGET(
    API.PURCHASE_ORDER_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const dateRender = (value) =>
    value ? format(new Date(value), 'dd MMM, yyyy') : '-';

  const totalValueRender = (value) => `BDT ${amountFormatter(value)}`;

  // Same badge convention as the voucher-list status column - a plain
  // react-bootstrap Badge colored per status, no custom hex/inline styles.
  const statusBadgeVariant = {
    [PURCHASE_ORDER_STATUS.DRAFT]: 'secondary',
    [PURCHASE_ORDER_STATUS.PENDING]: 'warning',
    [PURCHASE_ORDER_STATUS.CONFIRMED]: 'success'
  };

  const statusRender = (value, item) => (
    <Badge className="badge-md" bg={statusBadgeVariant[value] ?? 'secondary'}>
      {item?.statusName ?? PURCHASE_ORDER_STATUS_LABEL[value] ?? value}
    </Badge>
  );

  const headings = [
    { label: 'PO No', key: 'poNo' },
    { label: 'PO Date', key: 'dateOrdered', render: dateRender },
   
    { label: 'Vendor', key: 'supplierName' },
    {
      label: 'Total',
      key: 'totalValue',
      className: 'text-end',
      render: totalValueRender
    },
     {
      label: 'Expected Arrival Date',
      key: 'expectedArrivalDate',
      render: dateRender
    },
    {
      label: 'Status',
      key: 'status',
      className: 'text-center',
      render: statusRender
    }
  ];

  const [deletingId, setDeletingId] = useState(null);

  const onDeleteSuccess = (message) => {
    notifySuccess(message);
    setDeletingId(null);
    refetch();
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

  const { mutate: changePurchaseOrderStatus } = useMutation(
    ({ id, status }) =>
      purchaseInventoryAxiosInstance.post(
        `${API.PURCHASE_ORDER_CHANGE_STATUS}/${id}`,
        { status }
      ),
    {
      onSuccess: (response) => {
        notifySuccess(
          response?.data?.message || 'Status updated successfully'
        );
        refetch();
      },
      onError: (error) => errorMessageHandler(error)
    }
  );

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

  const handleChangeStatus = async (item) => {
    if (!item?.id) return;
    const nextStatus = getNextPurchaseOrderStatus(item.status);
    if (!nextStatus) return;

    const confirmed = await checkForConfirmation({
      msg: `Are you sure you want to make "${item?.poNo}" ${PURCHASE_ORDER_STATUS_LABEL[nextStatus]}?`
    });
    if (confirmed) changePurchaseOrderStatus({ id: item.id, status: nextStatus });
  };

  // Once a PO is Confirmed, Edit/Delete/Change-Status are no longer valid
  // actions - hidden (not just disabled) via CommonTable's isShow, which
  // swaps in a same-size blank disabled button so the Action column's width
  // never changes across rows.
  const isConfirmedStatus = (item) =>
    item?.statusName?.trim().toLowerCase() === 'confirmed';

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: (item) => !isConfirmedStatus(item)
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      disableHandler: (item) => deletingId === item?.id,
      isShow: (item) => !isConfirmedStatus(item)
    },
    {
      icon: (item) => {
        const isConfirmed = item?.status === PURCHASE_ORDER_STATUS.CONFIRMED;
        const isPending = item?.status === PURCHASE_ORDER_STATUS.PENDING;
        const chipColor = isConfirmed ? '#198754' : isPending ? '#ffc107' : '#0d6efd';
        const StatusIcon = isConfirmed
          ? MdCheckCircle
          : isPending
            ? MdOutlineCheckCircle
            : MdOutlinePendingActions;

        return (
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
            
              margin: '-0.1175rem',
              borderRadius: '0.3rem',
              backgroundColor: chipColor
            }}>
            <StatusIcon color="white" size={22} />
          </span>
        );
      },
      handler: handleChangeStatus,
      bgColor: '',
      tooltip: 'Change Status',
      componentCode: AccountingComponentCode.Update,
      disableHandler: (item) =>
        item?.status === PURCHASE_ORDER_STATUS.CONFIRMED,
      isShow: (item) => !isConfirmedStatus(item)
    }
  ];

  const searchFields = [
    {
      label: 'PO No',
      name: 'PoNo',
      type: 'text',
      placeholder: 'Enter PO No'
    },
    {
      label: 'Vendor',
      name: 'SupplierId',
      type: 'dropdown',
      options: supplierOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Vendor',
      isSearchable: true,
    isClearable: true,
    },
    {
      label: 'Requisition No',
      name: 'RequisitionNo',
      type: 'text',
      placeholder: 'Enter Requisition No'
    },
    {
      label: 'From Date',
      name: 'FromDate',
      type: 'datePicker'
    },
    {
      label: 'To Date',
      name: 'ToDate',
      type: 'datePicker'
    }
  ];

  const rows = data?.data?.data ?? [];
  const totalValueSum = rows.reduce(
    (sum, row) => sum + (parseFloat(row?.totalValue) || 0),
    0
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
                 <div className="dep-rules-table">
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  checkPermission
                  enableSearch={false}/>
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
