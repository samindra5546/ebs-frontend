import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { BsEye } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import useGET from '../../../accounting/hooks/use-get.hook';
import useIsSearching from '../../../accounting/hooks/useIsSearching';
import amountFormatter from '../../../accounting/utils/other-text';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

import { API } from '../../api/purchaseInventoryEndPoints';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';

const PurchaseOrderManagementList = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.purchaseOrder;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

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

  const handleAddBtn = () => {};
  const handleDetails = () => {};
  const handleEdit = () => {};
  const handleDelete = () => {};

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
                getSearchFieldsValue={setSearchValues}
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
