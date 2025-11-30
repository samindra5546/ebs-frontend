import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import JoditEditor from 'jodit-react';
import { Fragment, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import EmailTemplateTable from '../components/AdminPanel/EmailTemplateTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const EmailTemplate = () => {
  const joditEditorRef = useRef(null);
  const [emailId, setEmailId] = useState('');
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  // validation schema
  const validationSchema = yup
    .object()
    .shape({
      notificationAreaId: yup
        .string()
        .min(1, 'Notification area is required')
        .required('Notification area is required'),
      notificationReceiverId: yup
        .string()
        .min(1, 'Receiver is required')
        .required('Receiver area is required'),
      subject: yup.string().trim().required('Subject is required'),
      body: yup.string().trim().required('Body is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(validationSchema)
  });

  //getting email template data
  const {
    refetch,
    isLoading: emailTemplateDataLoading,
    data: { data: emailTemplateData = {} } = {}
  } = useQuery(
    [
      `/api/EmailTemplate/GetAll?Subject=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/EmailTemplate/Get/${emailId}`],
    {
      enabled: !!emailId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormData(data);
      },
      onError: (response) => {
        setEmailId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //getting notification Area data
  const { data: { data: notificationAreaData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForNotificationArea'
  ]);
  //getting notification receiver data
  const { data: { data: notificationReceiverAreaData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForNotificationReceiver'
  ]);
  //getting notification option data
  const { data: { data: notificationOptionData = [] } = {} } = useQuery(
    [
      `/api/CommonDropdown/DropdownForNotificationData/${watch(
        'notificationAreaId'
      )}`,
      watch('notificationAreaId')
    ],
    {
      enabled: !!watch('notificationAreaId')
    }
  );

  // Add Mutation
  const {
    mutate: addEmailTemplateMutation,
    isLoading: addEmailTemplateLoading
  } = useAdminPanelCreate({
    endpoint: '/api/EmailTemplate/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const {
    mutate: updateEmailTemplateMutation,
    isLoading: updateEmailTemplateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/EmailTemplate/Update',
    onSuccess: () => {
      setEmailId('');
      refetch();
      reset();
    }
  });

  const formSubmitHandler = (data) => {
    if (detectUnsafeHtml(data.body)) return;

    const payload = { ...data };

    if (!emailId) {
      addEmailTemplateMutation(payload);
    } else {
      payload.id = emailId;
      updateEmailTemplateMutation(payload);
    }
  };

  const setFormData = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
    setValue('body', data?.body);

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const formInputs = [
    {
      name: 'notificationAreaId',
      label: 'Notification Area',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: notificationAreaData
      }
    },
    {
      name: 'notificationReceiverId',
      label: 'Receiver',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: notificationReceiverAreaData
      }
    },
    {
      name: 'subject',
      label: 'Subject',
      required: true
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Email Template" motherMenu="Configuration" />

      <div className="row">
        <div className="col-xl-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={!!emailId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {emailId ? 'Update' : 'Create'} Email Template
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                      isSingleColumn
                    />

                    <div className="row form-group">
                      <div className="col-xl-10">
                        {/* Body input */}
                        <div className="form-group mb-3 row">
                          <label
                            className="col-xl-3 col-form-label"
                            htmlFor="val-body">
                            Body <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-xl-9">
                            <Controller
                              control={control}
                              name="body"
                              defaultValue=""
                              render={({
                                field: {
                                  value: editorData = '',
                                  onChange: setEditorData
                                },
                                fieldState: { error }
                              }) => {
                                const handleCopy = (text) => {
                                  try {
                                    const textToCopy = text;
                                    let insertIndex = editorData.length - 4;
                                    let modifiedString =
                                      editorData.slice(0, insertIndex) +
                                      textToCopy +
                                      editorData.slice(insertIndex);

                                    setEditorData(modifiedString);
                                  } catch (error) {
                                    console.error(
                                      'Failed to copy text:',
                                      error
                                    );
                                  }
                                };

                                return (
                                  <>
                                    <div className="pb-3">
                                      Format:
                                      {notificationOptionData?.length > 0 ? (
                                        notificationOptionData?.map(
                                          ({ name = '', id = '' }) => (
                                            <button
                                              key={id}
                                              className="text-primary m-1 inline-block bg-transparent"
                                              onClick={() => handleCopy(name)}
                                              type="button">
                                              {name},
                                            </button>
                                          )
                                        )
                                      ) : (
                                        <span className="text-primary px-2">
                                          No format available!!
                                        </span>
                                      )}
                                    </div>
                                    <JoditEditor
                                      ref={joditEditorRef}
                                      config={{
                                        minHeight: 350,
                                        uploader: {
                                          insertImageAsBase64URI: true
                                        }
                                      }}
                                      value={editorData}
                                      onBlur={(newContent) => {
                                        if (newContent !== '<p><br></p>') {
                                          setEditorData(newContent);
                                        }
                                      }}
                                    />

                                    {!!error && (
                                      <p className="text-danger m-0">
                                        {error?.message ??
                                          'This field is required'}
                                      </p>
                                    )}
                                  </>
                                );
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <SimpleFormActions
                      onFormReset={() => {
                        setEmailId('');
                        reset();
                      }}
                      onUpdateReset={() => singleDataRefetch()}
                      isUpdating={emailId}
                      isLoading={
                        addEmailTemplateLoading || updateEmailTemplateLoading
                      }
                      isSingleColumn
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-xl-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex flex-wrap justify-content-between gap-2">
                <h4 className="card-title">Email Template List</h4>
                <TableSearchBar />
              </div>
              <div className="card-body">
                <EmailTemplateTable
                  data={emailTemplateData}
                  dataLoading={emailTemplateDataLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  setId={setEmailId}
                  id={emailId}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default EmailTemplate;
