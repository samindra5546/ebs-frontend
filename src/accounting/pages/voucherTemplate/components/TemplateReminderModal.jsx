// --- third-party packages ---
import React, { useEffect, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Badge, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccDatePickerController from '@accounting/components/common/AccDatePickerController';
import AccTimePickerController from '@accounting/components/common/AccTimePickerController';
import CommonModal from '@accounting/components/common/CommonModal';
import AccReactSelectInputController from '@accounting/components/common/FormController/AccReactSelectInputController';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { formatDateWithTime12H } from '@/utilities/dateFormatter';

// --- local ---
import {
  DEFAULT_NOTIFICATION_PRIORITY,
  DEFAULT_TIME_OF_DAY,
  MAX_MONTHLY_DAY,
  MONTH_OPTIONS,
  NOTIFICATION_CHANNEL,
  NOTIFICATION_FREQUENCY,
  NOTIFICATION_STATUS,
  NOTIFICATION_TARGET_TYPE,
  TARGET_TYPE_LABEL,
  channelsToOptions,
  describeCombination,
  disabledTargetTypes,
  formatSchedule,
  isAllowedCombination,
  maxDayOfMonth,
  optionsToChannels,
  resolveFrequency,
  toChannelOptions,
  toChannelValue,
  toPriorityId,
  toPriorityOptions
} from '../notificationConstants';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const REPEAT_DAILY = 'daily';
const MAX_DAY = 31;
const BLOCKED_NUMBER_KEYS = ['e', 'E', '+', '-', '.', ','];

const toDayValue = (raw, limit) => {
  const digits = String(raw ?? '')
    .replace(/\D/g, '')
    .slice(0, 2);
  if (!digits) return '';
  const day = Number(digits);
  if (day < 1) return '';
  return Math.min(day, limit);
};
const REPEAT_MONTHLY = 'monthly';
const REPEAT_YEARLY = 'yearly';

const toFrequency = (values) => {
  if (!values?.repeat) return NOTIFICATION_FREQUENCY.ONCE;
  if (values?.repeatEvery === REPEAT_DAILY) return NOTIFICATION_FREQUENCY.DAILY;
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

const RECIPIENT_FIELDS = [
  { type: NOTIFICATION_TARGET_TYPE.ALL, checkbox: 'allChecked' },
  {
    type: NOTIFICATION_TARGET_TYPE.BRANCH,
    checkbox: 'branchChecked',
    values: 'branchIds'
  },
  {
    type: NOTIFICATION_TARGET_TYPE.ROLE,
    checkbox: 'roleChecked',
    values: 'roleIds'
  },
  {
    type: NOTIFICATION_TARGET_TYPE.USER,
    checkbox: 'usersChecked',
    values: 'users'
  },
  {
    type: NOTIFICATION_TARGET_TYPE.GROUP,
    checkbox: 'groupsChecked',
    values: 'groups'
  }
];

const selectedTargetTypes = (values) =>
  RECIPIENT_FIELDS.filter((field) => values?.[field.checkbox]).map(
    (field) => field.type
  );

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const reminderSchema = yup
  .object({
    isEnabled: yup.boolean(),
    channels: yup.array().min(1, 'Select All, Email or System'),
    priority: yup
      .number()
      .nullable()
      .typeError('Select a priority')
      .required('Select a priority'),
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
    allChecked: yup.boolean(),
    branchChecked: yup.boolean(),
    branchIds: yup.array(),
    roleChecked: yup.boolean(),
    roleIds: yup.array(),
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
    if (
      frequency === NOTIFICATION_FREQUENCY.ONCE ||
      frequency === NOTIFICATION_FREQUENCY.DAILY
    )
      return true;
    if (!values?.dayOfMonth) {
      return this.createError({
        path: 'dayOfMonth',
        message: 'Day is required'
      });
    }
    if (
      frequency === NOTIFICATION_FREQUENCY.MONTHLY &&
      values.dayOfMonth > MAX_MONTHLY_DAY
    ) {
      return this.createError({
        path: 'dayOfMonth',
        message: `Day must be between 1 and ${MAX_MONTHLY_DAY} for a monthly reminder`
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
    if (
      !this.options?.context?.isMultiBranch ||
      values?.allChecked ||
      !values?.branchChecked ||
      values?.branchIds?.length > 0
    )
      return true;
    return this.createError({
      path: 'branchIds',
      message: 'Select at least one branch'
    });
  })
  .test('role-value', null, function (values) {
    if (
      values?.allChecked ||
      !values?.roleChecked ||
      values?.roleIds?.length > 0
    )
      return true;
    return this.createError({
      path: 'roleIds',
      message: 'Select at least one role'
    });
  })
  .test('users-value', null, function (values) {
    if (
      values?.allChecked ||
      !values?.usersChecked ||
      values?.users?.length > 0
    )
      return true;
    return this.createError({
      path: 'users',
      message: 'Select at least one user'
    });
  })
  .test('groups-value', null, function (values) {
    if (
      values?.allChecked ||
      !values?.groupsChecked ||
      values?.groups?.length > 0
    )
      return true;
    return this.createError({
      path: 'groups',
      message: 'Select at least one notification group'
    });
  })
  .test('has-target', null, function (values) {
    if (
      values?.allChecked ||
      values?.branchChecked ||
      values?.roleChecked ||
      values?.usersChecked ||
      values?.groupsChecked
    )
      return true;
    return this.createError({
      path: 'recipients',
      message: 'Select at least one recipient.'
    });
  })
  .test('combination', null, function (values) {
    const types = selectedTargetTypes(values);
    // Every Branch combination is multi-branch only (notificationConstants),
    // so a single-branch company can never send a Branch target.
    if (isAllowedCombination(types, !!this.options?.context?.isMultiBranch))
      return true;
    return this.createError({
      path: 'recipients',
      message: `These recipients cannot be combined: ${describeCombination(types)}.`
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

const joinIds = (options) =>
  (options ?? [])
    .map((option) => option?.id)
    .filter(Boolean)
    .join(',');

const buildFormValues = (notification) => {
  const targets = notification?.notifyTo ?? notification?.targets ?? [];
  const branchTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.BRANCH);
  const roleTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.ROLE);
  const userTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.USER);
  const groupTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.GROUP);
  const allTargets = targetsOfType(targets, NOTIFICATION_TARGET_TYPE.ALL);

  const frequency = resolveFrequency(notification ?? {});
  const date = notification?.date ?? notification?.onceDate;
  const day = notification?.day ?? notification?.dayOfMonth;
  const time = notification?.id
    ? (notification?.time ?? notification?.timeOfDay)
    : null;

  return {
    isEnabled: !!notification?.isEnabled,
    // A new reminder (or one saved as None) starts on Email.
    channels: channelsToOptions(
      toChannelValue(notification?.channels) ?? NOTIFICATION_CHANNEL.EMAIL
    ),
    priority:
      toPriorityId(notification?.priority) ?? DEFAULT_NOTIFICATION_PRIORITY,
    repeat: frequency !== NOTIFICATION_FREQUENCY.ONCE,
    repeatEvery:
      {
        [NOTIFICATION_FREQUENCY.DAILY]: REPEAT_DAILY,
        [NOTIFICATION_FREQUENCY.YEARLY]: REPEAT_YEARLY
      }[frequency] ?? REPEAT_MONTHLY,
    onceDate: fromDateOnlyString(date),
    month: notification?.month ?? null,
    dayOfMonth: day ?? null,
    timeOfDay: String(time ?? '').slice(0, 5) || DEFAULT_TIME_OF_DAY,
    allChecked: allTargets.length > 0,
    branchChecked: branchTargets.length > 0,
    branchIds: branchTargets.map((target) =>
      toOption(
        targetId(target, 'branchId'),
        target?.name ?? target?.branchName,
        target?.isActive
      )
    ),
    roleChecked: roleTargets.length > 0,
    roleIds: roleTargets.map((target) =>
      toOption(targetId(target, 'roleId'), target?.name, target?.isActive)
    ),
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

const buildTargets = (values) =>
  values?.allChecked
    ? [{ targetType: NOTIFICATION_TARGET_TYPE.ALL }]
    : [
        ...(values?.branchChecked
          ? (values?.branchIds ?? []).map((branch) => ({
              targetType: NOTIFICATION_TARGET_TYPE.BRANCH,
              branchId: branch?.id
            }))
          : []),
        ...(values?.roleChecked
          ? (values?.roleIds ?? []).map((role) => ({
              targetType: NOTIFICATION_TARGET_TYPE.ROLE,
              roleId: role?.id
            }))
          : []),
        ...(values?.usersChecked
          ? (values?.users ?? []).map((user) => ({
              targetType: NOTIFICATION_TARGET_TYPE.USER,
              userId: user?.id
            }))
          : []),
        ...(values?.groupsChecked
          ? (values?.groups ?? []).map((group) => ({
              targetType: NOTIFICATION_TARGET_TYPE.GROUP,
              notificationGroupId: group?.id
            }))
          : [])
      ];

const buildPayload = (templateId, values) => {
  const frequency = toFrequency(values);
  const isOnce = frequency === NOTIFICATION_FREQUENCY.ONCE;
  const needsDay =
    frequency === NOTIFICATION_FREQUENCY.MONTHLY ||
    frequency === NOTIFICATION_FREQUENCY.YEARLY;
  return {
    referenceId: templateId,
    isEnabled: !!values?.isEnabled,
    channels: optionsToChannels(values?.channels),
    priority: toPriorityId(values?.priority) ?? DEFAULT_NOTIFICATION_PRIORITY,
    repeat: !isOnce,
    date: isOnce ? toDateOnlyString(values?.onceDate) : null,
    month:
      frequency === NOTIFICATION_FREQUENCY.YEARLY
        ? Number(values?.month)
        : null,
    day: needsDay ? Number(values?.dayOfMonth) : null,
    time: values?.timeOfDay || null,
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

const RecipientRow = ({ checkbox, children, error }) => (
  <Row className="align-items-start g-2 mb-2">
    <Col md={3} className="pt-2">
      {checkbox}
    </Col>
    <Col md={9}>
      {children}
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
  // Known single-branch only once the company has loaded: companyInfo is null
  // until then, and clearing a saved Branch target on that guess would drop it
  // for a multi-branch company.
  const isSingleBranch = !!companyInfo && !isMultiBranch;

  const formValues = useMemo(
    () => buildFormValues(notification),
    [notification]
  );

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    formState: { errors, isSubmitted }
  } = useForm({
    resolver: yupResolver(reminderSchema),
    context: { isMultiBranch },
    values: formValues
  });

  const [
    allChecked,
    branchChecked,
    roleChecked,
    usersChecked,
    groupsChecked,
    repeat,
    repeatEvery,
    branchIds,
    roleIds,
    month,
    dayOfMonth
  ] = useWatch({
    control,
    name: [
      'allChecked',
      'branchChecked',
      'roleChecked',
      'usersChecked',
      'groupsChecked',
      'repeat',
      'repeatEvery',
      'branchIds',
      'roleIds',
      'month',
      'dayOfMonth'
    ]
  });

  const selectedTypes = selectedTargetTypes({
    allChecked,
    branchChecked,
    roleChecked,
    usersChecked,
    groupsChecked
  });
  const disabledTypes = disabledTargetTypes(selectedTypes, isMultiBranch);
  const disabledKey = disabledTypes.join(',');

  useEffect(() => {
    RECIPIENT_FIELDS.forEach((field) => {
      if (!disabledTypes.includes(field.type)) return;
      if (getValues(field.checkbox)) setValue(field.checkbox, false);
      if (field.values && getValues(field.values)?.length > 0)
        setValue(field.values, []);
    });
  }, [disabledKey]);

  // A Branch target saved on a single-branch company (possible before
  // 2026-11-19, when the active branch was sent instead) would otherwise come
  // back checked - invisible, since the Branch row is not rendered there - and
  // lock every other recipient.
  useEffect(() => {
    if (!isSingleBranch) return;
    if (getValues('branchChecked')) setValue('branchChecked', false);
    if (getValues('branchIds')?.length > 0) setValue('branchIds', []);
  }, [isSingleBranch, branchChecked]);

  const checkedKey = selectedTypes.join(',');

  useEffect(() => {
    if (!isSubmitted) return;
    trigger([
      ...RECIPIENT_FIELDS.filter((field) => field.values).map(
        (field) => field.values
      ),
      'recipients'
    ]);
  }, [checkedKey]);

  const branchFilter = joinIds(branchIds);
  const roleFilter = roleChecked ? '' : joinIds(roleIds);

  const isYearly = !!repeat && repeatEvery === REPEAT_YEARLY;
  const isDaily = !!repeat && repeatEvery === REPEAT_DAILY;
  const isMonthly = !!repeat && !isYearly && !isDaily;
  const needsDay = isMonthly || isYearly;
  const dayLimit = isYearly
    ? month
      ? maxDayOfMonth(month)
      : MAX_DAY
    : MAX_MONTHLY_DAY;

  useEffect(() => {
    if (Number(dayOfMonth) > dayLimit) setValue('dayOfMonth', dayLimit);
  }, [dayLimit, dayOfMonth, setValue]);

  const { data: branchesResponse, isFetching: branchesLoading } = useGET(
    API.DropdownForBranch,
    null,
    isMultiBranch
  );
  const { data: rolesResponse, isFetching: rolesLoading } = useGET(
    API.NotificationGroupRoleDropdown,
    branchFilter ? { branchIds: branchFilter } : null,
    true
  );
  const { data: usersResponse, isFetching: usersLoading } = useGET(
    API.GetDropdownForUsers,
    {
      ...(branchFilter ? { branchIds: branchFilter } : {}),
      ...(roleFilter ? { roleIds: roleFilter } : {})
    },
    true
  );
  const { data: groupsResponse, isFetching: groupsLoading } = useGET(
    API.NotificationGroupDropdown,
    null,
    true
  );
  const { data: channelsResponse, isFetching: channelsLoading } = useGET(
    API.NOTIFICATION_CHANNELS_DD
  );

  const { data: prioritiesResponse, isFetching: prioritiesLoading } = useGET(
    API.NOTIFICATION_PRIORITIES_DD
  );

  const channelOptions = useMemo(
    () => toChannelOptions(channelsResponse?.data),
    [channelsResponse?.data]
  );
  const priorityOptions = useMemo(
    () => toPriorityOptions(prioritiesResponse?.data),
    [prioritiesResponse?.data]
  );

  const normalizeChannels = (selected) =>
    channelsToOptions(optionsToChannels(selected), channelOptions);

  const sameChannels = (left, right) =>
    (left ?? []).map((option) => option?.id).join(',') ===
    (right ?? []).map((option) => option?.id).join(',');

  useEffect(() => {
    const current = getValues('channels');
    if (!current?.length) return;
    const normalized = normalizeChannels(current);
    if (!sameChannels(normalized, current)) setValue('channels', normalized);
  }, [channelOptions, formValues]);

  const channels = useWatch({ control, name: 'channels' });
  const isAllChannels =
    optionsToChannels(channels) === NOTIFICATION_CHANNEL.ALL;

  const channelSelectOptions = useMemo(
    () =>
      channelOptions.map((option) => ({
        ...option,
        disabled: isAllChannels && option.id !== NOTIFICATION_CHANNEL.ALL
      })),
    [channelOptions, isAllChannels]
  );

  const handleChannelsChange = (selected) => {
    const normalized = normalizeChannels(selected);
    if (!sameChannels(normalized, selected))
      setValue('channels', normalized, { shouldValidate: isSubmitted });
  };

  const branchOptions = useMemo(
    () =>
      withSavedOptions(branchesResponse?.data, [
        ...savedScopeOptions(
          notification,
          NOTIFICATION_TARGET_TYPE.BRANCH,
          'branchId'
        )
      ]),
    [branchesResponse?.data, notification]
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
    if (value === REPEAT_DAILY) setValue('dayOfMonth', null);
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
  const isRowLocked = (type) => readOnly || disabledTypes.includes(type);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row className="g-3">
        <Col xs={12}>
          <h6 className="mb-2">Notify to</h6>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="allChecked"
                label={TARGET_TYPE_LABEL[NOTIFICATION_TARGET_TYPE.ALL]}
                disabled={isRowLocked(NOTIFICATION_TARGET_TYPE.ALL)}
              />
            }>
            <Form.Text className="text-muted d-block pt-2">
              Every active user.
            </Form.Text>
          </RecipientRow>

          {/* Branch is a multi-branch-only recipient: not rendered at all on a
              single-branch company (the rules in notificationConstants never
              allow it there either). */}
          {isMultiBranch && (
            <RecipientRow
              checkbox={
                <CheckboxField
                  control={control}
                  name="branchChecked"
                  label={TARGET_TYPE_LABEL[NOTIFICATION_TARGET_TYPE.BRANCH]}
                  disabled={isRowLocked(NOTIFICATION_TARGET_TYPE.BRANCH)}
                />
              }
              error={errors?.branchIds}>
              <AccReactSelectInputController
                control={control}
                name="branchIds"
                isMulti
                isClearable
                readOnly={isRowLocked(NOTIFICATION_TARGET_TYPE.BRANCH)}
                isLoading={branchesLoading}
                options={branchOptions}
                optionMaxWidth="100%"
                placeholder="Select branches"
                hideErrorMessage
              />
            </RecipientRow>
          )}

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="roleChecked"
                label={TARGET_TYPE_LABEL[NOTIFICATION_TARGET_TYPE.ROLE]}
                disabled={isRowLocked(NOTIFICATION_TARGET_TYPE.ROLE)}
              />
            }
            error={errors?.roleIds}>
            <AccReactSelectInputController
              control={control}
              name="roleIds"
              isMulti
              readOnly={isRowLocked(NOTIFICATION_TARGET_TYPE.ROLE)}
              isClearable
              isLoading={rolesLoading}
              options={roleOptions}
              optionMaxWidth="100%"
              placeholder="Select roles"
              hideErrorMessage
            />
          </RecipientRow>

          <RecipientRow
            checkbox={
              <CheckboxField
                control={control}
                name="usersChecked"
                label={TARGET_TYPE_LABEL[NOTIFICATION_TARGET_TYPE.USER]}
                disabled={isRowLocked(NOTIFICATION_TARGET_TYPE.USER)}
              />
            }
            error={errors?.users}>
            <AccReactSelectInputController
              control={control}
              name="users"
              isMulti
              isClearable
              readOnly={isRowLocked(NOTIFICATION_TARGET_TYPE.USER)}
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
                label={TARGET_TYPE_LABEL[NOTIFICATION_TARGET_TYPE.GROUP]}
                disabled={isRowLocked(NOTIFICATION_TARGET_TYPE.GROUP)}
              />
            }
            error={errors?.groups}>
            <AccReactSelectInputController
              control={control}
              name="groups"
              isMulti
              isClearable
              readOnly={isRowLocked(NOTIFICATION_TARGET_TYPE.GROUP)}
              isLoading={groupsLoading}
              options={groupOptions}
              optionMaxWidth="100%"
              placeholder="Select notification groups"
              hideErrorMessage
            />
          </RecipientRow>

          <FieldError error={errors?.recipients} />
        </Col>

        <Col md={8}>
          <h6 className="mb-2">Notify by</h6>
          <AccReactSelectInputController
            control={control}
            name="channels"
            isMulti
            readOnly={readOnly}
            isLoading={channelsLoading}
            options={channelSelectOptions}
            onChangeHandler={handleChannelsChange}
            optionMaxWidth="100%"
            placeholder="Select All, Email or System"
            hideErrorMessage
          />
          <FieldError error={errors?.channels} />
        </Col>

        <Col md={4}>
          <h6 className="mb-2">Priority</h6>
          <AccReactSelectInputController
            control={control}
            name="priority"
            readOnly={readOnly}
            isLoading={prioritiesLoading}
            options={priorityOptions}
            optionMaxWidth="100%"
            placeholder="Select priority"
            hideErrorMessage
          />
          <FieldError error={errors?.priority} />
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
              id="reminder-repeat-daily"
              name="reminder-repeat-every"
              label="Daily"
              checked={isDaily}
              disabled={readOnly || !repeat}
              onChange={() => handleRepeatEveryChange(REPEAT_DAILY)}
            />
            <Form.Check
              type="radio"
              id="reminder-repeat-monthly"
              name="reminder-repeat-every"
              label="Monthly"
              checked={isMonthly}
              disabled={readOnly || !repeat}
              onChange={() => handleRepeatEveryChange(REPEAT_MONTHLY)}
            />
            <Form.Check
              type="radio"
              id="reminder-repeat-yearly"
              name="reminder-repeat-every"
              label="Yearly"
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
            Day {needsDay && <span className="text-danger">*</span>}
          </label>
          <Controller
            control={control}
            name="dayOfMonth"
            render={({ field: { value, onChange } }) => (
              <Form.Control
                id="dayOfMonth"
                type="number"
                min={1}
                max={dayLimit}
                value={value ?? ''}
                disabled={readOnly || !needsDay}
                onKeyDown={(e) => {
                  if (BLOCKED_NUMBER_KEYS.includes(e.key)) e.preventDefault();
                }}
                onChange={(e) => onChange(toDayValue(e.target.value, dayLimit))}
              />
            )}
          />
          <FieldError error={errors?.dayOfMonth} />
        </Col>

        <Col md={3}>
          <label className="form-label common-field-label" htmlFor="timeOfDay">
            Time <span className="text-danger">*</span>
          </label>
          {/* rsuite, like the Date field (2026-11-09): a native time input's
              pop-up is drawn by the browser and could not take the theme's
              selected colour. Still stores "HH:mm". */}
          <AccTimePickerController
            control={control}
            name="timeOfDay"
            id="timeOfDay"
            readOnly={readOnly}
            showError={false}
          />
          <FieldError error={errors?.timeOfDay} />
        </Col>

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
              {formatDateWithTime12H(notification?.nextRunAt) || '-'}
            </span>
            <span>
              <span className="text-muted">Last run: </span>
              {formatDateWithTime12H(notification?.lastRunAt) || '-'}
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
