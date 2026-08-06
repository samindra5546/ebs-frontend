import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdDelete,
  MdEdit,
  MdRemoveRedEye,
  MdOutlineOutbox
} from 'react-icons/md';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import { checkForConfirmation } from '@accounting/utils/other-text';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';
import useDocumentWorkflowAction, {
  isDraftDocument
} from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import {
  getStockIssueListHeadings,
  getStockIssueSearchFields
} from './stockIssueSetup.constants';

const StockIssueList = () => {
  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.stockIssue;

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

  const { data: departmentRes } = useGET(
    ACCOUNTING_API.GetDropdownForDepartmentSetup,
    null,
    hasViewPermission
  );

  const { data: requisitionRes } = useGET(
    API.MR_DROPDOWN_STOCK_ISSUE,
    null,
    hasViewPermission
  );

  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_STOCK_ISSUE,
    null,
    hasViewPermission
  );

  const warehouseOptions = warehouseRes?.data ?? [];
  const departmentOptions = departmentRes?.data ?? [];
  const requisitionOptions = requisitionRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const { data, isLoading, refetch } = useGET(
    `${API.LIST_STOCK_ISSUE}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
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
    notifySuccess(message || 'Stock Issue deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to delete Stock Issue'
    );
  };

  const { mutate: deleteStockIssue } = useDelete(
    API.DEL_STOCK_ISSUE,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${row?.miNo}", you won't be able to revert this!`,
      isWarning: true
    });

    if (confirmed) deleteStockIssue(row.id);
  };

  const { run: issueStockIssue, isLoading: issueInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.ISSUE_STOCK_ISSUE,
      actionLabel: 'Issue',
      pastTenseLabel: 'issued',
      documentLabel: 'Stock Issue',
      onSuccess: refetch
    });

  const handleIssue = (row) =>
    issueStockIssue({ id: row?.id, documentNo: row?.miNo });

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
      icon: <MdOutlineOutbox color="white" size={16} />,
      handler: handleIssue,
      bgColor: 'btn-info',
      tooltip: 'Issue',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission,
      // Only a draft can be issued, and never twice concurrently.
      disableHandler: (row) =>
        issueInProgress || !isDraftDocument(row?.statusName)
    }
  ];

  const searchFields = getStockIssueSearchFields({
    warehouseOptions,
    departmentOptions,
    requisitionOptions,
    statusOptions
  });

  const headings = getStockIssueListHeadings({ statusOptions });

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
                  headings={headings}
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

export default StockIssueList;
