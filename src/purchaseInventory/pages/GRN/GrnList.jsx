// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import {
  MdDelete,
  MdEdit,
  MdRemoveRedEye,
  MdPublishedWithChanges
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import useDocumentWorkflowAction, {
  isDraftDocument
} from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import { GRN_LIST_HEADINGS, getGrnSearchFields } from './grnSetup.constants';

const GrnList = () => {
  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.grn;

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

  const handleSearchFieldsValue = (payload) => {
    const rangeError = validateDateRange(payload?.fromDate, payload?.toDate);

    if (rangeError) {
      notifyError(rangeError);
      return;
    }

    // Date pickers hand back Date objects; the API expects the serialised form.
    setSearchValues({
      ...payload,
      ...(payload?.fromDate ? { fromDate: formatDate(payload.fromDate) } : {}),
      ...(payload?.toDate ? { toDate: formatDate(payload.toDate) } : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data: warehouseRes } = useGET(
    API.DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  const { data: vendorRes } = useGET(
    API.VENDOR_DROPDOWN_GRN,
    null,
    hasViewPermission
  );

  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_GRN,
    null,
    hasViewPermission
  );

  const warehouseOptions = warehouseRes?.data ?? [];
  const vendorOptions = vendorRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const { data, isLoading, refetch } = useGET(
    `${API.LIST_GRN}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleView = (row) => {
    navigate('update', { state: { data: row, mode: 'view' } });
  };

  const handleEdit = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'GRN deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(error?.response?.data?.message || 'Failed to delete GRN');
  };

  const { mutate: deleteGrn } = useDelete(
    API.DEL_GRN,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${row?.mrrNo}", you won't be able to revert this!`,
      isWarning: true
    });

    if (confirmed) deleteGrn(row.id);
  };

  const { run: postGrn, isLoading: postInProgress } = useDocumentWorkflowAction({
    endpoint: API.POST_GRN,
    actionLabel: 'Post',
    pastTenseLabel: 'posted',
    documentLabel: 'GRN',
    onSuccess: refetch
  });

  const handlePost = (row) => postGrn({ id: row?.id, documentNo: row?.mrrNo });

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
    },
    {
      icon: <MdPublishedWithChanges color="white" size={16} />,
      handler: handlePost,
      bgColor: 'btn-info',
      tooltip: 'Post',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission,
      // Only a draft can be posted, and never twice concurrently.
      disableHandler: (row) =>
        postInProgress || !isDraftDocument(row?.statusName)
    }
  ];

  const searchFields = getGrnSearchFields({
    warehouseOptions,
    vendorOptions,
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
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={GRN_LIST_HEADINGS}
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

export default GrnList;
