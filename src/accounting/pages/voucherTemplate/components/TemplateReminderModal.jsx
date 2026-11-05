// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccDatePickerController from '@accounting/components/common/AccDatePickerController';
import CommonModal from '@accounting/components/common/CommonModal';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import {
  DEFAULT_TIME_OF_DAY,
  MONTH_OPTIONS,
  NOTIFICATION_CHANNEL_EMAIL,
  NOTIFICATION_FREQUENCY,
  NOTIFICATION_STATUS,
  NOTIFICATION_TARGET_TYPE,
  formatDateTime,
  formatSchedule,
  maxDayOfMonth,
  resolveFrequency
} from '../notificationConstants';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const REPEAT_MONTHLY = 'monthly';
const REPEAT_YEARLY = 'yearly';

const toFrequency = (values) => {
  if (!values?.repeat) return NOTIFICATION_FREQUENCY.ONCE;
  return values?.repeatEvery === REPEAT_YEARLY
    ? NOTIFICATION_FREQUENCY.YEARLY
    : NOTIFICATION_FREQUENCY.MONTHLY;
};

const combineDateAndTime = (date, time) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const [h, m] = String(time ?? '')
    .split(':')
    .map(Number);
  const combined = new Date(date);
  combined.setHours(Number.isNaN(h) ? 0 : h, Number.isNaN(m) ? 0 : m, 0, 0);
  return combined;
};

