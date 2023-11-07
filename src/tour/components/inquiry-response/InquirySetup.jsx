import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'
import { yupResolver } from '@hookform/resolvers/yup'
import React, { Fragment, useEffect, useRef, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import * as yup from 'yup'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import mutationToaster from '../../../utils/mutationToaster'
import InquiryHistoryList from './InquiryHistoryList'
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient'
import formatDate from '../common/dateFormatter'
import useUrlPagination from '../../../hooks/useUrlPagination'
import { getCurrentDateTime } from '../../../utils/dateFormatter'
import { useLocation } from 'react-router-dom'
import Select from 'react-select'
import moment from 'moment'

const InquirySetup = () => {
  const typeaheadRef = useRef(null)
  const [selectedInquiryId, setSelectedInquiryId] = useState(null)
  const [selectedInquiryNumber, setSelectedInquiryNumber] = useState(null)
  const [responseStatusbyId, setResponseStatusbyId] = useState(true)
  const [inquiryNumber, setInquiryNumber] = useState('')
  const [isClosed, setIsClosed] = useState(false)
  const inputFormRef = useRef(null)
  const [selectedJourneyDate, setSelectedJourneyDate] = useState('')

  //getting the state value from general inquiry list
  const location = useLocation()
  const stateData = location?.state
  const serializedFunction = stateData?.function

  useEffect(() => {
    setSelectedInquiryId(stateData?.selectedData)
    setSelectedInquiryNumber(stateData?.selectedinquiryNumber)
    setValue('tourInquiryId', stateData?.selectedData)
  }, [])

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
  }

  //pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination()

  //location create schema
  const inquiryResponseSchema = yup
    .object({
      responseText: yup
        .string('Please enter a valid response text')
        .trim()
        .required('Response Text is required.'),
        nextReminderDate: yup.date().
          min(new Date(), 'Next Reminder Date has to be upcoming days')
        
      // inquiryStatus: yup.number('Please select a valid inquiry status'),
      // nextReminderDate: yup.date().when('inquiryStatus', {
      //   is: (inquiryStatus) => inquiryStatus != 5,
      //   then: yup
      //     .date()
      //     .min(new Date(), 'Next Reminder Date has to be upcoming days'),
      //   otherwise: yup.date().notRequired()
      // })
    })
    .required()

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
  })

  // get all Inquiry ID's list
  const {
    isLoading: allLocationLoading,
    refetch: inquiryRefetch,
    data: allInquiryIdList
  } = useTourQuery(
    [`inquiry_list + ${inquiryNumber}`],
    `/tourInquiryResponses/inquiryNumber/list?inquiryNumber=${inquiryNumber}`
  )

  const inquiryOptionList = allInquiryIdList?.map((item) => ({
    label: item?.displayName,
    value: item?.id
  }))

  const handleInputChange = (inputValue) => {
    setInquiryNumber(inputValue)
  }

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
        setValue('responseDate', data?.responseDate)
        data?.inquiryStatus != 5
          ? setValue('inquiryStatus', 2)
          : setValue('inquiryStatus', 5)

        setResponseStatusbyId(data?.inquiryStatus == 5)
        setIsClosed(false)
      }
    }
  )

  // TourinquiryResponseHistoryListById
  const {
    isLoading: tourInquiryResponseLoading,
    refetch: responseHistoryRefetch,
    data: inquiryHistoryListById
  } = useTourQuery(
    ['inquiryHistoryListById', selectedInquiryId, page, size],
    `/tourInquiryResponses/inquiryId?inquiryId=${selectedInquiryId}&pageNumber=${page}&pageSize=${size}`,
    {
      enabled: !!selectedInquiryId,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalElements)
      }
    }
  )

	//submit response
	const { mutate: inquiryResponseAdd, isLoading: inquiryResponseAddLoading } =
		useTourPost('/tourInquiryResponses', {
			onSuccess: () => {
				responseHistoryRefetch()
				setValue('responseText', '')
				setInquiryNumber(" ")
				// reset()
			}
		})

  const onSubmit = (data) => {
    const formattedNextReminderDate = moment
      .utc(data.nextReminderDate)
      .local()
      .format('YYYY-MM-DDTHH:mm:ss.SSS')
    data.nextReminderDate = formattedNextReminderDate
    const {
      responseText,
      responseDate,
      inquiryStatus,
      nextReminderDate,
      tourInquiryId
    } = data
    const newObject = {
      responseText,
      responseDate,
      inquiryStatus,
      nextReminderDate,
      tourInquiryId
    }
    inquiryResponseAdd(newObject)

    // If 'Close Inquiry' is selected, update the state variable
    if (data.inquiryStatus == '5') {
      setIsClosed(true)
    } else {
      setIsClosed(false)
    }

    serializedFunction()
  }

  return (
    <>
      <PageTitle
        activeMenu={'Package Inquiry Response'}
        motherMenu="Package"
        pageContent="Inquiry Setup"
      />

      <div className="px-2">
        <h3 className="">Package Inquiry Response</h3>
      </div>

      <Fragment>
        <div ref={inputFormRef} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Package Inquiry Info</h4>
                </div>

                <div className="card-body">
                  <div className="form-validation">
                    <div className="row">
                      <div className="col-xl-12">
                        <div className="form-group mb-3 row">
                          <label
                            htmlFor="inquiry_list"
                            className="col-md-4 col-lg-2 col-sm-6 col-form-label">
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
                                setSelectedInquiryId(e.value)
                                setValue('tourInquiryId', e.value)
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
                                className="col-lg-2 col-sm-6 col-form-label">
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
                                className="col-lg-2 col-sm-6 col-form-label">
                                Cusstomer Name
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
                              <div className="col-xl-6">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-4 col-form-label"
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
                              <div className="col-xl-6">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-4 col-form-label"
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
                              <div className="col-xl-6">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-4 col-form-label"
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
                              <div className="col-xl-6">
                                <div className="form-group mb-1 row">
                                  <label
                                    className="col-lg-4 col-form-label"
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
                          <div className="col-xl-12">
                            <div className="row">
                              <div className="col-xl-12">
                                <div className="form-group mb-3 row">
                                  <label
                                    className="col-md-4 col-lg-2 col-sm-6 col-form-label"
                                    htmlFor="responseText">
                                    Response Text
                                    <span className="text-danger ps-1">*</span>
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

                          {!responseStatusbyId && (
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-xl-6">
                                  <div className="form-group mb-3 row">
                                    <label
                                      htmlFor="nextReminderDate"
                                      className="col-lg-4 col-form-label">
                                      Next Reminder Date
                                    </label>

                                    <div className="col-lg-8">
                                      <Controller
                                        control={control}
                                        name="nextReminderDate"
                                        // defaultValue={moment(new Date()).format(
                                        //   'DD-MMM-YYYY'
                                        // )}
                                        render={({
                                          field,
                                          fieldState: { error }
                                        }) => (
                                          <DatePicker
                                            {...field}
                                            isClearable={false}
                                            selected={selectedJourneyDate}
                                            startDate={selectedJourneyDate}
                                            onChange={(date) => {
                                              setSelectedJourneyDate(date)
                                              setValue('nextReminderDate', date)
                                            }}
                                            wrapperClassName="d-block"
                                            className="form-control"
                                            placeholderText="Select Date"
                                            dateFormat="dd-MM-yyyy"
                                          />
                                        )}
                                      />
                                      {errors && (
                                        <p className="text-danger m-0">
                                          {errors?.nextReminderDate?.message}
                                        </p>
                                      )}
                                      {/* <Controller
                                        control={control}
                                        name="nextReminderDate"
                                        // defaultValue={getCurrentDateTime}
                                        render={({
                                          field,
                                          fieldState: { error }
                                        }) => (
                                          <>
                                            <input
                                              id="val-validFrom"
                                              type="datetime-local"
                                              // min={getCurrentDateTime}
                                              className="form-control"
                                              {...field}
                                            />
                                            {errors && (
                                              <p className="text-danger m-0">
                                                {
                                                  errors?.nextReminderDate
                                                    ?.message
                                                }
                                              </p>
                                            )}
                                          </>
                                        )}
                                      /> */}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {!isClosed && (
                            <div className="col-xl-12">
                              <div className="row">
                                <div className="col-xl-6">
                                  <div className="form-group mb-3 row d-flex align-items-center">
                                    <label
                                      className="col-lg-4 col-form-label"
                                      htmlFor="inquiryStatus">
                                      Status
                                    </label>
                                    <div
                                      onChange={() =>
                                        setResponseStatusbyId((state) => !state)
                                      }
                                      className="col-lg-8">
                                      <p className="d-inline-block mb-0 ">
                                        <input
                                          type="radio"
                                          checked={!responseStatusbyId}
                                          value={2}
                                          className=" align-middle"
                                          {...register('inquiryStatus', {
                                            valueAsNumber: true
                                          })}
                                        />
                                        <span className="px-2">Reminder</span>
                                      </p>
                                      <p className="d-inline-block mb-0 mx-3">
                                        <input
                                          checked={responseStatusbyId}
                                          type="radio"
                                          value={5}
                                          className="align-middle"
                                          {...register('inquiryStatus', {
                                            valueAsNumber: true
                                          })}
                                        />
                                        <span className="px-2">
                                          Close Inquiry
                                        </span>
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="d-flex justify-content-end">
                            <button
                              type="submit"
                              style={{
                                backgroundColor: '#362465',
                                marginRight: '5px'
                              }}
                              className="btn btn-success ">
                              Save Response
                            </button>
                          </div>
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

      <div className="px-2">
        <h3>Inquiry History List</h3>
      </div>

      <Fragment>
        <div className="card">
          <InquiryHistoryList
            dataLoading={false}
            data={inquiryHistoryListById}
            page={page}
            size={size}
          />
        </div>
      </Fragment>
    </>
  )
}

export default InquirySetup
