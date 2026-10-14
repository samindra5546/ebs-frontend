// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { FORM_TEXTS } from '@accounting/utils/formText';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AdminFormActions from '@/security/components/common/AdminFormActions';

// --- local ---
import PushNotificationPermissionListForm from '../components/AdminPanel/PushNotificationPermissin/PushNotificationPermissionListForm';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

// Filter-only form: nothing is validated, so there is never an error to show.
const NO_ERRORS = {};

// "NewVoucherPosted" -> "New Voucher Posted"
const convertToTitleCase = (str = '') =>
  str.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (s) => s.toUpperCase());

const notificationPermissionSchema = yup.object().shape({
  permissionList: yup.array().of(
    yup.object().shape({
      pushNotificationPermissionId: yup.number().notRequired(),
      pushNotificationTypeId: yup.number().notRequired(),
      roleId: yup.number().notRequired(),
      userId: yup.number().notRequired(),
      userName: yup.string().notRequired(),
      email: yup.string().notRequired(),
      isActive: yup.boolean().required()
    })
  )
});

export default function PushNotificationPermission() {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { control: filterControl } = useForm({
    defaultValues: { pushNotificationTypeId: '', roleId: '' }
  });
  const pushNotificationTypeId = useWatch({
    control: filterControl,
    name: 'pushNotificationTypeId'
  });
  const roleId = useWatch({ control: filterControl, name: 'roleId' });

  const {
    data: { data: pushNotificationTypes = [] } = {},
    isLoading: pushNotificationTypesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForPushNotificationTypes']);

  const { data: { data: roles = [] } = {}, isLoading: rolesLoading } = useQuery(
    ['/api/CommonDropdown/DropdownForRoles']
  );

  const typeOptions = useMemo(
    () =>
      (pushNotificationTypes ?? []).map((type) => ({
        ...type,
        label: `${convertToTitleCase(type?.name)} - ${type?.id}`
      })),
    [pushNotificationTypes]
  );

  const roleOptions = useMemo(
    () =>
      (roles ?? []).map((role) => ({
        ...role,
        label: convertToTitleCase(role?.name)
      })),
    [roles]
  );

  const {
    data: { data: pushNotificationPermissionList = [] } = {},
    isLoading: pushNotificationPermissionListLoading,
    refetch: pushNotificationPermissionListRefetch
  } = useQuery(
    [
      `/api/PushNotificationPermission/GetUserwisePushNotificationPermission?PushNotificationTypeId=${pushNotificationTypeId}&RoleId=${roleId}`
    ],
    {
      enabled: !!roleId && !!pushNotificationTypeId && hasViewPermission,
      onError: errorMessageHandler
    }
  );

  const {
    mutate: mutatePushNotificationPermission,
    isLoading: mutatePushNotificationPermissionLoading
  } = useAdminPanelCreate({
    endpoint:
      '/api/PushNotificationPermission/SaveUserwisePushNotificationPermission',
    onSuccess: () => {
      pushNotificationPermissionListRefetch();
    }
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isDirty }
  } = useForm({
    resolver: yupResolver(notificationPermissionSchema),
    defaultValues: { permissionList: pushNotificationPermissionList },
    values: { permissionList: pushNotificationPermissionList }
  });

  const handleOnSubmit = (data) => {
    mutatePushNotificationPermission(data?.permissionList);
  };

  const handleReset = () => {
    reset({ permissionList: pushNotificationPermissionList });
  };

  const renderFormContent = () => {
    if (!pushNotificationTypeId || !roleId) {
      return (
        <p className="text-muted mb-0">
          Choose a notification type and a role to see who receives it.
        </p>
      );
    }

    // Only read while the query is enabled - v4 reports a disabled query as
    // loading forever.
    if (pushNotificationPermissionListLoading) return <Loading />;

    if (!pushNotificationPermissionList?.length) {
      return (
        <div className="alert alert-warning mb-0" role="alert">
          <p className="m-0 fs-5">No Push Notification Permission Available.</p>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(handleOnSubmit)}>
        <PushNotificationPermissionListForm
          control={control}
          setValue={setValue}
        />
        {hasAddPermission && (
          <div className="mt-3">
            <AdminFormActions
              isSaving={mutatePushNotificationPermissionLoading}
              submitDisabled={!isDirty}
              resetDisabled={!isDirty}
              submitText={FORM_TEXTS.SAVE}
              resetText={FORM_TEXTS.RESET}
              onReset={handleReset}
              testIdPrefix="push-notification-permission"
            />
          </div>
        )}
      </form>
    );
  };

  return (
    <div>
      <AccPageTitle
        activeMenu="Push Notification Permission"
        motherMenu="Notification"
      />

      <div className="card">
        <CommonCardHeader
          title="Push Notification Permission"
          disabledAdd
          disabledFilter
        />
        <div className="card-body">
          <div className="row">
            <div className="col-12 col-md-6 col-xl-4">
              <CommonInputFields
                name="pushNotificationTypeId"
                label="Push Notification Type"
                type="searchableDropdown"
                placeholder="Select notification type"
                labelKey="label"
                required
                floatingLabel
                options={typeOptions}
                isLoading={pushNotificationTypesLoading}
                optionMaxWidth="400px"
                control={filterControl}
                errors={NO_ERRORS}
              />
            </div>
            <div className="col-12 col-md-6 col-xl-4">
              <CommonInputFields
                name="roleId"
                label="Role"
                type="searchableDropdown"
                placeholder="Select role"
                labelKey="label"
                required
                floatingLabel
                options={roleOptions}
                isLoading={rolesLoading}
                optionMaxWidth="400px"
                control={filterControl}
                errors={NO_ERRORS}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <CommonCardHeader
          title="Push Notification Permission List"
          disabledAdd
          disabledFilter
        />
        <div className="card-body">
          {hasViewPermission ? renderFormContent() : <UnauthorizedError />}
        </div>
      </div>
    </div>
  );
}