const toDateOnlyString = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const fromDateOnlyString = (value) => {
  const [y, m, d] = String(value ?? '')
    .slice(0, 10)
    .split('-')
    .map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const reminderSchema = yup
  .object({
    isEnabled: yup.boolean(),
    repeat: yup.boolean(),
    repeatEvery: yup.string().nullable(),
    onceDate: yup.date().nullable().typeError('Select a valid date'),
    month: yup.number().nullable(),
    dayOfMonth: yup
      .number()
      .nullable()
      .transform((value, original) => (original === '' ? null : value))
      .typeError('Day must be a number')
      .integer('Day must be a whole number')
      .min(1, 'Day must be between 1 and 31')
      .max(31, 'Day must be between 1 and 31'),
    timeOfDay: yup
      .string()
      .nullable()
      .required('Time is required')
      .matches(TIME_PATTERN, 'Time must be HH:mm (24-hour)'),
    branchChecked: yup.boolean(),
    branchId: yup.string().nullable(),
    roleChecked: yup.boolean(),
    roleId: yup.string().nullable(),
    usersChecked: yup.boolean(),
    users: yup.array(),
    groupsChecked: yup.boolean(),
    groups: yup.array()
  })
  .test('once-date', null, function (values) {
    if (toFrequency(values) !== NOTIFICATION_FREQUENCY.ONCE) return true;
    if (!values?.onceDate) {
      return this.createError({
        path: 'onceDate',
        message: 'Date is required'
      });
    }
    const runAt = combineDateAndTime(values.onceDate, values.timeOfDay);
    if (runAt && runAt <= new Date()) {
      return this.createError({
        path: 'onceDate',
        message: 'Date and time must be in the future'
      });
    }
    return true;
  })
  .test('yearly-month', null, function (values) {
    if (toFrequency(values) !== NOTIFICATION_FREQUENCY.YEARLY) return true;
    if (values?.month) return true;
    return this.createError({ path: 'month', message: 'Month is required' });
  })
  .test('repeat-day', null, function (values) {
    const frequency = toFrequency(values);
    if (frequency === NOTIFICATION_FREQUENCY.ONCE) return true;
    if (!values?.dayOfMonth) {
      return this.createError({
        path: 'dayOfMonth',
        message: 'Day is required'
      });
    }
    if (
      frequency === NOTIFICATION_FREQUENCY.YEARLY &&
      values?.month &&
      values.dayOfMonth > maxDayOfMonth(values.month)
    ) {
      return this.createError({
        path: 'dayOfMonth',
        message: `Day must be between 1 and ${maxDayOfMonth(values.month)} for this month`
      });
    }
    return true;
  })
  .test('branch-value', null, function (values) {
    if (!values?.branchChecked || values?.branchId) return true;
    return this.createError({ path: 'branchId', message: 'Select a branch' });
  })
  .test('role-value', null, function (values) {
    if (!values?.roleChecked || values?.roleId) return true;
    return this.createError({ path: 'roleId', message: 'Select a role' });
  })
  .test('users-value', null, function (values) {
    if (!values?.usersChecked || values?.users?.length > 0) return true;
    return this.createError({
      path: 'users',
      message: 'Select at least one user'
    });
  })
  .test('groups-value', null, function (values) {
    if (!values?.groupsChecked || values?.groups?.length > 0) return true;
    return this.createError({
      path: 'groups',
      message: 'Select at least one notification group'
    });
  })
  .test('has-target', null, function (values) {
    if (values?.branchChecked || values?.groupsChecked) return true;
    return this.createError({
      path: 'recipients',
      message: 'Select at least one recipient.'
    });
  });

const toOption = (id, name, isActive = true) => ({
  id,
  name: isActive === false ? `${name ?? ''} (inactive)` : (name ?? ''),
  isActive
});

const withSavedOptions = (dropdown, saved) => {
  const list = (dropdown ?? []).map((item) => ({
    id: item?.id,
    name: item?.code ? `${item?.name} (${item?.code})` : item?.name
  }));
  const known = new Set(list.map((item) => String(item.id)));
  saved.forEach((item) => {
    if (item?.id && !known.has(String(item.id))) list.push(item);
  });
  return list;
};

const targetsOfType = (targets, type) =>
  (targets ?? []).filter((target) => Number(target?.targetType) === type);

const targetId = (target, idKey) => target?.id ?? target?.[idKey];

const buildFormValues = (notification, activeBranch) => {
  const targets = notification?.notifyTo ?? notification?.targets ?? [];
  const branchTarget = targetsOfType(
    targets,
    NOTIFICATION_TARGET_TYPE.BRANCH
  )[0];
  const roleTarget = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.ROLE)[0];
  const userTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.USER);
  const groupTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.GROUP);

  const scopeTarget = roleTarget ?? branchTarget ?? userTargets[0];
  const branchId = scopeTarget?.branchId ?? activeBranch?.branchId ?? null;
  const roleId =
    (roleTarget ? targetId(roleTarget, 'roleId') : userTargets[0]?.roleId) ??
    null;

  const frequency = resolveFrequency(notification ?? {});

  return {
    isEnabled: !!notification?.isEnabled,
    repeat: frequency !== NOTIFICATION_FREQUENCY.ONCE,
    repeatEvery:
      frequency === NOTIFICATION_FREQUENCY.YEARLY
        ? REPEAT_YEARLY
        : REPEAT_MONTHLY,
    onceDate: fromDateOnlyString(notification?.onceDate),
    month: notification?.month ?? null,
    dayOfMonth: notification?.dayOfMonth ?? null,
    timeOfDay: notification?.timeOfDay?.slice(0, 5) || DEFAULT_TIME_OF_DAY,
    branchChecked: !!scopeTarget,
    branchId: scopeTarget ? branchId : (activeBranch?.branchId ?? null),
    roleChecked: !!roleId,
    roleId,
    usersChecked: userTargets.length > 0,
    users: userTargets.map((target) =>
      toOption(targetId(target, 'userId'), target?.name, target?.isActive)
    ),
    groupsChecked: groupTargets.length > 0,
    groups: groupTargets.map((target) =>
      toOption(
        targetId(target, 'notificationGroupId'),
        target?.name,
        target?.isActive
      )
    )
  };
};

const savedScopeOptions = (notification, type, idKey) =>
  targetsOfType(
    notification?.notifyTo ?? notification?.targets ?? [],
    type
  ).map((target) =>
    toOption(targetId(target, idKey), target?.name, target?.isActive)
  );

