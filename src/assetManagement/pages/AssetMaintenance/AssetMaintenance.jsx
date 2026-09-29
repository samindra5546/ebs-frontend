// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { BsEye } from 'react-icons/bs';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useDelete from '@assetManagement/hooks/use-delete';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  MAINTENANCE_DROPDOWN_TYPE,
  getHeadings,
  getSearchFields,
  nameWithCode,
  toIsoOrNull
} from './AssetMaintenance.config';
import useMaintenanceEnumOptions from './useMaintenanceEnumOptions';

const AssetMaintenance = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetMaintenance;

  const navigate = useNavigate();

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

  const maintenanceTypeOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE,
    hasViewPermission
  );
  const workOrderStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WORK_ORDER_STATUS,
    hasViewPermission
  );
  const warrantyStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WARRANTY_STATUS,
    hasViewPermission
  );
  const statusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.STATUS,
    hasViewPermission
  );

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.MaintenanceDateFrom
        ? { MaintenanceDateFrom: toIsoOrNull(payload.MaintenanceDateFrom) }
        : {}),
      ...(payload?.MaintenanceDateTo
        ? { MaintenanceDateTo: toIsoOrNull(payload.MaintenanceDateTo) }
        : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_MAINTENANCE_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Asset maintenance deleted successfully');
    refetch();
  };

  const { mutate: deleteMaintenance } = useDelete(
    API.ASSET_MAINTENANCE_DELETE,
    onDeleteSuccess
  );

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  // GetAll already returns the full record (same shape as Get/{id}), so the
  // row travels in router state and no per-record fetch is made.
  const handleEdit = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      title: 'Are you sure?',
      msg: `Deleting the maintenance record of "${nameWithCode(row?.assetName, row?.assetCode)}", you won't be able to revert this!`,
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmed) deleteMaintenance(row.id);
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Delete
    }
  ];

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
                fields={getSearchFields(statusOptions)}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={getHeadings({
                    maintenanceTypeOptions,
                    workOrderStatusOptions,
                    warrantyStatusOptions,
                    statusOptions
                  })}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  isActionSticky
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

export default AssetMaintenance;
