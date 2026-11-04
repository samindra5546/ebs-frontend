// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonModal from '@accounting/components/common/CommonModal';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import {
  DEFAULT_TIME_OF_DAY,
  NOTIFICATION_CHANNEL_EMAIL,
  NOTIFICATION_FREQUENCY_MONTHLY,
  NOTIFICATION_STATUS,
  NOTIFICATION_TARGET_TYPE,
  formatDateTime,
  formatSchedule
} from '../notificationConstants';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const reminderSchema = yup
  .object({
    isEnabled: yup.boolean(),
    dayOfMonth: yup
      .number()
      .transform((value, original) => (original === '' ? undefined : value))
      .typeError('Day of month must be a number')
      .required('Day of month is required')
      .integer('Day of month must be a whole number')
      .min(1, 'Day of month must be between 1 and 31')
      .max(31, 'Day of month must be between 1 and 31'),
    timeOfDay: yup
      .string()
      .nullable()
      .test('time-format', 'Time must be HH:mm (24-hour)', (value) =>
        value ? TIME_PATTERN.test(value) : true
      ),
    users: yup.array(),
    groups: yup.array(),
    roles: yup.array(),
    allUsers: yup.boolean()
  })
  .test('has-target', null, function (values) {
    if (!values?.isEnabled) return true;
    const hasTarget =
      values?.allUsers ||
      values?.users?.length > 0 ||
      values?.groups?.length > 0 ||
      values?.roles?.length > 0;
    if (hasTarget) return true;
    return this.createError({
      path: 'users',
      message: 'Select at least one recipient when notification is on.'
    });
  });

const toOption = (id, name, isActive = true) => ({
  id,
  name: isActive === false ? `${name ?? ''} (inactive)` : (name ?? ''),
  isActive
});

const targetId = (target, idKey) => target?.id ?? target?.[idKey];

const targetsOfType = (targets, type, idKey) =>
  (targets ?? [])
    .filter(
      (target) => Number(target?.targetType) === type && targetId(target, idKey)
    )
    .map((target) =>
      toOption(targetId(target, idKey), target?.name, target?.isActive)
    );

const withSavedOptions = (dropdown, saved) => {
  const list = (dropdown ?? []).map((item) => ({
    id: item?.id,
    name: item?.code ? `${item?.name} (${item?.code})` : item?.name
  }));
  const known = new Set(list.map((item) => String(item.id)));
  saved.forEach((item) => {
    if (!known.has(String(item.id))) list.push(item);
  });
  return list;
};

const buildFormValues = (notification) => {
  const targets = notification?.notifyTo ?? notification?.targets ?? [];
  return {
    isEnabled: !!notification?.isEnabled,
    dayOfMonth: notification?.dayOfMonth ?? 1,
    timeOfDay: notification?.timeOfDay?.slice(0, 5) || DEFAULT_TIME_OF_DAY,
    allUsers: targets.some(
      (target) =>
        Number(target?.targetType) === NOTIFICATION_TARGET_TYPE.ALL_USERS
    ),
    users: targetsOfType(targets, NOTIFICATION_TARGET_TYPE.USER, 'userId'),
    groups: targetsOfType(
      targets,
      NOTIFICATION_TARGET_TYPE.GROUP,
      'notificationGroupId'
    ),
    roles: targetsOfType(targets, NOTIFICATION_TARGET_TYPE.ROLE, 'roleId')
  };
};

const buildPayload = (templateId, values) => ({
  referenceId: templateId,
  isEnabled: !!values?.isEnabled,
  channels: NOTIFICATION_CHANNEL_EMAIL,
  frequency: NOTIFICATION_FREQUENCY_MONTHLY,
  dayOfMonth: Number(values?.dayOfMonth),
  timeOfDay: values?.timeOfDay || null,
  targets: [
    ...(values?.users ?? []).map((user) => ({
      targetType: NOTIFICATION_TARGET_TYPE.USER,
      userId: user?.id
    })),
    ...(values?.allUsers
      ? [{ targetType: NOTIFICATION_TARGET_TYPE.ALL_USERS }]
      : []),
    ...(values?.groups ?? []).map((group) => ({
      targetType: NOTIFICATION_TARGET_TYPE.GROUP,
      notificationGroupId: group?.id
    })),
    ...(values?.roles ?? []).map((role) => ({
      targetType: NOTIFICATION_TARGET_TYPE.ROLE,
      roleId: role?.id
    }))
  ]
});

const FieldError = ({ error }) =>
  error?.message ? (
    <Form.Text className="text-danger d-block">{error.message}</Form.Text>
  ) : null;

