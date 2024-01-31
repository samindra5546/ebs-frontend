import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import flightAPI from '../../../../flight/helpers/flightAPI';
import mutationToaster from '../../../helpers/mutationToaster';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import RichTextEditor from '../../Common/RichTextEditor';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import EmailTemplateTable from './EmailTemplateTable';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import RichTextEditorController from '../../../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import useFlightCreate from '../../../hooks/useFlightCreate';

const EmailTemplate = () => {
  const inputFormRef = useRef(null);
  const [emailId, setEmailId] = useState('');

  // notification area id
  const [editorData, setEditorData] = useState('');
  const [mailFormatVal, setMailFormatVal] = useState('');
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [emailTemplateUpdate, setEmailTemplateUpdate] = useState('');

  // validation schema
  const validationSchema = yup
    .object({
      notificationAreaId: yup
        .string()
        .min(1, 'Notification area is required')
        .required('Notification area is required'),
      notificationReceiverId: yup
        .string()
        .min(1, 'Receiver is required')
        .required('Receiver area is required'),
      subject: yup.string().trim().required('Subject is required')
    })
    .required();

  // Module submit form
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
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
      }
    }
  );

  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/EmailTemplate/Get/${emailId}`],

    {
      enabled: !!emailId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        emailUpdateHandler(data);
      },
      onError: (error) => {
        toast.error(error.response.data.message);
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
  } = useFlightCreate({
    endpoint: '/api/EmailTemplate/Add',
    onSuccess: () => {
      refetch();
      setEditorData('');
      reset();
    }
  });

  // Update Mutation
  const {
    mutate: updateEmailTemplateMutation,
    isLoading: updateEmailTemplateLoading
  } = useFlightUpdate({
    endpoint: '/api/EmailTemplate/Update',
    onSuccess: () => {
      setEmailTemplateUpdate(null);
      setEditorData('');
      setEmailId('');
      refetch();
      reset();
    }
  });

  const formSubmitHandler = (data) => {
    if (!emailId) {
      addEmailTemplateMutation({ ...data, body: editorData });
    } else {
      updateEmailTemplateMutation({
        ...emailTemplateUpdate,
        ...data,
        body: editorData
      });
    }
  };

  const setFormData = (data) => {
    setValue('notificationAreaId', data?.notificationAreaId);
    setValue('notificationReceiverId', `${data?.notificationReceiverId}`);
    setValue('subject', data?.subject);
    setValue('body', data?.body);
    setFocus('notificationAreaId');
  };

  const emailUpdateHandler = (data) => {
    clearErrors();
    setEmailTemplateUpdate(data);
    setEditorData(data?.body);
    setFormData(data);
    setFocus('notificationAreaId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const handleCopy = async (text) => {
    try {
      const textToCopy = text;
      setMailFormatVal(textToCopy);
      let insertIndex = editorData.length - 4;
      let modifiedString =
        editorData.slice(0, insertIndex) +
        textToCopy +
        editorData.slice(insertIndex);

      setEditorData(modifiedString);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const formInputs = [
    {
      name: 'notificationAreaId',
      label: 'Notification Area',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: notificationAreaData
      }
    },
    {
      name: 'notificationReceiverId',
      label: 'Receiver',
      required: true,
      controller: SelectInputController,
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
          <div ref={inputFormRef} />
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
                          Body
                          {/* <span className="text-danger">&nbsp;*</span> */}
                        </label>
                        <div className="col-xl-9">
                          <div className="pb-3">
                            Format:
                            {notificationOptionData?.length > 0 ? (
                              notificationOptionData?.map(
                                ({ name = '', id = '' }) => (
                                  <span
                                    key={id}
                                    className="text-primary m-1 inline-block"
                                    role="button"
                                    onClick={() => handleCopy(name)}>
                                    {name},
                                  </span>
                                )
                              )
                            ) : (
                              <span className="text-primary px-2">
                                No format available!!
                              </span>
                            )}
                          </div>

                          <RichTextEditor
                            mailFormatVal={mailFormatVal}
                            setMailFormatVal={setMailFormatVal}
                            editorData={editorData}
                            setEditorData={setEditorData}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <SimpleFormActions
                    onFormReset={() => {
                      setEmailTemplateUpdate({});
                      setEmailId('');
                      setEditorData('');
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
        </div>
        <div className="col-xl-12">
          <div className="card">
            <div className="card-header d-flex flex-wrap justify-content-between gap-2">
              <h4 className="card-title col-xl-8">Email Template List</h4>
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
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default EmailTemplate;
