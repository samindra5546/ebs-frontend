// --- third-party packages ---
import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Spinner, Tab, Tabs } from 'react-bootstrap';
import {
  MdDelete,
  MdEdit,
  MdForwardToInbox,
  MdRemoveRedEye
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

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
import formatDate from '@accounting/utils/formatDate';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  RFQ_LIST_HEADINGS,
  RFQ_PURPOSE,
  RFQ_PURPOSE_TABS,
  getRfqSearchFields
} from './rfqSetup.constants';

const RfqList = () => {
  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.rfq;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [purpose, setPurpose] = useState(RFQ_PURPOSE.TRADE);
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

  const { data: currencyRes } = useAccountingGET(
    ACCOUNTING_API.DropdownForCurrency,
    null,
    hasViewPermission
  );
  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission
  );
  const { data: statusRes } = useGET(
    API.DROPDOWN_RFQ_STATUS,
    null,
    hasViewPermission
  );
  const { data, isLoading, refetch } = useGET(
    `${API.LIST_RFQ}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}&Purpose=${purpose}`,
    searchValues,
    hasViewPermission
  );

  // The tab the user is on becomes the new RFQ's purpose.
  const handleAddBtn = () => {
    navigate('create', { state: { mode: 'create', purpose } });
  };

  // A sent or rejected RFQ can no longer be edited or deleted. Decided by the
  // status NAME the row carries, not a status number.
  const isLockedRfq = (row) =>
    ['sent', 'rejected'].includes(
      String(row?.statusName ?? '')
        .trim()
        .toLowerCase()
    );

  const handleView = (row) => {
    navigate('details', { state: { data: row } });
  };

  const handleEdit = (row) => {
    navigate('update', {
      state: { mode: 'update', data: row, purpose }
    });
  };

  const { mutate: deleteRfq } = useDelete(
    API.DEL_RFQ,
    (message) => {
      notifySuccess(message || 'RFQ deleted successfully');
      refetch();
    },
    (error) =>
      notifyError(error?.response?.data?.message || 'Failed to delete RFQ')
  );

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${row?.rfqNo}", you won't be able to revert this!`,
      isWarning: true
    });

    if (confirmed) deleteRfq(row.id);
  };

  // ReSend: mails the vendors whose mail is not sent yet (no supplierId sent).
  // The button is disabled and shows a spinner while the request runs, then the
  // list reloads so the badge and counts update.
  const [resendingId, setResendingId] = useState(null);

  const { mutate: resendRfqEmail } = useMutation(
    (id) =>
      purchaseInventoryAxiosInstance.post(`${API.RESEND_EMAIL_RFQ}/${id}`),
    {
      onSuccess: (response) => {
        notifySuccess(response?.data?.message || 'E-mail sent');
        refetch();
      },
      onError: (error) =>
        notifyError(
          error?.response?.data?.message || 'Failed to send the e-mail'
        ),
      onSettled: () => setResendingId(null)
    }
  );

  const handleResend = (row) => {
    if (!row?.id || resendingId) return;
    setResendingId(row.id);
    resendRfqEmail(row.id);
  };

  // Backend status 2 = Sent.
  const RFQ_STATUS_SENT = 2;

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
      isShow: () => hasUpdatePermission,
      disableHandler: isLockedRfq
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission,
      disableHandler: isLockedRfq
    },
    {
      icon: (row) =>
        resendingId === row?.id ? (
          <Spinner animation="border" size="sm" variant="light" />
        ) : (
          <MdForwardToInbox color="white" size={16} />
        ),
      handler: handleResend,
      bgColor: 'btn-info',
      tooltip: 'ReSend',
      componentCode: AccountingComponentCode.Update,
      isShow: (row) =>
        hasUpdatePermission &&
        Number(row?.status) === RFQ_STATUS_SENT &&
        Number(row?.emailPendingCount) > 0,
      disableHandler: () => Boolean(resendingId)
    }
  ];

  const searchFields = getRfqSearchFields({
    currencyOptions: (currencyRes?.data ?? []).map((c) => ({
      ...c,
      code: c?.code ?? c?.currencyCode ?? c?.isoCode ?? ''
    })),
    supplierOptions: supplierRes?.data ?? [],
    statusOptions: statusRes?.data ?? []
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
              <Tabs
                activeKey={purpose}
                onSelect={(key) => {
                  setPurpose(Number(key));
                  setPage(1);
                }}
                className="mb-3">
                {RFQ_PURPOSE_TABS.map((tab) => (
                  <Tab key={tab.key} eventKey={tab.key} title={tab.title} />
                ))}
              </Tabs>

              {hasViewPermission ? (
                <CommonTable
                  headings={RFQ_LIST_HEADINGS}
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

export default RfqList;