const ReminderForm = ({
  template,
  notification,
  onClose,
  onSaved,
  canEdit
}) => {
  const { data: usersResponse, isLoading: usersLoading } = useGET(
    API.GetDropdownForUsers
  );
  const { data: groupsResponse, isLoading: groupsLoading } = useGET(
    API.NotificationGroupDropdown
  );
  const { data: rolesResponse, isLoading: rolesLoading } = useGET(
    API.NotificationGroupRoleDropdown
  );

  const formValues = useMemo(
    () => buildFormValues(notification),
    [notification]
  );

  const userOptions = useMemo(
    () => withSavedOptions(usersResponse?.data, formValues.users),
    [usersResponse?.data, formValues.users]
  );
  const groupOptions = useMemo(
    () => withSavedOptions(groupsResponse?.data, formValues.groups),
    [groupsResponse?.data, formValues.groups]
  );
  const roleOptions = useMemo(
    () => withSavedOptions(rolesResponse?.data, formValues.roles),
    [rolesResponse?.data, formValues.roles]
  );

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(reminderSchema),
    values: formValues
  });

  const { mutate: saveNotification, isLoading: isSaving } = usePut(
    API.SaveTemplateNotification,
    (message) => {
      notifySuccess(message);
      onSaved?.();
      onClose();
    }
  );

  const onSubmit = (values) =>
    saveNotification(buildPayload(template?.id, values));

  const lastStatus = NOTIFICATION_STATUS[notification?.lastNotificationStatus];

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row className="g-3">
        <Col xs={12}>
          <Controller
            control={control}
            name="isEnabled"
            render={({ field: { value, onChange } }) => (
              <Form.Check
                type="switch"
                id="reminder-enabled"
                label="Send a monthly e-mail reminder for this template"
                checked={!!value}
                disabled={!canEdit}
                onChange={(e) => onChange(e.target.checked)}
              />
            )}
          />
        </Col>

        <Col md={6}>
          <label className="form-label common-field-label" htmlFor="dayOfMonth">
            Day of month <span className="text-danger">*</span>
          </label>
          <Controller
            control={control}
            name="dayOfMonth"
            render={({ field: { value, onChange } }) => (
              <Form.Control
                id="dayOfMonth"
                type="number"
                min={1}
                max={31}
                value={value ?? ''}
                disabled={!canEdit}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />
          <Form.Text className="text-muted d-block">
            29–31 fall on the last day of shorter months.
          </Form.Text>
          <FieldError error={errors?.dayOfMonth} />
        </Col>

        <Col md={6}>
          <label className="form-label common-field-label" htmlFor="timeOfDay">
            Time
          </label>
          <Controller
            control={control}
            name="timeOfDay"
            render={({ field: { value, onChange } }) => (
              <Form.Control
                id="timeOfDay"
                type="time"
                value={value ?? ''}
                disabled={!canEdit}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />
          <FieldError error={errors?.timeOfDay} />
        </Col>

        <Col xs={12}>
          <h6 className="mb-0">Notify to</h6>
        </Col>

        <Col xs={12}>
          <Controller
            control={control}
            name="allUsers"
            render={({ field: { value, onChange } }) => (
              <Form.Check
                type="checkbox"
                id="reminder-all-users"
                label="All users of this branch"
                checked={!!value}
                disabled={!canEdit}
                onChange={(e) => onChange(e.target.checked)}
              />
            )}
          />
        </Col>

        <Col md={12}>
          <label className="form-label common-field-label" htmlFor="users">
            Users
          </label>
          <AccReactSelectInputController
            control={control}
            name="users"
            isMulti
            isClearable
            readOnly={!canEdit}
            isLoading={usersLoading}
            options={userOptions}
            optionMaxWidth="100%"
            hideErrorMessage
          />
          <FieldError error={errors?.users} />
        </Col>

        <Col md={6}>
          <label className="form-label common-field-label" htmlFor="groups">
            Notification groups
          </label>
          <AccReactSelectInputController
            control={control}
            name="groups"
            isMulti
            isClearable
            readOnly={!canEdit}
            isLoading={groupsLoading}
            options={groupOptions}
            optionMaxWidth="100%"
            hideErrorMessage
          />
        </Col>

        <Col md={6}>
          <label className="form-label common-field-label" htmlFor="roles">
            Roles
          </label>
          <AccReactSelectInputController
            control={control}
            name="roles"
            isMulti
            isClearable
            readOnly={!canEdit}
            isLoading={rolesLoading}
            options={roleOptions}
            optionMaxWidth="100%"
            hideErrorMessage
          />
        </Col>

        <Col xs={12}>
          <div className="d-flex flex-wrap gap-4 border rounded p-2 small">
            <span>
              <span className="text-muted">Schedule: </span>
              {formatSchedule(
                notification?.dayOfMonth,
                notification?.timeOfDay
              ) || '-'}
            </span>
            <span>
              <span className="text-muted">Next run: </span>
              {formatDateTime(notification?.nextRunAt)}
            </span>
            <span>
              <span className="text-muted">Last run: </span>
              {formatDateTime(notification?.lastRunAt)}
            </span>
            {lastStatus && (
              <Badge bg={lastStatus.tone}>{lastStatus.label}</Badge>
            )}
          </div>
        </Col>

        <Col xs={12} className="d-flex justify-content-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSaving}>
            Cancel
          </Button>
          {canEdit && (
            <Button type="submit" variant="primary" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          )}
        </Col>
      </Row>
    </form>
  );
};

const TemplateReminderModal = ({
  show,
  template,
  onClose,
  onSaved,
  canEdit
}) => {
  const { data, isLoading, isError, error } = useGET(
    `${API.GetTemplateNotification}/${template?.id}`,
    null,
    show && !!template?.id,
    true
  );

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="lg"
      showCloseButton
      closeOnEscape
      title={`Reminder - ${template?.templateName ?? ''}`}>
      {isError ? (
        <p className="text-danger text-center py-4 mb-0">
          {error?.message || 'Could not load the reminder settings.'}
        </p>
      ) : isLoading || !data?.data ? (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" size="sm" />
        </div>
      ) : (
        <ReminderForm
          key={template?.id}
          template={template}
          notification={data.data}
          onClose={onClose}
          onSaved={onSaved}
          canEdit={canEdit}
        />
      )}
    </CommonModal>
  );
};

export default TemplateReminderModal;
