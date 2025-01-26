import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { imageDimensionChecker } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import PromotionalNotificationTable from '../components/AdminPanel/PromotionalNotificationTable';
import adminPanelAPI from '../helpers/adminPanelAPI';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const PromotionalNotification = () => {
  const [notificationId, setNotificationId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const { ImageConfiguration = {} } = useConfigurationContext();

  const PromotionalNotificationImageWidth =
    ImageConfiguration?.PromotionalNotificationImageWidth;
  const PromotionalNotificationImageWidthHeight =
    ImageConfiguration?.PromotionalNotificationImageWidthHeight;

  const payload = { pageNumber: page, pageSize: size, name: searchParam };

  const {
    isLoading: allNotificationsLoading,
    refetch,
    data: { data: allNotifications = {} } = {}
  } = useQuery(
    ['notificiationData', payload],
    () => adminPanelAPI.post('api/PromotionalPushNotification/GetAll', payload),
    {
      enabled: !!payload,
      onSuccess: (data) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // getting target users
  const { data: { data: targetUsers = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForTargetUsers`],
    {
      cacheTime: 0,
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  //create schema
  const notification_create_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Notification name is required')
        .max(200, 'Notification name should be less than 200 characters'),
      message: yup
        .string()
        .trim()
        .max(200, 'Max character limit is 200')
        .required('Message is required'),
      targetUser: validateNumber().required('Choose a target user'),
      scheduledTime: yup.string().required('Scheduled Time is required'),
      image: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .test(
          'fileDimension',
          `Maximum size: Width: ${1024}px and Height: ${1024}px`,
          async (value) => {
            if (typeof value !== 'string') {
              return await imageDimensionChecker(value, 1024, 1024);
            }
            return true;
          }
        )
        .required('Image is required')
    })
    .required();

  const notifaction_update_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Notification name is required')
        .max(200, 'Notification name should be less than 200 characters'),
      message: yup
        .string()
        .trim()
        .max(200, 'Max character limit is 200')
        .required('Message is required'),
      targetUser: validateNumber().required('Choose a target user'),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .test(
              'fileDimension',
              `Maximum size: Width: ${1024}px and Height: ${1024}px`,
              async (value) => {
                if (typeof value !== 'string') {
                  return await imageDimensionChecker(value, 1024, 1024);
                }
                return true;
              }
            )
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  //getting Single Data
  const { refetch: singleNotificationRefetch } = useQuery(
    [`/api/PromotionalPushNotification/Get/${notificationId}`],

    {
      enabled: !!notificationId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        notificationUpdateHandler(data);
      },
      onError: (response) => {
        setNotificationId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Notification create mutation
  const { mutate: addMutate, isLoading: isLoadingCreate } = useAdminPanelCreate(
    {
      endpoint: '/api/PromotionalPushNotification/Add',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        refetch();
      }
    }
  );

  // Notification update mutation
  const { mutate: updateMutate, isLoading: isUpdateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/PromotionalPushNotification/Update',
      isMultiPart: true,
      onSuccess: () => {
        refetch();
        reset();
        setNotificationId('');
      }
    });

  // submit form
  const { handleSubmit, setValue, setFocus, reset, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(
        notificationId ? notifaction_update_schema : notification_create_schema
      ),
      defaultValues: {
        isNotificationSent: false
      }
    });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };

    if (notificationId) {
      payload.id = notificationId;
      updateMutate(payload);
    } else {
      addMutate(payload);
    }
  };

  // Notification update handler
  const notificationUpdateHandler = (data) => {
    setNotificationId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('targetUser', data.targetUser);
    setValue('scheduledTime', data.scheduledTime);
    setValue('message', data.message);
    setValue('image', data.bannerUrl);
    setValue('isNotificationSent', data.isNotificationSent);
    setFocus('name');

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Notification Name',
      required: true
    },
    {
      name: 'targetUser',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: targetUsers
      }
    },
    {
      name: 'scheduledTime',
      required: true,
      controller: DatePickerController,
      inputProps: {
        min: new Date()
      }
    },
    {
      name: 'isNotificationSent',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'message',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'image',
      label: 'Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${PromotionalNotificationImageWidth}px X Height: ${PromotionalNotificationImageWidthHeight}px)`,
        aspectRatio: 6 / 2
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Promotional Notification"
        motherMenu="Configuration"
        pageContent="Promotional Notification"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {notificationId ? 'Update' : 'Create'} Promotional
                  Notification
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setNotificationId('');
                      }}
                      onUpdateReset={() => singleNotificationRefetch()}
                      isUpdating={notificationId}
                      isLoading={isLoadingCreate || isUpdateLoading}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Promotional Notification List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <PromotionalNotificationTable
                  data={allNotifications?.data}
                  dataLoading={allNotificationsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  setId={setNotificationId}
                  id={notificationId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default PromotionalNotification;