const buildTargets = (values) => {
  const groupTargets = values?.groupsChecked
    ? (values?.groups ?? []).map((group) => ({
        targetType: NOTIFICATION_TARGET_TYPE.GROUP,
        notificationGroupId: group?.id
      }))
    : [];

  if (!values?.branchChecked) return groupTargets;

  if (values?.usersChecked && values?.users?.length > 0) {
    return [
      ...values.users.map((user) => ({
        targetType: NOTIFICATION_TARGET_TYPE.USER,
        userId: user?.id
      })),
      ...groupTargets
    ];
  }

  if (values?.roleChecked && values?.roleId) {
    return [
      {
        targetType: NOTIFICATION_TARGET_TYPE.ROLE,
        roleId: values.roleId,
        branchId: values?.branchId ?? null
      },
      ...groupTargets
    ];
  }

  return [
    {
      targetType: NOTIFICATION_TARGET_TYPE.BRANCH,
      branchId: values?.branchId ?? null
    },
    ...groupTargets
  ];
};

const buildPayload = (templateId, values) => {
  const frequency = toFrequency(values);
  const isOnce = frequency === NOTIFICATION_FREQUENCY.ONCE;
  return {
    referenceId: templateId,
    isEnabled: !!values?.isEnabled,
    channels: NOTIFICATION_CHANNEL_EMAIL,
    frequency,
    onceDate: isOnce ? toDateOnlyString(values?.onceDate) : null,
    month:
      frequency === NOTIFICATION_FREQUENCY.YEARLY
        ? Number(values?.month)
        : null,
    dayOfMonth: isOnce ? null : Number(values?.dayOfMonth),
    timeOfDay: values?.timeOfDay || null,
    targets: buildTargets(values)
  };
};

const FieldError = ({ error }) =>
  error?.message ? (
    <Form.Text className="text-danger d-block">{error.message}</Form.Text>
  ) : null;

const CheckboxField = ({ control, name, label, disabled, onToggle }) => (
  <Controller
    control={control}
    name={name}
    render={({ field: { value, onChange } }) => (
      <Form.Check
        type="checkbox"
        id={`reminder-${name}`}
        label={label}
        checked={!!value}
        disabled={disabled}
        onChange={(e) => {
          onChange(e.target.checked);
          onToggle?.(e.target.checked);
        }}
      />
    )}
  />
);

const RecipientRow = ({ checkbox, children, error, hint }) => (
  <Row className="align-items-start g-2 mb-2">
    <Col md={3} className="pt-2">
      {checkbox}
    </Col>
    <Col md={9}>
      {children}
      {hint && <Form.Text className="text-muted d-block">{hint}</Form.Text>}
      <FieldError error={error} />
    </Col>
  </Row>
);

