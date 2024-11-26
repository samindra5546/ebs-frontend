import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomDatePicker,
  CustomInput
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { dateFormatter } from '../../../utilities/dateFormatter';
import InquiryHistoryListComponent from './InquiryHistoryListComponent';
import FormLabel from '../../../shared/components/FormLabel';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';

const InquirySetup = () => {
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState('');
  const [urlPath, setUrlPath] = useState('');
  const [isClosed, setIsClosed] = useState(false);
  const [latestResponseRow, setLatestResponseRow] = useState('');
  const inputFormRef = useRef(null);
  const [selectedInquiryHistory, setSelectedInquiryHistory] = useState({});

  //getting the state value from general inquiry list
  const location = useLocation();
  const stateData = location?.state;

  useEffect(() => {
    if (stateData) {
      setSelectedInquiryId(stateData?.selectedData);
      setSelectedInquiryNumber(stateData?.selectedinquiryNumber);
      setValue('tourInquiryId', stateData?.selectedData);
      setUrlPath(stateData?.path);
    }
  }, []);

  //pagination
  const { page, size } = useUrlPagination();

  //location create schema
  const inquiryResponseSchema = yup
    .object({
      responseText: yup
        .string('Please enter a valid response text')
        .trim()
        .max(1000, 'Response text cannot be greater than 1000 character')
        .required('Response Text is required.'),
      nextReminderDate: yup.date().when('inquiryStatus', {
        is: 2 || '2',
        then: () =>
          yup
            .date()
            .required('Date is required for Reminder status')
            .typeError('Put a valid next reminder date'),
        otherwise: () => yup.date().notRequired()
      })
    })
    .required();

  // Location submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    control,
    watch,
    formState: { errors }
  } = useHookForm({
    schema: inquiryResponseSchema
    // defaultValues: initialFormData,
  });

  // get all Inquiry ID's list
  const {
    isLoading: allInquiryIdLoading,
    refetch: inquiryRefetch,
    data: allInquiryIdList
  } = useGetQuery(
    [`inquiry_list + ${selectedInquiryNumber}`],
    `/tourInquiryResponses/inquiryNumber/list?inquiryNumber=${selectedInquiryNumber}`,
    {
      select: (res) =>
        res.map((item) => ({ label: item?.displayName, value: item?.id })),
      onSuccess: (response) => {
        if (
          stateData &&
          stateData?.selectedinquiryNumber == selectedInquiryNumber
        ) {
          setValue(
            'inquiry_list',
            response?.find((i) => i.label === stateData?.selectedinquiryNumber)
          );
        }
      }
    }
  );

  const handleInputChange = (inputValue) => {
    setSelectedInquiryNumber(inputValue);
    setValue('responseText', '');
    setValue('nextReminderDate', null);
  };

  // single inquiry Response By Id
  const {
    isLoading: inquiryResponseLoading,
    refetch: inquiryResponseRefetch,
    data: inquiryResponseByIdData
  } = useGetQuery(
    ['inquiryResponseById', selectedInquiryId],
    `/tourInquiryResponses/tourInquiry?id=${selectedInquiryId}`,

    {
      enabled: !!selectedInquiryId,
      onSuccess: (data) => {
        setValue('responseDate', data?.responseDate);
        data?.inquiryStatus != 4
          ? setValue('inquiryStatus', 2)
          : setValue('inquiryStatus', 4);
      }
    }
  );

  // TourinquiryResponseHistoryListById
  const {
    isLoading: inquiryHistoryListLoading,
    refetch: responseHistoryRefetch,
    data: inquiryHistoryListById
  } = useGetQuery(
    ['inquiryHistoryListById', selectedInquiryId, page, size],
    `/tourInquiryResponses/inquiryId?inquiryId=${selectedInquiryId}`,
    {
      enabled: !!selectedInquiryId
    }
  );

  //submit response
  const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } =
    usePostMutation('/tourInquiryResponses', {
      onSuccess: () => {
        responseHistoryRefetch();
        setValue('responseText', '');
        setValue('nextReminderDate', null);
        // If 'Close Inquiry' is selected, update the state variable
        if (watch('inquiryStatus') == 4) {
          setIsClosed(true);
        } else {
          setIsClosed(false);
        }
      }
    });

  // updtae 1sr row history data
  const { mutate: responseUpdate, isLoading: responseUpdateLoading } =
    usePutMutation(
      `/tourInquiryResponses/inquiryResponse/${latestResponseRow}`,
      {
        onSuccess: () => {
          responseHistoryRefetch();
          setValue('responseText', '');
          setValue('nextReminderDate', null);
          setLatestResponseRow('');
          if (watch('inquiryStatus') == 4) {
            setIsClosed(true);
          } else {
            setIsClosed(false);
          }
        }
      }
    );

  const onSubmit = (data) => {
    if (data.inquiryStatus == 4) {
      data.nextReminderDate = null;
    } else {
      const formattedNextReminderDate = moment
        .utc(data?.nextReminderDate || new Date())
        .format('YYYY-MM-DDTHH:mm:ss.SSS');
      data.nextReminderDate = formattedNextReminderDate;
    }

    const formattedResponseDate = moment
      .utc(new Date())
      .format('YYYY-MM-DDTHH:mm:ss.SSS');
    data.responseDate = formattedResponseDate;

    const newObject = {
      ...data,
      tourInquiryId: selectedInquiryId
    };
    {
      !latestResponseRow
        ? inquiryResponseAdd(newObject)
        : responseUpdate(newObject);
    }
  };

  const handleInquiryIdChange = (el) => {
    setValue('inquiry_list', el);
    setIsClosed(false);
    setLatestResponseRow('');
    if (el == null) {
      setSelectedInquiryId(null);
    } else {
      setSelectedInquiryId(el.value);
    }
  };

  return (
    <>
      <PageTitle
        activeMenu={'Package Inquiry Response'}
        motherMenu="Package"
        pageContent="Inquiry Setup"
      />

      <Fragment>
        <div ref={inputFormRef} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            {urlPath && (
              <CreateOrBackToList
                path={
                  urlPath === 'generalInquiry'
                    ? '/general-inquiry'
                    : urlPath === 'tourPackageInquiry'
                      ? '/tour-package-inquiry'
                      : '/inquiry-response'
                }
                type="list"
              />
            )}
            <div className="col-lg-12">
              <div className="card card-body">
                <div className="form-validation">
                  <div className="form-group row">
                    <div className="col-lg-3">
                      <FormLabel
                        id="inquiry_list"
                        required
                        title="Inquiry ID"
                      />
                    </div>

                    <div className="col-lg-4">
                      <CustomAdvanceSelect
                        hideLabel
                        placeholder={'Select an Inquiry ID'}
                        // defaultValue={selectedInquiryNumber}
                        control={control}
                        name="inquiry_list"
                        options={allInquiryIdList ? allInquiryIdList : []}
                        label="Inquiry Id"
                        onChange={handleInquiryIdChange}
                        isRequired
                        isLabelCenter
                        onSearch={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {!selectedInquiryId ? (
            <div className="card alert alert-warning" role="alert">
              <p className="m-0">
                Provide <strong>Inquiry ID</strong> to get response
              </p>
            </div>
          ) : (
            <>
              <div className="card  card-body  mt-3">
                <AppCardHeader
                  className=" card-body pb-2 mb-3 pt-0 px-0"
                  title="Inquiry Response"
                />

                <div className="col-xl-12 form-group mb-1 row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel
                      xl
                      title="Inquiry Description"
                      id="requirement"
                    />
                  </div>
                  <div className="col-lg-8 pt-1">
                    <p
                      type="text"
                      {...register('requirement')}
                      defaultValue={''}>
                      {inquiryResponseByIdData?.requirement}
                    </p>
                  </div>
                </div>

                <div className="col-xl-12 form-group mb-1 row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel xl title="Customer Name" id="name" />
                  </div>
                  <div className="col-lg-8 pt-1">
                    <p type="text" {...register('name')} defaultValue={''}>
                      {inquiryResponseByIdData?.name}
                    </p>
                  </div>
                </div>

                <div className="col-lg-12 form-group  row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel xl title="Customer Email" id="email" />
                  </div>
                  <div className="col-lg-8 pt-1 ">
                    <p
                      type="text"
                      placeholder="Enter description"
                      {...register('email')}>
                      {inquiryResponseByIdData?.email}
                    </p>
                  </div>
                </div>

                <div className="col-lg-12 form-group row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel xl title="Customer Phone" id="inquiryNumber" />
                  </div>

                  <div className="col-lg-8 pt-1">
                    <p
                      type="text"
                      placeholder="Enter description"
                      {...register('inquiryNumber')}>
                      {inquiryResponseByIdData?.mobileNumber}
                    </p>
                  </div>
                </div>

                <div className="col-lg-12 form-group mb-1 row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel xl title="Inquiry Date" id="dateOfInquiry" />
                  </div>
                  <div className="col-lg-8 pt-1">
                    <p
                      type="text"
                      placeholder="Enter description"
                      {...register('dateOfInquiry')}>
                      {dateFormatter(inquiryResponseByIdData?.dateOfInquiry)}
                    </p>
                  </div>
                </div>

                <div className="col-lg-12 form-group mb-1 row">
                  <div className="col-lg-3 col-form-label">
                    <FormLabel xl title="Response Date" id="responseDate" />
                  </div>

                  <div className="col-lg-8 pt-1">
                    <p type="text" placeholder="Enter description">
                      {dateFormatter(inquiryResponseByIdData?.responseDate)}
                    </p>
                  </div>
                </div>
                {watch('inquiryStatus') != 4 && (
                  <div className="col-lg-12 form-group mb-3 row">
                    <div className="col-lg-3 col-form-label">
                      <FormLabel xl required title="Next Reminder Date" />
                    </div>

                    <div className="col-lg-4">
                      <CustomDatePicker
                        autoComplete="off"
                        hideLabel
                        id="nextReminderDate"
                        name={'nextReminderDate'}
                        control={control}
                        min={moment(new Date()).toDate()}
                      />
                    </div>
                  </div>
                )}
                {!isClosed && (
                  <div className="col-lg-12 form-group mb-3 row">
                    <div className="col-lg-3">
                      <FormLabel
                        id="responseText"
                        required
                        title="Response Text"
                        xl
                      />
                    </div>
                    <div className="col-lg-4">
                      <CustomInput
                        hideLabel
                        label="Response Text"
                        placeholder="Enter Response"
                        control={control}
                        name="responseText"
                        isMultiline
                        conditions={{ rows: 3 }}
                      />
                    </div>
                  </div>
                )}

                {!isClosed && (
                  <div className="col-lg-12 form-group mb-3 row d-flex align-items-center">
                    <div className="col-lg-3 ">
                      <FormLabel xl title="Status" />
                    </div>
                    <div className="col-lg-8">
                      <CustomCheck
                        control={control}
                        name="inquiryStatus"
                        hideLabel
                        type="radio"
                        defaultValue={true}
                        options={[
                          { label: 'Reminder', value: 2 },
                          { label: 'Close Inquiry', value: 4 }
                        ]}
                        inlineLabel
                      />
                    </div>
                  </div>
                )}

                {!isClosed && (
                  <div className="d-flex justify-content-end">
                    <CustomSubmit
                      isUpdateMood={latestResponseRow}
                      isLoading={
                        inquiryResponseAddLoading || responseUpdateLoading
                      }
                      isCancelButton={false}
                      false
                      onReset={() => {
                        latestResponseRow
                          ? reset({
                              responseText:
                                selectedInquiryHistory?.responseText,
                              nextReminderDate:
                                selectedInquiryHistory?.nextReminderDate,
                              inquiryStatus:
                                selectedInquiryHistory?.inquiryStatus
                            })
                          : reset({
                              responseText: '',
                              nextReminderDate: null,
                              inquiryStatus: 2,
                              latestResponseRow: setLatestResponseRow('')
                            });
                      }}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </form>
        <Fragment>
          <div>
            <InquiryHistoryListComponent
              dataLoading={inquiryHistoryListLoading}
              data={inquiryHistoryListById}
              setLatestResponseRow={setLatestResponseRow}
              setValue={setValue}
              setSelectedInquiryHistory={setSelectedInquiryHistory}
            />
          </div>
        </Fragment>
      </Fragment>
    </>
  );
};

export default InquirySetup;
