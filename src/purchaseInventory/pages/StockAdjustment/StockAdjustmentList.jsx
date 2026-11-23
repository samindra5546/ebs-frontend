// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { MdCheckCircle, MdDelete, MdEdit, MdRemoveRedEye } from 'react-icons/md';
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
import {
  STOCK_ADJUSTMENT_LIST_HEADINGS,
  STOCK_ADJUSTMENT_STATUS_OPTIONS,
  getStockAdjustmentSearchFields
} from './stockAdjustmentSetup.constants';

const StockAdjustmentList = () => {
  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.stockAdjustment;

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

  const { data, isLoading, refetch } = useGET(
    `${API.LIST_STOCK_ADJUSTMENT}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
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
    notifySuccess(message || 'Stock Adjustment deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to delete Stock Adjustment'
    );
  };

  const { mutate: deleteStockAdjustment } = useDelete(
    API.DEL_STOCK_ADJUSTMENT,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${row?.referenceNo}", you won't be able to revert this!`,
      isWarning: true
    });

    if (confirmed) deleteStockAdjustment(row.id);
  };

  const { run: postStockAdjustment, isLoading: postInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.POST_STOCK_ADJUSTMENT,
      actionLabel: 'Post',
      pastTenseLabel: 'posted',
      documentLabel: 'Stock Adjustment',
      onSuccess: refetch
    });

  const handlePost = (row) =>
    postStockAdjustment({ id: row?.id, documentNo: row?.referenceNo });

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
      // A posted Stock Adjustment is no longer editable.
      isShow: (row) => hasUpdatePermission && isDraftDocument(row?.statusName)
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      // A posted Stock Adjustment is no longer deletable.
      isShow: (row) => hasDeletePermission && isDraftDocument(row?.statusName)
    },
    {
      icon: <MdCheckCircle color="white" size={16} />,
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

  const searchFields = getStockAdjustmentSearchFields({
    statusOptions: STOCK_ADJUSTMENT_STATUS_OPTIONS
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
                  headings={STOCK_ADJUSTMENT_LIST_HEADINGS}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  // Required for actionIcons[].isShow to actually be
                  // consulted — CommonTable only reads isShow when this is
                  // true, otherwise every action always renders regardless
                  // of isShow's return value.
                  checkPermission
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

export default StockAdjustmentList;
