import React, { Fragment, useEffect, useRef, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'

import { AppInput } from '../../../admin/Components/Common/FormComponents/AppInput'
import { DevTool } from '@hookform/devtools'
import {
  AppDateInput,
  AppSelect,
  AppSwitch
} from '../../../admin/Components/Common/FormComponents'
import { childAges, refundPolicyNames } from './mockData/mockData'
import { TourSmallTextDisplay } from './tour-small-text-display.component'
import { TourSmallInput } from './tour-small-input.component'
import {
  getAdultsArray,
  getChildrenArray,
  getPackageBookingForm,
  setPackageBookingForm
} from './package-booking-form-state'
import { Controller, useWatch } from 'react-hook-form'
import { TourSmallCounter } from './tour-small-counter.component'
import {
  useTourPost,
  useTourPut,
  useTourQuery
} from '../../tour-api/tourQueryClient'
import { useDebounce } from '../../hooks/useDebounce'
import { useSearchParams } from 'react-router-dom'
import { AppSelectControlled } from '../common/app-select-controlled.component'
import { dateFormatter } from '../../../utils/dateFormatter'
import { AppTextarea } from '../common/app-textarea.component'
import { SearchableCreatableSelect } from '../common/searchable-creatable-select.component'
import {
  SearchableSelect,
  reactSelectStyles
} from '../common/searchable-select.component'
import Select from 'react-select'

// TODO - Add this component to the navigation menu
// TODO - Add a "Back to List View" button to the top right

const PackageBooking = () => {
  // This state is used to store the whole booking form data
  // This data will be used to populate the form when doing update refill, after resetting the form in the update mode
  const [bookingFormState, setBookingFormState] = useState({})

  const [searchParams, setSearchParams] = useSearchParams()

  const inquiryId = searchParams.get('inquiryId')
  const bookingId = searchParams.get('bookingId')

  const [tourInquirySearchTerm, setTourInquirySearchTerm] = useState('')
  const [tourBookingSearchTerm, setTourBookingSearchTerm] = useState('')

  const debouncedTourInquirySearchTerm = useDebounce(tourInquirySearchTerm, 500)
  const debouncedTourBookingSearchTerm = useDebounce(tourBookingSearchTerm, 500)

  const inputFormRef = useRef(null)
  const {
    control,
    handleSubmit,
    reset: resetForm,
    setValue,
    setFocus,
    register,
    getValues,
    formState: { errors }
  } = getPackageBookingForm()

  const {
    fields: adults,
    append: appendAdult,
    remove: removeAdult
  } = getAdultsArray(control)
  const {
    fields: children,
    append: appendChild,
    remove: removeChild
  } = getChildrenArray(control)

  const onSubmit = handleSubmit((data) => {
    console.log(data)
  })

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false)
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] =
    useState(true)
  const formWatch = useWatch({ control })

  // this uses client-side react-select component search
  const [packageDropdown, setPackageDropdown] = useState([])
  useTourQuery(['tour-packages'], '/tourPackages/packagesForInquiry', {
    onSuccess: (data) => {
      const arr = data?.map((tourPackage) => ({
        label: tourPackage?.packageNameCode,
        value: tourPackage?.packageId
      }))
      setPackageDropdown(arr)
    }
  })

  // this uses debounced react-select server-side search
  const [tourInquiryDropdown, setTourInquiryDropdown] = useState([])
  const { isSuccess: inquiryDropdownFetchSuccess } = useTourQuery(
    ['tour-inquiries', debouncedTourInquirySearchTerm],
    `/tourInquiryResponses/inquiryNumber/list${
      debouncedTourInquirySearchTerm &&
      `?inquiryNumber=${debouncedTourInquirySearchTerm}`
    }`,
    {
      onSuccess: (data) => {
        const arr = data?.map((tourInquiry) => ({
          label: tourInquiry?.displayName || tourInquiry?.name,
          value: tourInquiry?.id
        }))
        setTourInquiryDropdown(arr)
      }
    }
  )

  // this uses debounced react-select server-side search
  const [bookingDropdown, setBookingDropdown] = useState([])
  const { isSuccess: bookingDropdownFetchSuccess } = useTourQuery(
    ['tour-bookings', debouncedTourBookingSearchTerm],
    `/tourBookings/bookingNumber/list${
      debouncedTourBookingSearchTerm &&
      `?bookingNumber=${debouncedTourBookingSearchTerm}`
    }`,
    {
      onSuccess: (data) => {
        const arr = data?.map((booking) => ({
          label: booking?.displayName || booking?.name,
          value: booking?.id
        }))
        setBookingDropdown(arr)
      }
    }
  )

  // sets value to the bookingId or inquiryId input field
  // when finds these data in the query parameter
  useEffect(() => {
    bookingId && setValue('bookingId', parseInt(bookingId))
    inquiryId && setValue('inquiryId', parseInt(inquiryId))
  }, [bookingId, inquiryId])

  // this is invoked by query parameter "inquiryId"
  // fetches booking data by inquiry id
  // this response data has to be the same format as fetched by bookingId
  const [selectedChildPolicies, setSelectedChildPolicies] = useState([])
  useTourQuery(
    ['booking-form-data', inquiryId],
    `/tourInquiries/${inquiryId}`,
    {
      onSuccess: (data) => {
        setBookingFormState(data)
        setPackageBookingForm(data, setValue)

        // received inquiryId and bookingId may not always be present in the dropdowns
        // so appending the data to the dropdown and setting it in the form
        if (data?.bookingNumber && data?.tourBookingId) {
          const receivedBooking = {
            label: data?.bookingNumber,
            value: data?.tourBookingId
          }
          setBookingDropdown((prev) => [...prev, receivedBooking])
          setValue('bookingId', data?.tourBookingId)
        }
        if (data?.inquiryNumber && data?.tourInquiryId) {
          const receivedInquiry = {
            label: data?.inquiryNumber,
            value: data?.tourInquiryId
          }
          console.log(
            '📢[package-booking.component.jsx:172]: receivedInquiry: ',
            receivedInquiry
          )
          setTourInquiryDropdown((prev) => [...prev, receivedInquiry])
          setValue('inquiryId', data?.tourInquiryId)
        }

        // populating the child policy dropdown
        const selectedChildPoliciesFormatted = data?.childPolicies?.map(
          (policy) => ({
            label: policy?.policyTitle,
            value: policy?.id
          })
        )
        setSelectedChildPolicies(selectedChildPoliciesFormatted) // this populates the default value
        setChildPolicyDropdownResetFlag((prev) => !prev) // this re-renders the select component
      },
      onError: () => {
        resetForm()
        setBookingFormState({})
        setBookingDropdownResetFlag((prev) => !prev)
      },
      enabled: !!inquiryId
    }
  )

  // this is invoked by query parameter "bookingId"
  // fetches booking data by booking id
  // this response data has to be the same format as fetched by inquiryId
  useTourQuery(['booking-form-data', bookingId], `/tourBookings/${bookingId}`, {
    onSuccess: (data) => {
      setBookingFormState(data)
      setPackageBookingForm(data, setValue)

      // received inquiryId and bookingId may not always be present in the dropdowns
      // so appending the data to the dropdown and setting it in the form
      if (data?.bookingNumber && data?.bookingId) {
        const receivedBooking = {
          label: data?.bookingNumber,
          value: data?.bookingId
        }
        setBookingDropdown((prev) => [...prev, receivedBooking])
        setValue('bookingId', data?.bookingId)
      }
      if (data?.inquiryNumber && data?.tourInquiryId) {
        const receivedInquiry = {
          label: data?.inquiryNumber,
          value: data?.tourInquiryId
        }
        setTourInquiryDropdown((prev) => [...prev, receivedInquiry])
        setValue('inquiryId', data?.tourInquiryId)
      }

      // populating the child policy dropdown
      const selectedChildPoliciesFormatted = data?.childPolicies?.map(
        (policy) => ({
          label: policy?.policyTitle,
          value: policy?.id
        })
      )
      setSelectedChildPolicies(selectedChildPoliciesFormatted) // this populates the default value
      setChildPolicyDropdownResetFlag((prev) => !prev) // this re-renders the select component
    },
    onError: () => {
      resetForm()
      setBookingFormState({})
      setInquiryDropdownResetFlag((prev) => !prev)
    },
    enabled: !!bookingId
  })

  // package booking post
  // TODO - for now, the request path is set wrong intentionally to avoid posting wrong data
  // now it's /tourBook, but have to make it /tourBookings
  const { mutate: tourPostMutate, isLoading: tourPostLoading } = useTourPost(
    ['booking-post-data'],
    `/tourBook`,
    {
      onSuccess: (data) => {
        console.log('📢[package-booking.component.jsx:156]: data: ', data)
      }
    }
  )

  // package booking put
  // TODO - for now, the request path is set wrong intentionally to avoid posting wrong data
  // now it's /tourBook, but have to make it /tourBookings
  const { mutate: tourPutMutate, isLoading: tourPutLoading } = useTourPut(
    ['booking-put-data'],
    `/tourBook`,
    {
      onSuccess: (data) => {
        console.log('📢[package-booking.component.jsx:168]: data: ', data)
      }
    }
  )

  // this uses client-side react-select component search
  const [locations, setLocations] = useState([])
  useTourQuery(['locations'], `/locations?pageNumber=1&pageSize=1000000`, {
    onSuccess: (data) => {
      const arr = data?.content?.map((location) => ({
        label: location?.locationName,
        value: location.id
      }))
      setLocations(arr)
    }
  })

  // data for tour directions
  const [tourDirections, setTourDirections] = useState([])
  useTourQuery(['tour-directions'], `/tourPackages/tourDirections`, {
    onSuccess: (data) => {
      const arr = data?.map((location) => ({
        id: location.name,
        name: location?.value
      }))
      setTourDirections(arr)
    }
  })

  // data for travel modes
  const [travelModes, setTravelModes] = useState([])
  useTourQuery(['travel-modes'], `/tourPackages/travelModes`, {
    onSuccess: (data) => {
      const arr = data?.map((location) => ({
        id: location.name,
        name: location?.value
      }))
      setTravelModes(arr)
    }
  })

  // data for travel modes
  const [packageModes, setPackageModes] = useState([])
  useTourQuery(['package-modes'], `/tourPackages/packageModes`, {
    onSuccess: (data) => {
      const arr = data?.map((location) => ({
        id: location.name,
        name: location?.value
      }))
      setPackageModes(arr)
    }
  })

  // data for child policy dropdown
  const [childPolicyDropdown, setChildPolicyDropdown] = useState([])
  useTourQuery(['child-policies'], '/childPolicies/active-all', {
    onSuccess: (data) => {
      const childPoliciesFormatted = data?.map((policy) => ({
        label: policy?.policyTitle,
        value: policy?.id
      }))
      setChildPolicyDropdown(childPoliciesFormatted)
    }
  })

  // whenever an adult or child is added, noOfTravelers gets updated
  useEffect(() => {
    setValue(
      'noOfTravelers',
      formWatch?.adultInformation?.length + formWatch?.childInformation?.length
    )
  }, [formWatch?.adultInformation?.length, formWatch?.childInformation?.length])

  const [discountDisplayType, setDiscountDisplayType] = useState(1)

  // Reset Handlers

  const [updateMode, setUpdateMode] = useState(false)

  const resetHandlerForAddMode = () => {
    resetForm()
    setBookingDropdownResetFlag((prev) => !prev)
    setInquiryDropdownResetFlag((prev) => !prev)
  }

  const resetHandlerForUpdateMode = () => {
    setPackageBookingForm(bookingFormState)
  }

  const cancelHandlerForUpdateMode = () => {
    setUpdateMode(false)
    resetForm()
    setBookingDropdownResetFlag((prev) => !prev)
    setInquiryDropdownResetFlag((prev) => !prev)
  }

  // Reset the react-select dropdown
  const [inquiryDropdownResetFlag, setInquiryDropdownResetFlag] = useState(true)
  const [bookingDropdownResetFlag, setBookingDropdownResetFlag] = useState(true)
  const [childPolicyDropdownResetFlag, setChildPolicyDropdownResetFlag] =
    useState(true)

  return (
    <div>
      <PageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      <div className="d-flex justify-content-between my-4">
        <h4 className="fs-2">Package Booking</h4>
        {/* TODO - enable back to list view */}
        <button className="btn btn-primary">Back to List View</button>
      </div>

      <form onSubmit={onSubmit}>
        {/* Section 1 */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Search Info</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  {/* TODO - inquiry name with inquiryID may not be populated */}
                  {/* In that case, need an api to fetch that particular inquiry data */}
                  <SearchableSelect
                    key={'inquiry_dropdown' + inquiryDropdownResetFlag}
                    fieldName="inquiryId"
                    label="Inquiry ID"
                    items={tourInquiryDropdown}
                    onChange={(val) => {
                      setSearchParams((params) => {
                        params.delete('bookingId')
                        params.set('inquiryId', val.value)
                        return params
                      })
                    }}
                    onInputChange={(val) => {
                      setTourInquirySearchTerm(val)
                    }}
                    control={control}
                  />

                  {/* <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label" htmlFor="inquiryId">
                      Inquiry ID
                    </label>

                    <div className="col-lg-6">
                      <Controller
                        control={control}
                        name="inquiryId"
                        render={({ field: { onChange, name, onBlur, ref, value }, fieldState }) => (
                          <>
                            <Select
                              inputId="inquiryId"
                              value={tourInquiryDropdown.find((c) => c.value === value)}
                              options={tourInquiryDropdown}
                              ref={ref}
                              onInputChange={(val) => {
                                setTourInquirySearchTerm(val)
                              }}
                              onChange={(val) => {
                                // console.log('Value Changed!')
                                // console.log('📢[package-booking.component.jsx:182]: val.value: ', val.value)
                                onChange(val.value)
                              }}
                              name={name}
                              onBlur={onBlur}
                              styles={reactSelectStyles}
                              components={{
                                IndicatorSeparator: () => null
                              }}
                            />
                            {fieldState?.error && <p className="text-danger m-0">{fieldState?.error?.message}</p>}
                          </>
                        )}
                      />
                    </div>
                  </div> */}
                </div>
                <div className="col-xl-6">
                  <SearchableSelect
                    key={'booking_dropdown' + bookingDropdownResetFlag}
                    fieldName="bookingId"
                    label="Booking ID"
                    items={bookingDropdown}
                    onChange={(val) => {
                      setSearchParams((params) => {
                        params.delete('inquiryId')
                        params.set('bookingId', val.value)
                        return params
                      })
                    }}
                    onInputChange={(val) => {
                      setTourBookingSearchTerm(val)
                    }}
                    control={control}
                  />

                  {/* <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label" htmlFor="bookingId">
                      Booking ID
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        control={control}
                        name="bookingId"
                        render={({ field: { onChange, onBlur, ref, value } }) => (
                          <Select
                            inputId="bookingId"
                            value={bookingDropdown.find((c) => c.value === value)}
                            options={bookingDropdown}
                            ref={ref}
                            onInputChange={(val) => {
                              setTourBookingSearchTerm(val)
                            }}
                            onChange={(val) => onChange(val.value)}
                            onBlur={onBlur}
                            styles={reactSelectStyles}
                            components={{
                              IndicatorSeparator: () => null
                            }}
                          />
                        )}
                      />
                      {errors && <p className="text-danger m-0">{errors?.['bookingId']?.message}</p>}
                    </div>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Booking Customer Info</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <AppInput
                    isRequired
                    name="bookingName"
                    label="Booking Name"
                    placeholder="Name here"
                    register={register}
                    errors={errors}
                  />
                  <AppInput
                    isRequired
                    name="bookingEmail"
                    label="Booking Email"
                    placeholder="Email here"
                    register={register}
                    errors={errors}
                  />
                  <AppInput
                    isRequired
                    name="invoiceAddress"
                    label="Invoice Address"
                    placeholder="Invoice address here"
                    register={register}
                    errors={errors}
                  />
                </div>
                <div className="col-xl-6">
                  <AppDateInput
                    isRequired
                    name="bookingDate"
                    label="Booking Date"
                    register={register}
                    errors={errors}
                  />
                  <AppInput
                    isRequired
                    name="mobileNumber"
                    label="Mobile Number"
                    placeholder="Mobile number here"
                    register={register}
                    errors={errors}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Booking Information</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <SearchableCreatableSelect
                    fieldName="tourCode"
                    label="Tour Code"
                    items={packageDropdown}
                    control={control}
                  />

                  {/* <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label" htmlFor="tourCode">
                      Tour Code
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        control={control}
                        name="tourCode"
                        render={({ field: { onChange, name, onBlur, ref, value }, fieldState }) => (
                          <>
                            <CreatableSelect
                              inputId="tourCode"
                              value={packageDropdown.find((c) => c.value === value)}
                              options={packageDropdown}
                              ref={ref}
                              onChange={(val) => onChange(val.value)}
                              name={name}
                              onBlur={onBlur}
                              styles={reactSelectStyles}
                              components={{
                                IndicatorSeparator: () => null
                              }}
                            />
                            {fieldState?.error && <p className="text-danger m-0">{fieldState?.error?.message}</p>}
                          </>
                        )}
                      />
                    </div>
                  </div> */}

                  <SearchableCreatableSelect
                    fieldName="tourLocation"
                    label="Tour Location"
                    items={locations}
                    control={control}
                  />

                  {/* <AppSelect
                    items={locations}
                    name="tourLocation"
                    label="Tour Location"
                    placeholder="Select tour location"
                    isRequired
                    register={register}
                    errors={errors}
                  /> */}

                  <AppSelectControlled
                    items={travelModes}
                    name="travelMode"
                    label="Travel Mode"
                    placeholder="Select travel mode"
                    isRequired
                    control={control}
                  />

                  <AppInput
                    name="packageFor"
                    label="Package For"
                    placeholder="Enter package for"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                  {/* Make number of days auto count for number of nights */}
                  <AppInput
                    name="noOfNights"
                    label="No. of Nights"
                    placeholder="Enter the number of nights"
                    onChange={(e) => {
                      if (!Number.isNaN(parseInt(e.target.value))) {
                        setValue('noOfDays', parseInt(e.target.value) + 1)
                      }
                    }}
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  {/* TODO - disable activity duration when not of activity type */}
                  <AppInput
                    name="activityDuration"
                    label="Activity Duration"
                    placeholder="Enter the activity duration"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                </div>
                <div className="col-lg-6">
                  <AppInput
                    name="tourName"
                    label="Tour Name"
                    placeholder="Enter tour name"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <AppSelectControlled
                    items={tourDirections}
                    name="tourDirection"
                    label="Tour Direction"
                    placeholder="Select tour direction"
                    isRequired
                    control={control}
                  />

                  <AppSelectControlled
                    items={packageModes}
                    name="packageMode"
                    label="Package Mode"
                    placeholder="Select package mode"
                    isRequired
                    control={control}
                  />

                  <AppSwitch
                    name="isHajjUmrah"
                    label="Is Hajj/Umrah"
                    register={register}
                  />
                  <AppInput
                    name="noOfDays"
                    label="No. of Days"
                    placeholder="Enter the number of days"
                    onChange={(e) => {
                      if (!Number.isNaN(parseInt(e.target.value))) {
                        setValue(
                          'noOfNights',
                          parseInt(e.target.value) - 1 < 0
                            ? 0
                            : parseInt(e.target.value) - 1
                        )
                      }
                    }}
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <AppDateInput
                    name="journeyDate"
                    label="Journey Date"
                    placeholder="Enter journey date"
                    min={dateFormatter(new Date())}
                    isRequired
                    register={register}
                    errors={errors}
                  />
                </div>
                <div className="col-xl-12">
                  <AppTextarea
                    name="tourDescription"
                    label="Tour Description"
                    placeholder="Enter tour description"
                    rows={5}
                    isRequired
                    twoColumns
                    control={control}
                  />

                  <AppInput
                    name="paymentInstruction"
                    label="Payment Instruction"
                    placeholder="Enter payment instruction"
                    twoColumns
                    register={register}
                    errors={errors}
                  />

                  <AppInput
                    name="remarks"
                    label="Remarks"
                    placeholder="Enter remarks"
                    twoColumns
                    register={register}
                    errors={errors}
                  />

                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-2 col-form-label"
                      htmlFor="noOfTravelers">
                      Number of Travelers
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-9">
                      <div
                        className="form-control d-flex align-items-center user-select-none justify-content-between text-muted fs-6"
                        onClick={() =>
                          setTravelerAddPanelOpenStatus((prev) => !prev)
                        }>
                        <span>
                          {`${formWatch?.adultInformation?.length} Adult${
                            formWatch?.adultInformation?.length > 1 ? 's' : ''
                          }`}
                          {` ${formWatch?.childInformation?.length} Child${
                            formWatch?.childInformation?.length > 1 ? 'ren' : ''
                          }`}
                          {formWatch?.childInformation?.length +
                            'Child' +
                            formWatch?.childInformation?.length >
                          1
                            ? 's'
                            : ''}
                        </span>
                        <i className="fa-solid fa-chevron-down"></i>
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors?.['noOfTravelers']?.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Traveler Section */}
        {travelerAddPanelOpenStatus && (
          <div className="card">
            <div className="card-body">
              <div className="form-validation">
                <div className="row fs-5">
                  <div className="col-xl-12 d-flex justify-content-between">
                    <p>Adult (Age above 12 years)</p>
                    <TourSmallCounter
                      travelerSchemaName="adultInformation"
                      formWatch={formWatch}
                      append={appendAdult}
                      remove={removeAdult}
                    />
                  </div>
                  <div className="col-xl-12">
                    <div className="d-flex justify-content-between">
                      <p>Child (Age below 12 years)</p>
                      <TourSmallCounter
                        travelerSchemaName="childInformation"
                        formWatch={formWatch}
                        append={appendChild}
                        remove={removeChild}
                      />
                    </div>
                    {children?.length > 0 && (
                      <p
                        className="font-weight-light"
                        style={{ fontSize: '14px' }}>
                        Select age of child
                      </p>
                    )}
                    <div className="d-flex gap-2">
                      {children.map((child, index) => {
                        const ageValue = getValues(
                          `childInformation.${index}.age`
                        )

                        return (
                          <div key={child.id}>
                            <select
                              className="form-select"
                              onChange={(e) =>
                                setValue(
                                  `childInformation.${index}.age`,
                                  e.target.value
                                )
                              }>
                              <option value={0} hidden>
                                {`Child ${
                                  index + 1 > 0 && index + 1 < 10
                                    ? `0${index + 1}`
                                    : index + 1
                                }`}
                              </option>

                              {/* TODO - Replace this mock data with server response */}
                              {childAges?.map(({ id, age, ageText }) => {
                                return (
                                  <option
                                    value={age}
                                    key={id}
                                    selected={age === parseInt(ageValue)}>
                                    {ageText}
                                  </option>
                                )
                              })}
                            </select>
                            {errors && (
                              <p className="text-danger m-0">
                                {
                                  errors?.[`childInformation.${index}.age`]
                                    ?.message
                                }
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 4 */}
        <div
          className="card overflow-hidden"
          style={{
            ...(travelerInfoPanelOpenStatus
              ? { height: 'auto' }
              : { height: '74px' })
          }}>
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Travelers Information</h4>
            <div className="form-check form-switch">
              <input
                defaultChecked={travelerInfoPanelOpenStatus}
                className="form-check-input"
                type="checkbox"
                role="switch"
                onChange={() => setTravelerInfoPanelOpenStatus((prev) => !prev)}
              />
            </div>
          </div>

          {adults.map((traveler, index, mainArr) => (
            <Fragment key={traveler.id}>
              {index !== 0 && <hr />}
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center pb-4">
                  <p className="mb-0" style={{ fontSize: '1rem' }}>
                    <strong>#Adult - {mainArr.indexOf(traveler) + 1}</strong>
                  </p>
                  <button
                    type="button"
                    className="btn btn-danger shadow btn-xs sharp"
                    onClick={() => removeAdult(index)}>
                    <i className="fa fa-trash"></i>
                  </button>
                </div>

                <div className="form-validation">
                  <div className="row">
                    <div className="col-xl-6">
                      <AppInput
                        name={`adultInformation.${index}.name`}
                        label="Name"
                        placeholder="Traveler name here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`adultInformation.${index}.mobileNumber`}
                        label="Mobile Number"
                        placeholder="Traveler mobile number here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`adultInformation.${index}.emailAddress`}
                        label="Email Address"
                        placeholder="Traveler email address here"
                        register={register}
                        errors={errors}
                      />
                    </div>
                    <div className="col-xl-6">
                      <AppInput
                        name={`adultInformation.${index}.age`}
                        label="Age"
                        placeholder="Traveler age here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`adultInformation.${index}.nidCardNumber`}
                        label="NID Card Number"
                        placeholder="Traveler NID card number here"
                        register={register}
                        errors={errors}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Fragment>
          ))}
          {formWatch?.adultInformation?.length > 0 &&
            formWatch?.childInformation?.length > 0 && <hr />}
          {children.map((traveler, index, mainArr) => (
            <Fragment key={traveler.id}>
              {index !== 0 && <hr />}
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center pb-4">
                  <p className="mb-0" style={{ fontSize: '1rem' }}>
                    <strong>#Child - {mainArr.indexOf(traveler) + 1}</strong>
                  </p>
                  <button
                    type="button"
                    className="btn btn-danger shadow btn-xs sharp"
                    onClick={() => removeChild(index)}>
                    <i className="fa fa-trash"></i>
                  </button>
                </div>

                <div className="form-validation">
                  <div className="row">
                    <div className="col-xl-6">
                      <AppInput
                        name={`childInformation.${index}.name`}
                        label="Name"
                        placeholder="Traveler name here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`childInformation.${index}.mobileNumber`}
                        label="Mobile Number"
                        placeholder="Traveler mobile number here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`childInformation.${index}.emailAddress`}
                        label="Email Address"
                        placeholder="Traveler email address here"
                        register={register}
                        errors={errors}
                      />
                    </div>
                    <div className="col-xl-6">
                      <AppInput
                        name={`childInformation.${index}.age`}
                        label="Age"
                        placeholder="Traveler age here"
                        register={register}
                        errors={errors}
                      />
                      <AppInput
                        name={`childInformation.${index}.nidCardNumber`}
                        label="NID Card Number"
                        placeholder="Traveler NID card number here"
                        register={register}
                        errors={errors}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Fragment>
          ))}
        </div>

        {/* Section 5 */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Booking Policy</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  {/* TODO - replace this refundPolicyNames mockdata with api response */}
                  <AppSelect
                    items={refundPolicyNames}
                    name="refundPolicyId"
                    label="Refund Policy"
                    placeholder="Select Item"
                    register={register}
                    errors={errors}
                  />
                </div>
                <div className="col-xl-6">
                  <AppInput
                    name="otherPolicy"
                    label="Other Policy"
                    placeholder="Other policy here"
                    register={register}
                    errors={errors}
                  />
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor={'childPolicies'}>
                      Child Policy
                    </label>
                    <div className="col-lg-6">
                      <Controller
                        control={control}
                        name="childPolicies"
                        render={({
                          field: {
                            onChange: hookFormChange,
                            name,
                            onBlur,
                            ref: hookFormRef,
                            value
                          },
                          fieldState
                        }) => (
                          <>
                            <Select
                              key={
                                'child_policy_dropdown' +
                                childPolicyDropdownResetFlag
                              }
                              isMulti
                              inputId={name}
                              // value={childPolicyDropdown.find(
                              //   (c) => c.value === value
                              // )}
                              defaultValue={selectedChildPolicies}
                              options={childPolicyDropdown}
                              ref={hookFormRef}
                              onChange={hookFormChange}
                              name={name}
                              onBlur={onBlur}
                              styles={reactSelectStyles}
                              components={{
                                IndicatorSeparator: () => null
                              }}
                            />
                            {fieldState?.error && (
                              <p className="text-danger m-0">
                                {fieldState?.error?.message}
                              </p>
                            )}
                          </>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 6 */}
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Payment Details</h4>
          </div>
          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-md-12 col-lg-6 offset-lg-6 d-flex flex-column align-items-end">
                  <div className="col-12">
                    {/* TODO - Perform actual calculation */}
                    <TourSmallTextDisplay
                      label="Per Person Cost Price :"
                      value={12000}
                    />

                    <TourSmallInput
                      name="packageCostPrice"
                      label="Package Cost Price :"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallTextDisplay
                      label="Default Markup% :"
                      value={getValues('defaultMarkup')}
                      appendix="%"
                    />

                    <TourSmallTextDisplay
                      label="Package Price (Default Markup) :"
                      value={12240}
                      currency="BDT"
                    />

                    <TourSmallInput
                      name="currentMarkup"
                      label="Current Markup :"
                      register={register}
                      errors={errors}
                    />

                    <TourSmallInput
                      name="totalPackageSalesPrice"
                      label="Total Package Sales Price :"
                      register={register}
                      errors={errors}
                    />

                    <div className="form-group row mb-2">
                      <div className="col-9 col-form-label d-flex gap-2 align-items-center justify-content-end">
                        <label htmlFor="discount" className="mb-0 d-flex gap-3">
                          Discount :
                          <div className="d-flex gap-2">
                            <label
                              className="mb-0"
                              style={{ color: '#555' }}
                              role="button"
                              htmlFor="amount">
                              Amount
                            </label>
                            <input
                              type="radio"
                              id="amount"
                              name="discountFormat"
                              value={1}
                              checked={discountDisplayType === 1}
                              onChange={(e) => {
                                // TODO - determine the way of setting discount value to the input field
                                setValue('discount', 2)
                                setDiscountDisplayType(1)
                              }}
                            />
                            <label
                              className="mb-0"
                              style={{ color: '#555' }}
                              role="button"
                              htmlFor="percentage">
                              Percentage
                            </label>
                            <input
                              type="radio"
                              id="percentage"
                              name="discountFormat"
                              value={2}
                              checked={discountDisplayType === 2}
                              onChange={(e) => {
                                // TODO - determine the way of setting discount value to the input field
                                setValue('discount', 10)
                                setDiscountDisplayType(2)
                              }}
                            />
                          </div>
                        </label>
                      </div>
                      <div className="col-3" style={{ fontSize: '1rem' }}>
                        <input
                          type="text"
                          className="form-control"
                          id="discount"
                          {...register('discount', {
                            onChange: (e) => {
                              console.log(e)
                            }
                          })}
                          style={{ textAlign: 'right' }}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.['discount']?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <TourSmallTextDisplay
                      label="Total Package Sales Price after discount :"
                      value={12000}
                      currency="BDT"
                    />
                  </div>

                  <hr className="w-100" />

                  <div className="col-12">
                    <TourSmallTextDisplay
                      label="Total Paid :"
                      value={getValues('totalPaid')}
                      currency="BDT"
                    />

                    <TourSmallTextDisplay
                      label="Total Due :"
                      value={getValues('totalDue')}
                      currency="BDT"
                    />
                  </div>

                  <div className="col-12 mt-3">
                    <div className="form-group mb-3 row gap-2">
                      <div className="d-flex justify-content-end gap-1">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={tourPostLoading || tourPutLoading}>
                          {updateMode
                            ? tourPutLoading
                              ? 'Updating...'
                              : 'Update'
                            : tourPostLoading
                            ? 'Saving...'
                            : 'Save'}
                        </button>

                        {updateMode ? (
                          <>
                            <button
                              type="button"
                              onClick={resetHandlerForUpdateMode}
                              className="btn btn-info">
                              Reset
                            </button>
                            <button
                              type="button"
                              onClick={cancelHandlerForUpdateMode}
                              className="btn btn-danger">
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={resetHandlerForAddMode}
                            className="btn btn-danger">
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <DevTool placement="bottom-left" control={control} />
          </div>
        </div>
      </form>
    </div>
  )
}

export default PackageBooking
