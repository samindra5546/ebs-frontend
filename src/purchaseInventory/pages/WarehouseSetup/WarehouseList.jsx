// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { MdEdit, MdDelete, MdRemoveRedEye } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  WAREHOUSE_LIST_HEADINGS,
  getWarehouseSearchFields
} from './warehouseSetup.constants';

const WarehouseList = () => {
  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.warehouseManagement;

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

  const { data: branchRes } = useAccountingGET(
    ACCOUNTING_API.DropdownForBranch,
    null,
    hasViewPermission
  );
  const { data: warehouseTypeRes } = useGET(
    API.TYPE_DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );
  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  const branchOptions = branchRes?.data ?? [];
  const warehouseTypeOptions = warehouseTypeRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.LIST_WAREHOUSE +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleEdit = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const handleView = (row) => {
    navigate('update', { state: { data: row, mode: 'view' } });
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Warehouse deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(error?.response?.data?.message || 'Failed to delete warehouse');
  };

  const { mutate: deleteWarehouse } = useDelete(
    API.DEL_WAREHOUSE,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (item) => {
    const confirmed = await checkForConfirmation({
      msg: "You want to delete this warehouse, you won't be able to revert this!",
      isWarning: true
    });
    if (confirmed) deleteWarehouse(item?.id);
  };

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    },
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission
    }
  ];

  const searchFields = getWarehouseSearchFields({
    branchOptions,
    warehouseTypeOptions,
    statusOptions
  });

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
                <CommonTable
                  headings={WAREHOUSE_LIST_HEADINGS}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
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

export default WarehouseList;
