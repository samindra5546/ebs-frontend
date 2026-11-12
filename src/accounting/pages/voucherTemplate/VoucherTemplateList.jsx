// --- third-party packages ---
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Badge, Form } from 'react-bootstrap';
import {
  MdDelete,
  MdModeEditOutline,
  MdNotificationsActive,
  MdOutlineRemoveRedEye,
  MdSend
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import usePatch from '@accounting/hooks/use-patch.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { general_entry_path } from '@accounting/utilities/pathName';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { formatDateWithTime12H } from '@/utilities/dateFormatter';

// --- local ---
import TemplateLinesModal from './components/TemplateLinesModal';
import TemplateReminderModal from './components/TemplateReminderModal';
import {
  NOTIFICATION_STATUS,
  NOTIFICATION_STATUS_CODE,
  formatSchedule
} from './notificationConstants';

const { VOUCHER_TITLE_TXT, VOUCHER_TEMPLATE, VOUCHER_TEMPLATE_LIST } =
  BREADCRUMB_TEXT.voucher;

const VoucherTemplateList = () => {
  const { hasViewPermission } = useAccessPermission();
  // One code (2400) gates every reminder column, the switch and both reminder
  // actions, so an admin can remove the whole feature from a role at once.
  // Same allow-by-default fallback as CommonTable's PermissionWrapper while
  // the menu has no componentCodes, so columns and buttons stay in step.
  const { hasPermission: hasReminderPermission } = useAccessPermission(
    AccountingComponentCode.TemplateReminder
  );
  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [reminderTemplate, setReminderTemplate] = useState(null);
  const [linesTemplate, setLinesTemplate] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    `${API.GetAllAccountingTemplate}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission,
    true
  );

  const { data: voucherTypes } = useGET(API.DOCUMENT_TYPES_DD);
  const { data: currencies } = useGET(API.DropdownForCurrency);

  const onMutationSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: deleteTemplate } = useDelete(
    API.DeleteAccountingTemplate,
    onMutationSuccess
  );

  const { mutate: toggleNotification } = usePatch(
    API.ToggleTemplateNotification,
    (message) => {
      setTogglingId(null);
      onMutationSuccess(message);
    },
    false,
    {
      onError: (error, payload) => {
        setTogglingId(null);
        const isUnconfigured =
          payload?.isEnabled && error?.response?.status === 400;
        if (!isUnconfigured) {
          errorMessageHandler(error);
          return;
        }
        notifyWarning(
          error?.response?.data?.message ||
            'Configure Notify To and Timeline before enabling'
        );
        const template = data?.data?.data?.find(
          (item) => item?.id === payload?.referenceId
        );
        if (template) setReminderTemplate(template);
      }
    }
  );

  const { mutate: sendNow, isLoading: isSending } = useMutation(
    (id) =>
      accountingAxiosInstance.post(`${API.SendTemplateNotificationNow}/${id}`),
    {
      onSuccess: (response) => {
        const { message, data: result } = response?.data ?? {};
        if (result?.status === NOTIFICATION_STATUS_CODE.PARTIALLY_SENT)
          notifyWarning(message);
        else notifySuccess(message || 'Notification sent.');
        refetch();
      },
      onError: (error) => {
        errorMessageHandler(error);
        refetch();
      }
    }
  );

  const handleToggle = (item, isEnabled) => {
    setTogglingId(item?.id);
    toggleNotification({ referenceId: item?.id, isEnabled });
  };

  const handleSendNow = async (item) => {
    if (!item?.id || isSending) return;
    const confirmed = await checkForConfirmation({
      title: 'Send reminder now?',
      msg: `The reminder for "${item?.templateName}" will be sent to its recipients now (by email and/or in the app, as the reminder is set up). The next scheduled run is not changed.`,
      confirmButtonText: 'Yes, send'
    });
    if (confirmed) sendNow(item.id);
  };

  const handleEdit = (item) => {
    if (!item?.id) return;
    const params = new URLSearchParams({
      templateId: item.id,
      templateName: item?.templateName ?? '',
      voucherCategoryId: item?.voucherCategoryId ?? ''
    });
    navigate(`${general_entry_path}?${params.toString()}`);
  };

  const handleDelete = (item) => {
    if (!item?.id) return;
    deleteConfirmation({
      text: `Template "${item?.templateName}" and its reminder will be deleted permanently.`
    }).then((result) => {
      if (result.isConfirmed) deleteTemplate(item.id);
    });
  };

  const templateHeadings = [
    { label: 'Template Name', key: 'templateName' },
    {
      label: 'Created Date',
      key: 'createdDate',
      style: { whiteSpace: 'nowrap' },
      render: (value) => formatDateWithTime12H(value) || '-'
    },
    {
      label: 'Last Updated Date',
      key: 'modifiedDate',
      style: { whiteSpace: 'nowrap' },
      render: (value) => formatDateWithTime12H(value) || '-'
    },
    {
      label: 'Particular',
      key: 'genParticular',
      style: { whiteSpace: 'normal', minWidth: '12rem' }
    },
    {
      label: 'Voucher Type',
      key: 'voucherCategoryName',
      render: (value, item) => value || item?.voucherCategoryCode || '-'
    },
    {
      label: 'Currency',
      key: 'currencyCode',
      render: (value) => value || '-'
    },
    { label: 'Lines', key: 'lineCount', className: 'text-center' }
  ];

  const reminderHeadings = [
    {
      label: 'Reminder',
      key: 'notificationDayOfMonth',
      render: (value, item) => {
        const schedule = formatSchedule({
          frequency: item?.notificationFrequency,
          date: item?.notificationDate ?? item?.notificationOnceDate,
          month: item?.notificationMonth,
          dayOfMonth: value,
          timeOfDay: item?.notificationTimeOfDay
        });
        if (!schedule) return <span className="text-muted">Not set up</span>;
        const names = (item?.notifyTo ?? []).map(
          (target) => target?.name ?? '(deleted)'
        );
        const recipients =
          names.length > 1
            ? `${names[0]} +${names.length - 1} more`
            : (names[0] ?? '');
        return (
          <div title={names.join(', ')}>
            <div>{schedule}</div>
            {recipients && <div className="text-muted small">{recipients}</div>}
          </div>
        );
      }
    },
    {
      label: 'Next Run',
      key: 'nextRunAt',
      render: (value) => formatDateWithTime12H(value) || '-'
    },
    {
      label: 'Last Status',
      key: 'lastNotificationStatus',
      className: 'text-center',
      render: (value, item) => {
        const status = NOTIFICATION_STATUS[value];
        if (!status) return '-';
        return (
          <Badge
            bg={status.tone}
            title={item?.lastRunAt ? formatDateWithTime12H(item.lastRunAt) : ''}>
            {value === NOTIFICATION_STATUS_CODE.FAILED
              ? 'Last reminder failed'
              : status.label}
          </Badge>
        );
      }
    },
    {
      label: 'Notification',
      key: 'isNotificationEnabled',
      className: 'text-center',
      render: (value, item) => (
        <Form.Check
          type="switch"
          id={`template-reminder-${item?.id}`}
          className="d-inline-block"
          aria-label="Reminder on or off"
          checked={!!value}
          disabled={togglingId === item?.id}
          onChange={(e) => handleToggle(item, e.target.checked)}
        />
      )
    }
  ];

  const headings = hasReminderPermission
    ? [...templateHeadings, ...reminderHeadings]
    : templateHeadings;

  const actionIcons = [
    {
      icon: <MdOutlineRemoveRedEye color="white" size={16} />,
      handler: setLinesTemplate,
      bgColor: 'btn-success',
      tooltip: 'Voucher preview',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-info',
      tooltip: 'Edit template',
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
      icon: <MdNotificationsActive color="white" size={16} />,
      handler: setReminderTemplate,
      bgColor: 'btn-warning',
      tooltip: 'Reminder settings',
      componentCode: AccountingComponentCode.TemplateReminder,
      testId: 'reminder-settings'
    },
    {
      icon: <MdSend color="white" size={14} />,
      handler: handleSendNow,
      bgColor: 'btn-primary',
      tooltip: 'Send reminder now',
      componentCode: AccountingComponentCode.TemplateReminder,
      testId: 'reminder-send-now',
      disableHandler: (item) => isSending || !(item?.notifyTo?.length > 0)
    }
  ];

  const searchFields = [
    {
      label: 'Template Name',
      name: 'templateName',
      type: 'text',
      placeholder: 'Enter template name'
    },
    {
      label: 'Voucher Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      options: voucherTypes?.data,
      isSearchable: true
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={VOUCHER_TITLE_TXT}
        activeMenu={VOUCHER_TEMPLATE}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_TEMPLATE_LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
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
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky
                  hasScrollAnimation={false}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>

      {hasReminderPermission && (
        <TemplateReminderModal
          show={!!reminderTemplate}
          template={reminderTemplate}
          canEdit={hasReminderPermission}
          onClose={() => setReminderTemplate(null)}
          onSaved={refetch}
        />
      )}

      <TemplateLinesModal
        show={!!linesTemplate}
        template={linesTemplate}
        onClose={() => setLinesTemplate(null)}
      />
    </>
  );
};

export default VoucherTemplateList;
