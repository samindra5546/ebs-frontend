import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  MdDelete,
  MdModeEditOutline,
  MdCheckCircle,
  MdOutlineCheckCircle,
  MdOutlinePendingActions
} from 'react-icons/md';
import { BsEye } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import useGET from '../../../accounting/hooks/use-get.hook';
import useDelete from '../../../accounting/hooks/use-delete';
import useIsSearching from '../../../accounting/hooks/useIsSearching';
import accountingAxiosInstance from '../../../accounting/utils/accountingAxiosInstance';
import errorMessageHandler from '../../../accounting/hooks/errorMessageHandler';
import amountFormatter, {
  checkForConfirmation
} from '../../../accounting/utils/other-text';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { notifySuccess } from '../../../accounting/utils/customToast';

import { API } from '../../api/purchaseInventoryEndPoints';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import {
  PURCHASE_ORDER_STATUS,
  getNextPurchaseOrderStatus,
  getPurchaseOrderStatusActionTooltip
} from './purchaseOrderStatus';

const PurchaseOrderManagementList = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.purchaseOrder;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  
  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (date.toString() === 'Invalid Date') return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T00:00:00.000Z`;
  };

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.FromDate ? { FromDate: toIsoOrNull(payload.FromDate) } : {}),
      ...(payload?.ToDate ? { ToDate: toIsoOrNull(payload.ToDate) } : {})
    });
  };

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const isSearching = useIsSearching(searchValues);

  const { data: supplierRes } = useGET(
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

  const statusRender = (value, item) => (
    <span className="badge bg-secondary">{item?.statusName ?? value}</span>
  );

  const headings = [
    { label: 'Reference', key: 'poNo' },
    { label: 'PO Date', key: 'dateOrdered', render: dateRender },
    {
      label: 'Total',
      key: 'totalValue',
      className: 'text-end',
      render: totalValueRender
    },
    {
      label: 'Status',
      key: 'status',
      className: 'text-center',
      render: statusRender
    }
  ];

  const onDeleteSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: deletePurchaseOrder } = useDelete(
    API.PURCHASE_ORDER_DEL,
    onDeleteSuccess
  );

  const { mutate: changePurchaseOrderStatus } = useMutation(
    ({ id, status }) =>
      accountingAxiosInstance.post(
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
    if (confirmed) deletePurchaseOrder(item.id);
  };

  const handleChangeStatus = async (item) => {
    if (!item?.id) return;
    const nextStatus = getNextPurchaseOrderStatus(item.status);
    if (!nextStatus) return;

    const confirmed = await checkForConfirmation({
      msg: `${getPurchaseOrderStatusActionTooltip(item.status)} for "${item?.poNo}"?`
    });
    if (confirmed) changePurchaseOrderStatus({ id: item.id, status: nextStatus });
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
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
              // Other action buttons get their color from a bootstrap class
              // that paints the whole button box including its padding;
              // this chip only fills the content box by default, so pull it
              // out by the button's own padding (.sharp.btn-xs) to match.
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
        item?.status === PURCHASE_ORDER_STATUS.CONFIRMED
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
      isSearchable: true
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
