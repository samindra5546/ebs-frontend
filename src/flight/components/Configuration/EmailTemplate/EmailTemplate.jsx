import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import RichTextEditor from '../../Common/RichTextEditor';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import EmailTemplateTable from './EmailTemplateTable';
import flightAPI from '../../../../flight/helpers/flightAPI';
import useUrlPagination from '../../../hooks/useUrlPagination';
import mutationToaster from '../../../helpers/mutationToaster';
import { toast } from 'react-toastify';
import useFlightUpdate from '../../../hooks/useFlightUpdate';

const EmailTemplate = () => {
  const searchRef = useRef(null);
  const inputFormRef = useRef(null);

  const [emailId, setEmailId] = useState('');

  // notification area id
  const [notificationAreaId, setNotificationAreaId] = useState('');
  const [editorData, setEditorData] = useState('');
  const [mailFormatVal, setMailFormatVal] = useState('');
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [emailTemplateUpdate, setEmailTemplateUpdate] = useState('');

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
      `/api/CommonDropdown/DropdownForNotificationData/${notificationAreaId}`,
      notificationAreaId
    ],
    {
      enabled: !!notificationAreaId,
      onError: (error) => {
        toast.error(error.response.data.message);
      }
    }
  );
  const notificationAreaIds = notificationAreaData.map((item) => `${item.id}`);
  const notificationReceiverAreaIds = notificationReceiverAreaData.map(
    (item) => `${item.id}`
  );
  // validation schema
  const validationSchema = yup
    .object({
      notificationAreaId: yup
        .mixed()
        .required('Notification area is required')
        .oneOf(notificationAreaIds ?? [], 'Notification area is required'),
      notificationReceiverId: yup
        .mixed()
        .required('Select one receiver type')
        .oneOf(notificationReceiverAreaIds ?? [], 'Receiver is required'),
      subject: yup.string().trim().required('Subject is required')
      // body: yup.string().trim().required("Subject is required"),
    })
    .required();

  // Module submit form
  const {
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

  // Add Mutation
  const {
    mutate: addEmailTemplateMutation,
    isLoading: addEmailTemplateLoading
  } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.post('/api/EmailTemplate/Add', payload)),
    {
      onSuccess: () => {
        refetch();
        setEditorData('');
        reset();
      }
    }
  );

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
    setValue('notificationAreaId', `${data?.notificationAreaId}`);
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
      await navigator.clipboard.writeText(textToCopy);
      setMailFormatVal(textToCopy);
      let insertIndex = editorData.length - 4;
      let modifiedString =
        editorData.slice(0, insertIndex) +
        textToCopy +
        editorData.slice(insertIndex);

      setEditorData(modifiedString);
      console.log(modifiedString);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };
  return (
    <Fragment>
      <PageTitle activeMenu="Email Template" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {!!emailTemplateUpdate?.id ? 'Update' : 'Create'} Email Template
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}>
                  <div className="row">
                    <div className="col-xl-12">
                      {/* notification area input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-notificationAreaId">
                          Notification Area
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-notificationAreaId"
                            name="notificationAreaId"
                            {...register('notificationAreaId')}
                            onChange={(e) =>
                              setNotificationAreaId(e.target.value)
                            }>
                            <option value={''} hidden>
                              Please select one
                            </option>
                            {notificationAreaData?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationAreaId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Receiver  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-receiverId">
                          Receiver
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-receiverId"
                            name="notificationReceiverId"
                            {...register('notificationReceiverId')}>
                            <option value={''} hidden>
                              Please select one
                            </option>
                            {notificationReceiverAreaData?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.notificationReceiverId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* email subject input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-name">
                          Subject
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-subject"
                            name="subject"
                            placeholder="Enter email subject"
                            maxLength={200}
                            {...register('subject')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.subject?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Body input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-3 col-form-label"
                          htmlFor="val-body">
                          Body
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-9">
                          <div className="pb-3">
                            {' '}
                            Format:
                            {notificationOptionData.length > 0 ? (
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

                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!emailId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={addEmailTemplateLoading}>
                              {addEmailTemplateLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateEmailTemplateLoading}>
                              {updateEmailTemplateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {emailId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                singleDataRefetch();
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setEmailTemplateUpdate({});
                              setEmailId('');
                              setEditorData('');
                              setNotificationAreaId('');
                            }}
                            className="btn btn-danger">
                            {emailId ? 'Cancel' : 'Reset'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex flex-wrap justify-content-between gap-2">
              <h4 className="card-title col-lg-8">Email Template List</h4>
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
