import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { Controller, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import * as yup from 'yup';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import formatDate from '../../../tour/components/common/dateFormatter';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';
import useTourUrlPagination from '../../../tour/hooks/useTourUrlPagination';
import {
  useVisaPost,
  useVisaPut,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import InquiryHistoryListComponent from './InquiryHistoryListComponent';

const InquirySetup = () => {
  const typeaheadRef = useRef(null);
  const navigate = useNavigate();
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState(null);
  const [urlPath, setUrlPath] = useState('');
  const [inquiryNumber, setInquiryNumber] = useState('');
  const [isClosed, setIsClosed] = useState(false);
  const [firstResHistory, setFirstResHistory] = useState('');
  const inputFormRef = useRef(null);

  //getting the state value from general inquiry list
  const location = useLocation();

  useEffect(() => {
    const stateData = location?.state;
    if (stateData) {
      setSelectedInquiryId(stateData?.selectedData);
      setSelectedInquiryNumber(stateData?.selectedinquiryNumber);
      setValue('visaServiceInquiryId', stateData?.selectedData);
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
    isLoading: allInquiryIdListLoading,
    refetch: allInquiryIdListRefetch,
    data: allInquiryIdList
  } = useVisaQuery(
    [`inquiry_list + ${inquiryNumber}`],
    `/visaInquiryResponse/inquiryNumber/list?inquiryNumber=${inquiryNumber}`
  );

  const inquiryOptionList = allInquiryIdList?.map((item) => ({
    label: item?.displayName,
    value: item?.id
  }));

  const handleInputChange = (inputValue) => {
    setInquiryNumber(inputValue);
  };

  // single inquiry Response By Id
  const {
    isLoading: inquiryResponseLoading,
    refetch: inquiryResponseRefetch,
    data: inquiryResponseByIdData
  } = useVisaQuery(
    ['inquiryResponseById', selectedInquiryId],
    `/visaInquiryResponse/visaInquiry?id=${selectedInquiryId}`,

    {
      enabled: !!selectedInquiryId,
      onSuccess: (data) => {
        setValue('responseDate', data?.responseDate);
        data?.inquiryStatus != 5
          ? setValue('inquiryStatus', 2)
          : setValue('inquiryStatus', 5);
      }
    }
  );

  // visainquiryResponseHistoryListById
  const {
    isLoading: inquiryHistoryListLoading,
    refetch: responseHistoryRefetch,
    data: inquiryHistoryListById
  } = useVisaQuery(
    ['inquiryHistoryListById', selectedInquiryId, page, size],
    `/visaInquiryResponse/inquiryId?inquiryId=${selectedInquiryId}&pageNumber=${page}&pageSize=${size}`,
    {
      enabled: !!selectedInquiryId
    }
  );

  //submit response
  const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } =
    useVisaPost('/visaInquiryResponse', {
      onSuccess: () => {
        responseHistoryRefetch();
        setValue('responseText', '');
        // If 'Close Inquiry' is selected, update the state variable
        if (watch('inquiryStatus') == 5) {
          setIsClosed(true);
        } else {
          setIsClosed(false);
        }
      }
    });

  // updtae 1sr row history data
  const { mutate: responseUpdate, isLoading: responseUpdateLoading } =
    useVisaPut(`/visaInquiryResponse/${firstResHistory}`, {
      onSuccess: () => {
        responseHistoryRefetch();
        setValue('responseText', '');
        // If 'Close Inquiry' is selected, update the state variable
        if (watch('inquiryStatus') == 5) {
          setIsClosed(true);
        } else {
          setIsClosed(false);
        }
      }
    });

  const onSubmit = (data) => {
    const formattedNextReminderDate = moment
      .utc(data?.nextReminderDate || new Date())
      .local()
      .format('YYYY-MM-DDTHH:mm:ss.SSS');
    data.nextReminderDate = formattedNextReminderDate;
    const {
      responseText,
      responseDate,
      inquiryStatus,
      nextReminderDate,
      visaServiceInquiryId
    } = data;
    const newObject = {
      responseText,
      responseDate,
      inquiryStatus,
      nextReminderDate,
      visaServiceInquiryId
    };
    {
      !firstResHistory
        ? inquiryResponseAdd(newObject)
        : responseUpdate(newObject);
    }
  };


  return (
    <>
      <TourPageTitle
        activeMenu={'Visa Inquiry Request Response'}
        motherMenu="Visa Service"
        pageContent="Inquiry Setup"
      />

      <div className="mt-2 mb-4">
        <h1 className="fw-bold fs-32" style={{ color: '#362465' }}>
          Visa Inquiry Request Response
        </h1>
      </div>

      <Fragment>
        <div ref={inputFormRef} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Visa Service Inquiry Info</h4>
                  {urlPath && (
                    <button
                      className="btn"
                      onClick={() => {
                        urlPath === 'visa-inquiry-list'
                          ? navigate('/visa-inquiry-list')
                          : navigate('/inquiry-response-visa');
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
                            Request Id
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
                              {...register('request_list')}
                              options={
                                inquiryOptionList ? inquiryOptionList : []
                              }
                              onChange={(e) => {
                                setSelectedInquiryId(e.value);
                                setValue('visaServiceInquiryId', e.value);
                                setIsClosed(false);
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

                      <>
                        {selectedInquiryId && (
                          <>
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-lg-12">
                                  <div className="form-group mb-1 row">
                                    <label
                                      className="col-lg-3 col-form-label"
                                      htmlFor="responseDate">
                                      Request Date
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData &&
                                          formatDate(
                                            inquiryResponseByIdData?.dateOfInquiry
                                          )}
                                      </p>
                                    </div>
                                  </div>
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
                                    {inquiryResponseByIdData?.contactName}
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
                              {/* <div className="row"> */}
                              <div className="col-lg-12">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-3 col-form-label"
                                    htmlFor="inquiryNumber">
                                    Customer Phone No
                                  </label>
                                  <div className="col-lg-8 pt-1">
                                    <p
                                      type="text"
                                      placeholder="Enter description"
                                      {...register('inquiryNumber')}>
                                      {inquiryResponseByIdData?.phoneNumber}
                                    </p>
                                  </div>
                                  {/* </div> */}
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
                                        {inquiryResponseByIdData &&
                                          formatDate(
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
                                      Destination Country
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.destinationCountry
                                        }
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
                                      Visa Type
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData?.visaType}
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
                                      Preffered Journey Date
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {inquiryResponseByIdData &&
                                          formatDate(
                                            inquiryResponseByIdData?.departureDate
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
                                      Number of Travelers
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.noOfTravellers
                                        }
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
                                      Message from Customers
                                    </label>
                                    <div className="col-lg-8 pt-1">
                                      <p
                                        type="text"
                                        placeholder="Enter description">
                                        {
                                          inquiryResponseByIdData?.inquiryMessage
                                        }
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
                                        {inquiryResponseByIdData &&
                                          formatDate(
                                            inquiryResponseByIdData?.responseDate
                                          )}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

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

                            {watch('inquiryStatus') != 5 && (
                              <div className="col-xl-12">
                                <div className="row">
                                  <div className="col-lg-12">
                                    <div className="form-group mb-3 row">
                                      <label
                                        htmlFor="nextReminderDate"
                                        className="col-lg-3 col-form-label">
                                        Next Reminder Date
                                      </label>

                                      <div className="col-lg-4">
                                        <CustomDatePicker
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
                                                  checked={value === 5}
                                                  onChange={() => {
                                                    onChange(5);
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
                              <div className="d-flex justify-content-end align-items-center">
                                <div>
                                  {!firstResHistory ? (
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
                                    style={{
                                      backgroundColor: '#FFFFFF',
                                      color: '#362465',
                                      border: '1px solid #777777',
                                      fontWeight: 'bold'
                                    }}
                                    onClick={() => {
                                      reset({
                                        responseText: '',
                                        nextReminderDate: '',
                                        inquiryStatus: 2
                                      });
                                    }}
                                    className="btn">
                                    RESET
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Fragment>

      {!inquiryHistoryListLoading && (
        <div className="px-2">
          <h3>Inquiry History List</h3>
        </div>
      )}

      <Fragment>
        <div className="">
          <InquiryHistoryListComponent
            firstResHistory={firstResHistory}
            setFirstResHistory={setFirstResHistory}
            setValue={setValue}
            dataLoading={inquiryHistoryListLoading}
            data={inquiryHistoryListById}
          />
        </div>
      </Fragment>
    </>
  );
};

export default InquirySetup;
