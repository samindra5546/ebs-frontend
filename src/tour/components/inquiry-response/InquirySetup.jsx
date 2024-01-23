import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import * as yup from 'yup';
import useTourUrlPagination from '../../hooks/useTourUrlPagination';
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import TourPageTitle from '../common/TourPageTitle';
import formatDate from '../common/dateFormatter';
import CustomDatePicker from '../hook-form-components/CustomDatePicker';
import InquiryHistoryListComponent from './InquiryHistoryListComponent';

const InquirySetup = () => {
  const typeaheadRef = useRef(null);
  const navigate = useNavigate();
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState(null);
  const [urlPath, setUrlPath] = useState('');
  const [inquiryNumber, setInquiryNumber] = useState('');
  const [isClosed, setIsClosed] = useState(false);
  const [latestResponseRow, setLatestResponseRow] = useState('');
  const inputFormRef = useRef(null);
  const [selectedInquiryHistory, setSelectedInquiryHistory] = useState({});

  //getting the state value from general inquiry list
  const location = useLocation();

  useEffect(() => {
    const stateData = location?.state;
    if (stateData) {
      setSelectedInquiryId(stateData?.selectedData);
      setSelectedInquiryNumber(stateData?.selectedinquiryNumber);
      setValue('tourInquiryId', stateData?.selectedData);
      setUrlPath(stateData?.path);
    }
  }, []);

  //STYLE
  const customReactSelectStyles = {
    control: (defaultStyles) => ({
      ...defaultStyles,
      padding: '0 !important',
      fontSize: '1rem',
      fontWeight: '400',
      lineHeight: '1.5',
      color: '#212529',
      backgroundColor: '#fff',
      border: '1px solid #9568ff !important',
      borderRadius: '0.625rem'
    })
  };

  //pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useTourUrlPagination();

  //location create schema
  const inquiryResponseSchema = yup
    .object({
      responseText: yup
        .string('Please enter a valid response text')
        .trim()
        .required('Response Text is required.'),
      nextReminderDate: yup.date().when('inquiryStatus', {
        is: 2 || '2',
        then: () =>
          yup
            .date()
            .min(new Date(), 'Next Reminder Date has to be upcoming days')
            .required('Date is required for Reminder status')
            .typeError('Put a valid next reminder date'),
        otherwise: () => yup.date().notRequired()
      })
    })
    .required();

  // Location submit form
  const {
    register,
    getValues,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(inquiryResponseSchema)
    // defaultValues: initialFormData,
  });

  // get all Inquiry ID's list
  const {
    isLoading: allLocationLoading,
    refetch: inquiryRefetch,
    data: allInquiryIdList
  } = useTourQuery(
    [`inquiry_list + ${inquiryNumber}`],
    `/tourInquiryResponses/inquiryNumber/list?inquiryNumber=${inquiryNumber}`
  );

  const inquiryOptionList = allInquiryIdList?.map((item) => ({
    label: item?.displayName,
    value: item?.id
  }));

  const handleInputChange = (inputValue) => {
    setInquiryNumber(inputValue);
    setValue('responseText', '');
    setValue('nextReminderDate', null);
  };

  // single inquiry Response By Id
  const {
    isLoading: inquiryResponseLoading,
    refetch: inquiryResponseRefetch,
    data: inquiryResponseByIdData
  } = useTourQuery(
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
  } = useTourQuery(
    ['inquiryHistoryListById', selectedInquiryId, page, size],
    `/tourInquiryResponses/inquiryId?inquiryId=${selectedInquiryId}`,
    {
      enabled: !!selectedInquiryId
    }
  );

  //submit response
  const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } =
    useTourPost('/tourInquiryResponses', {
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
    useTourPut(`/tourInquiryResponses/inquiryResponse/${latestResponseRow}`, {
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
    });

  const onSubmit = (data) => {
    if (data.inquiryStatus == 4) {
      setValue('nextReminderDate', moment(null));
    } else {
      const formattedNextReminderDate = moment
        .utc(data?.nextReminderDate || new Date())
        .local()
        .format('YYYY-MM-DDTHH:mm:ss.SSS');
      data.nextReminderDate = formattedNextReminderDate;
    }

    const formattedResponseDate = moment
      .utc(new Date())
      .local()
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

  return (
    <>
      <TourPageTitle
        activeMenu={'Package Inquiry Response'}
        motherMenu="Package"
        pageContent="Inquiry Setup"
      />

      <div className="px-2">
        <h2 className="">Package Inquiry Response</h2>
      </div>

      <Fragment>
        <div ref={inputFormRef} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Package Inquiry Info</h4>
                  {urlPath && (
                    <button
                      className="btn"
                      onClick={() => {
                        urlPath === 'generalInquiry'
                          ? navigate('/general-inquiry')
                          : urlPath === 'tourPackageInquiry'
                          ? navigate('/tour-package-inquiry')
                          : navigate('/inquiry-response');
                      }}
                      style={{ backgroundColor: '#EAE0FF', color: 'black' }}>
                      Back To List
                    </button>
                  )}
                </div>

                <div className="card-body">
                  <div className="form-validation">
                    <div className="row">
                      <div className="col-lg-12">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="inquiry_list"
                            className="col-lg-3 col-form-label">
                            Inquiry Id
                            <span className="text-danger ps-1">*</span>
                          </label>
                          <div className="col-lg-4">
                            <Select
                              placeholder={
                                selectedInquiryNumber
                                  ? selectedInquiryNumber
                                  : 'Select an Inquiry ID'
                              }
                              ref={typeaheadRef}
                              {...register('inquiry_list')}
                              options={
                                inquiryOptionList ? inquiryOptionList : []
                              }
                              onChange={(e) => {
                                setSelectedInquiryId(e.value);
                                setValue('tourInquiryId', e.value);
                                setIsClosed(false);
                                setLatestResponseRow('');
                              }}
                              onInputChange={handleInputChange}
                              styles={customReactSelectStyles}
                            />

                            {errors && (
                              <p className="text-danger m-0">
                                {errors?.inquiry_list?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      {selectedInquiryId && (
                        <>
                          <div className="col-xl-12">
                            <div className="form-group mb-1 row">
                              <label
                                htmlFor="requirement"
                                className="col-lg-3 col-form-label">
                                Inquiry Description
                              </label>
                              <div className="col-lg-8 pt-1">
                                <p
                                  type="text"
                                  {...register('requirement')}
                                  defaultValue={''}>
                                  {inquiryResponseByIdData?.requirement}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-12">
                            <div className="form-group mb-1 row">
                              <label
                                htmlFor="requirement"
                                className="col-lg-3 col-form-label">
                                Customer Name
                              </label>
                              <div className="col-lg-8 pt-1">
                                <p
                                  type="text"
                                  {...register('name')}
                                  defaultValue={''}>
                                  {inquiryResponseByIdData?.name}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-12">
                            <div className="row">
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="email">
                                    Customer Email
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description"
                                      {...register('email')}>
                                      {inquiryResponseByIdData?.email}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-12">
                            <div className="row">
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="inquiryNumber">
                                    Customer Phone
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description"
                                      {...register('inquiryNumber')}>
                                      {inquiryResponseByIdData?.mobileNumber}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-12">
                            <div className="row">
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="dateOfInquiry">
                                    Inquiry Date
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description"
                                      {...register('dateOfInquiry')}>
                                      {formatDate(
                                        inquiryResponseByIdData?.dateOfInquiry
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-xl-12">
                            <div className="row">
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="responseDate">
                                    Response Date
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description">
                                      {formatDate(
                                        inquiryResponseByIdData?.responseDate
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          {!isClosed && (
                            <div className="col-lg-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-3 row">
                                    <label
                                      className="col-md-4 col-lg-3 col-sm-6 col-form-label"
                                      htmlFor="responseText">
                                      Response Text
                                      <span className="text-danger ps-1">
                                        *
                                      </span>
                                    </label>
                                    <div className="col-lg-8">
                                      <input
                                        autoComplete="off"
                                        type="text"
                                        className="form-control border-light"
                                        placeholder="Enter Response"
                                        {...register('responseText')}
                                      />
                                      {errors && (
                                        <p className="text-danger m-0">
                                          {errors?.responseText?.message}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {watch('inquiryStatus') != 4 && (
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-3 row">
                                    <label
                                      htmlFor="nextReminderDate"
                                      className="col-lg-3 col-form-label">
                                      Next Reminder Date
                                      <span className="text-danger ps-1">
                                        *
                                      </span>
                                    </label>

                                    <div className="col-lg-4">
                                      <CustomDatePicker
                                        autoComplete="off"
                                        hideLabel
                                        id="nextReminderDate"
                                        name={'nextReminderDate'}
                                        control={control}
                                        min={moment(new Date())
                                          .add(1, 'days')
                                          .toDate()}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {!isClosed && (
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-3 row d-flex align-items-center">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="inquiryStatus">
                                      Status
                                    </label>
                                    <div className="col-lg-8">
                                      <Controller
                                        name="inquiryStatus"
                                        control={control}
                                        render={({
                                          field: { value, onChange }
                                        }) => (
                                          <div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                              <input
                                                className="form-check-input me-0"
                                                type="radio"
                                                checked={value === 2}
                                                onChange={() => {
                                                  onChange(2);
                                                }}
                                                id="inlineRadio1"
                                              />
                                              <label
                                                className="form-check-label"
                                                htmlFor="inlineRadio1">
                                                Reminder
                                              </label>
                                            </div>
                                            <div className="form-check form-check-inline cursor-pointer">
                                              <input
                                                className="form-check-input me-0"
                                                type="radio"
                                                checked={value === 4}
                                                onChange={() => {
                                                  onChange(4);
                                                }}
                                                id="inlineRadio2"
                                              />
                                              <label
                                                className="form-check-label"
                                                htmlFor="inlineRadio2">
                                                Close Inquiry
                                              </label>
                                            </div>
                                          </div>
                                        )}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {!isClosed && (
                            <div className="d-flex justify-content-end">
                              <div>
                                {!latestResponseRow ? (
                                  <button
                                    type="submit"
                                    style={{
                                      backgroundColor: '#362465',
                                      color: 'white',
                                      marginRight: '5px'
                                    }}
                                    className="btn">
                                    Save Response
                                  </button>
                                ) : (
                                  <button
                                    type="submit"
                                    style={{
                                      backgroundColor: '#362465',
                                      color: 'white',
                                      marginRight: '5px'
                                    }}
                                    className="btn">
                                    Update Response
                                  </button>
                                )}
                              </div>
                              <div className="border-primary">
                                <button
                                  type="button"
                                  style={{
                                    backgroundColor: '#FFFFFF',
                                    color: '#362465',
                                    border: '1px solid #777777',
                                    fontWeight: 'bold'
                                  }}
                                  onClick={() => {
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
                                          latestResponseRow:
                                            setLatestResponseRow('')
                                        });
                                  }}
                                  className="btn">
                                  RESET
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}{' '}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Fragment>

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
    </>
  );
};

export default InquirySetup;