const ReminderForm = ({
  template,
  notification,
  onClose,
  onSaved,
  canEdit
}) => {
  const { companyInfo } = useUserContext();
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);
  const activeBranch = useMemo(() => getActiveBranch(), []);

  const formValues = useMemo(
    () => buildFormValues(notification, activeBranch),
    [notification, activeBranch]
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(reminderSchema),
    values: formValues
  });

  const [
    repeat,
    repeatEvery,
    branchChecked,
    branchId,
    roleChecked,
    roleId,
    usersChecked,
    groupsChecked
  ] = useWatch({
    control,
    name: [
      'repeat',
      'repeatEvery',
      'branchChecked',
      'branchId',
      'roleChecked',
      'roleId',
      'usersChecked',
      'groupsChecked'
    ]
  });

  const hasBranch = !!branchChecked && !!branchId;
  const isYearly = !!repeat && repeatEvery === REPEAT_YEARLY;

  const { data: branchesResponse, isFetching: branchesLoading } = useGET(
    API.DropdownForBranch,
    null,
    isMultiBranch
  );
  const { data: rolesResponse, isFetching: rolesLoading } = useGET(
    API.NotificationGroupRoleDropdown,
    { branchId },
    hasBranch && !!roleChecked
  );
  const { data: usersResponse, isFetching: usersLoading } = useGET(
    API.GetDropdownForUsers,
    { branchId, ...(roleChecked && roleId ? { roleId } : {}) },
    hasBranch && !!usersChecked
  );
  const { data: groupsResponse, isFetching: groupsLoading } = useGET(
    API.NotificationGroupDropdown,
    null,
    !!groupsChecked
  );

  const branchOptions = useMemo(
    () =>
      withSavedOptions(branchesResponse?.data, [
        ...savedScopeOptions(
          notification,
          NOTIFICATION_TARGET_TYPE.BRANCH,
          'branchId'
        ),
        toOption(activeBranch?.branchId, activeBranch?.branchName)
      ]),
    [branchesResponse?.data, notification, activeBranch]
  );
  const roleOptions = useMemo(
    () =>
      withSavedOptions(
        rolesResponse?.data,
        savedScopeOptions(notification, NOTIFICATION_TARGET_TYPE.ROLE, 'roleId')
      ),
    [rolesResponse?.data, notification]
  );
  const userOptions = useMemo(
    () => withSavedOptions(usersResponse?.data, formValues.users),
    [usersResponse?.data, formValues.users]
  );
  const groupOptions = useMemo(
    () => withSavedOptions(groupsResponse?.data, formValues.groups),
    [groupsResponse?.data, formValues.groups]
  );

  const clearRole = () => {
    setValue('roleChecked', false);
    setValue('roleId', null);
  };
  const clearUsers = () => {
    setValue('usersChecked', false);
    setValue('users', []);
  };

  const handleBranchToggle = (checked) => {
    if (checked) return;
    clearRole();
    clearUsers();
  };
  const handleBranchChange = () => {
    setValue('roleId', null);
    setValue('users', []);
  };
  const handleRoleToggle = (checked) => {
    if (!checked) setValue('roleId', null);
    setValue('users', []);
  };
  const handleRoleChange = () => setValue('users', []);
  const handleUsersToggle = (checked) => {
    if (!checked) setValue('users', []);
  };
  const handleGroupsToggle = (checked) => {
    if (!checked) setValue('groups', []);
  };
  const handleRepeatToggle = (checked) => {
    if (checked) setValue('onceDate', null);
    else {
      setValue('dayOfMonth', null);
      setValue('month', null);
    }
  };
  const handleRepeatEveryChange = (value) => {
    setValue('repeatEvery', value);
    if (value !== REPEAT_YEARLY) setValue('month', null);
  };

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
  const readOnly = !canEdit;

  const scopeHint = (() => {
    if (!branchChecked) return null;
    if (usersChecked) return 'Only the selected users will be notified.';
    if (roleChecked) return 'All users of this role in the branch.';
    return 'All users of this branch.';
  })();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row className="g-3">
        <Col xs={12}>
          <h6 className="mb-2">Notify to</h6>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="branchChecked"
                label="Branch"
                disabled={readOnly}
                onToggle={handleBranchToggle}
              />
            }
            hint={scopeHint}
            error={errors?.branchId}>
            {isMultiBranch ? (
              <AccReactSelectInputController
                control={control}
                name="branchId"
                readOnly={readOnly || !branchChecked}
                isLoading={branchesLoading}
                options={branchOptions}
                optionMaxWidth="100%"
                placeholder="Select branch"
                onChangeHandler={handleBranchChange}
                hideErrorMessage
              />
            ) : (
              <Form.Control
                value={activeBranch?.branchName ?? ''}
                disabled
                readOnly
              />
            )}
          </RecipientRow>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="roleChecked"
                label="Role"
                disabled={readOnly || !hasBranch}
                onToggle={handleRoleToggle}
              />
            }
            error={errors?.roleId}>
            <AccReactSelectInputController
              control={control}
              name="roleId"
              readOnly={readOnly || !hasBranch || !roleChecked}
              isLoading={rolesLoading}
              options={roleOptions}
              optionMaxWidth="100%"
              placeholder="Select role"
              onChangeHandler={handleRoleChange}
              hideErrorMessage
            />
          </RecipientRow>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="usersChecked"
                label="Users"
                disabled={readOnly || !hasBranch}
                onToggle={handleUsersToggle}
              />
            }
            error={errors?.users}>
            <AccReactSelectInputController
              control={control}
              name="users"
              isMulti
              isClearable
              readOnly={readOnly || !hasBranch || !usersChecked}
              isLoading={usersLoading}
              options={userOptions}
              optionMaxWidth="100%"
              placeholder="Select users"
              hideErrorMessage
            />
          </RecipientRow>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="groupsChecked"
                label="Notification group"
                disabled={readOnly}
                onToggle={handleGroupsToggle}
              />
            }
            error={errors?.groups}>
            <AccReactSelectInputController
              control={control}
              name="groups"
              isMulti
              isClearable
              readOnly={readOnly || !groupsChecked}
              isLoading={groupsLoading}
              options={groupOptions}
              optionMaxWidth="100%"
              placeholder="Select notification groups"
              hideErrorMessage
            />
          </RecipientRow>

          <FieldError error={errors?.recipients} />
        </Col>

        <Col xs={12}>
          <h6 className="mb-2">When</h6>
          <div className="d-flex flex-wrap align-items-center gap-4 mb-2">
            <CheckboxField
              control={control}
              name="repeat"
              label="Repeat"
              disabled={readOnly}
              onToggle={handleRepeatToggle}
            />
            <Form.Check
              type="radio"
              id="reminder-repeat-monthly"
              name="reminder-repeat-every"
              label="Every month"
              checked={!!repeat && repeatEvery !== REPEAT_YEARLY}
              disabled={readOnly || !repeat}
              onChange={() => handleRepeatEveryChange(REPEAT_MONTHLY)}
            />
            <Form.Check
              type="radio"
              id="reminder-repeat-yearly"
              name="reminder-repeat-every"
              label="Every year"
              checked={isYearly}
              disabled={readOnly || !repeat}
              onChange={() => handleRepeatEveryChange(REPEAT_YEARLY)}
            />
          </div>
        </Col>

        <Col md={4}>
          <label className="form-label common-field-label" htmlFor="onceDate">
            Date {!repeat && <span className="text-danger">*</span>}
          </label>
          <AccDatePickerController
            control={control}
            name="onceDate"
            min={startOfToday()}
            readOnly={readOnly || !!repeat}
            showError={false}
          />
          <FieldError error={errors?.onceDate} />
        </Col>

        <Col md={3}>
          <label className="form-label common-field-label" htmlFor="month">
            Month {isYearly && <span className="text-danger">*</span>}
          </label>
          <AccReactSelectInputController
            control={control}
            name="month"
            readOnly={readOnly || !isYearly}
            options={MONTH_OPTIONS}
            optionMaxWidth="100%"
            placeholder="Month"
            hideErrorMessage
          />
          <FieldError error={errors?.month} />
        </Col>

        <Col md={2}>
          <label className="form-label common-field-label" htmlFor="dayOfMonth">
            Day {!!repeat && <span className="text-danger">*</span>}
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
                disabled={readOnly || !repeat}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />
          <FieldError error={errors?.dayOfMonth} />
        </Col>

        <Col md={3}>
          <label className="form-label common-field-label" htmlFor="timeOfDay">
            Time <span className="text-danger">*</span>
          </label>
          <Controller
            control={control}
            name="timeOfDay"
            render={({ field: { value, onChange } }) => (
              <Form.Control
                id="timeOfDay"
                type="time"
                value={value ?? ''}
                disabled={readOnly}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />
          <FieldError error={errors?.timeOfDay} />
        </Col>

        {!!repeat && repeatEvery !== REPEAT_YEARLY && (
          <Col xs={12}>
            <Form.Text className="text-muted">
              Days 29–31 run on the last day of shorter months.
            </Form.Text>
          </Col>
        )}

        <Col xs={12}>
          <div className="d-flex flex-wrap align-items-center gap-4 border rounded p-2 small">
            <Badge bg={notification?.isEnabled ? 'success' : 'secondary'}>
              {notification?.isEnabled ? 'On' : 'Off'}
            </Badge>
            <span>
              <span className="text-muted">Schedule: </span>
              {formatSchedule(notification ?? {}) || '-'}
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
