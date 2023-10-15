import React, { Fragment, useRef, useState } from 'react'
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle'

import { AppInput } from '../../../admin/Components/Common/FormComponents/AppInput'
import { DevTool } from '@hookform/devtools'
import { AppDateInput, AppSelect } from '../../../admin/Components/Common/FormComponents'
import { childAges, refundPolicyNames } from './mockData/mockData'
import { TourSmallTextDisplay } from './tour-small-text-display.component'
import { TourSmallInput } from './tour-small-input.component'
import { getAdultsArray, getChildrenArray, getPackageBookingForm } from './package-booking-form-state'
import { useWatch } from 'react-hook-form'
import { TourSmallCounter } from './tour-small-counter.component'

// TODO - Add this component to the navigation menu
// TODO - Booking date is expected to be handled in the server. So not rendering any fields right now.
// TODO - Have to learn about how to add travelers info cards dynamically
// TODO - Add a "Back to List View" button to the top right

const PackageBooking = () => {
  const inputFormRef = useRef(null)
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    register,
    getValues,
    formState: { errors },
    watch
  } = getPackageBookingForm()

  const { fields: adults, append: appendAdult, remove: removeAdult } = getAdultsArray(control)
  const { fields: children, append: appendChild, remove: removeChild } = getChildrenArray(control)

  const onSubmit = handleSubmit((data) => {
    console.log(data)

    // create or update
    // if (bookingRestrictionForUpdate?.id) {
    //   restrictionUpdate(data);
    // } else {
    //   restrictionSubmission(data);
    // }
  })

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] = useState(false)
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] = useState(true)
  const formWatch = useWatch({ control })

  return (
    <div>
      <PageTitle motherMenu="Tour Package" activeMenu="Package Booking" />

      {/* Section 1 */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Search Info</h4>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
                  <AppInput isRequired name="inquiryId" label="Inquiry ID" placeholder="Inquiry ID here" register={register} errors={errors} />
                </div>
                <div className="col-xl-6">
                  <AppInput isRequired name="bookingId" label="Booking ID" placeholder="Booking ID here" register={register} errors={errors} />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Section 2 */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Booking Customer Info</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <form className="form-valide" onSubmit={onSubmit}>
              <div className="row">
                <div className="col-xl-6">
                  <AppInput isRequired name="bookingName" label="Booking Name" placeholder="Name here" register={register} errors={errors} />
                  <AppInput isRequired name="bookingEmail" label="Booking Email" placeholder="Email here" register={register} errors={errors} />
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
                  <AppDateInput isRequired name="bookingDate" label="Booking Date" register={register} errors={errors} />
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
            </form>
          </div>
        </div>
      </div>

      {/* Section 3 */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Booking Information</h4>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">C1 - Input Form Groups</div>
                <div className="col-lg-6">C2 - Input Form Groups</div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Section 4 */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Booking Policy</h4>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="form-validation">
              <div className="row">
                <div className="col-xl-6">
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
                  <AppInput name="otherPolicy" label="Other Policy" placeholder="Other policy here" register={register} errors={errors} />
                </div>
                <div className="col-xl-12">
                  {/* TODO - add travelers information adding functionality */}
                  {/* TODO - Implement the functionality of "Add Another
                  Customer" in the "Customer Information" card. */}
                  <div className="form-group mb-3 row">
                    <label className="col-lg-2 col-form-label" htmlFor="noOfTravelers">
                      Number of Travelers
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-9">
                      {/* TODO - Add a arrow down button in this field */}
                      <div
                        className="form-control d-flex align-items-center user-select-none"
                        role="button"
                        onClick={() => setTravelerAddPanelOpenStatus((prev) => !prev)}>
                        <span className="text-muted fs-6">{formWatch?.adultInformation?.length + formWatch?.childInformation?.length}</span>
                      </div>
                      {errors && <p className="text-danger m-0">{errors?.['noOfTravelers']?.message}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Add Traveler Section */}
      {travelerAddPanelOpenStatus && (
        <div className="card">
          <div className="card-body">
            <form onSubmit={onSubmit}>
              <div className="form-validation">
                <div className="row fs-5">
                  <div className="col-xl-12 d-flex justify-content-between">
                    <p>Adult (Age above 12 years)</p>
                    <TourSmallCounter travelerSchemaName="adultInformation" formWatch={formWatch} append={appendAdult} remove={removeAdult} />
                  </div>
                  <div className="col-xl-12">
                    <div className="d-flex justify-content-between">
                      <p>Child (Age below 12 years)</p>
                      <TourSmallCounter travelerSchemaName="childInformation" formWatch={formWatch} append={appendChild} remove={removeChild} />
                    </div>
                    <div className="d-flex gap-2">
                      {children.map((child, index) => {
                        const ageValue = getValues(`childInformation.${index}.age`)

                        return (
                          <div key={child.id}>
                            <select className="form-select" onChange={(e) => setValue(`childInformation.${index}.age`, e.target.value)}>
                              <option value={0} hidden>
                                {`Child ${index + 1 > 0 && index + 1 < 10 ? `0${index + 1}` : index + 1}`}
                              </option>

                              {childAges?.map(({ id, age, ageText }) => {
                                return (
                                  <option value={age} key={id} selected={age === Number(ageValue)}>
                                    {ageText}
                                  </option>
                                )
                              })}
                            </select>
                            {errors && <p className="text-danger m-0">{errors?.[`childInformation.${index}.age`]?.message}</p>}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Section 5 */}
      <div className="card overflow-hidden" style={{ ...(travelerInfoPanelOpenStatus ? { height: 'auto' } : { height: '74px' }) }}>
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
                <button className="btn btn-danger shadow btn-xs sharp" onClick={() => removeAdult(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>
              <form onSubmit={onSubmit}>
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
              </form>
            </div>
          </Fragment>
        ))}
        {children.map((traveler, index, mainArr) => (
          <Fragment key={traveler.id}>
            {index !== 0 && <hr />}
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center pb-4">
                <p className="mb-0" style={{ fontSize: '1rem' }}>
                  <strong>#Child - {mainArr.indexOf(traveler) + 1}</strong>
                </p>
                <button className="btn btn-danger shadow btn-xs sharp" onClick={() => removeChild(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>
              <form onSubmit={onSubmit}>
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
              </form>
            </div>
          </Fragment>
        ))}
      </div>

      {/* Section 6 */}
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Payment Details</h4>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="form-validation">
              <div className="row">
                <div className="col-md-12 col-lg-6 offset-lg-6 d-flex flex-column align-items-end">
                  <div className="col-12">
                    {/* TODO - Make this section dynamic */}
                    <TourSmallTextDisplay label="Per Person Cost Price :" value={12000} />

                    <TourSmallInput name="packageCostPrice" label="Package Cost Price :" register={register} errors={errors} />

                    <TourSmallTextDisplay label="Default Markup% :" value={2} appendix="%" />

                    <TourSmallTextDisplay label="Package Price (Default Markup) :" value={12240} currency="BDT" />

                    <TourSmallInput name="currentMarkup" label="Current Markup :" register={register} errors={errors} />

                    <TourSmallInput name="totalPackageSalesPrice" label="Total Package Sales Price :" register={register} errors={errors} />

                    <TourSmallInput name="discountInPercentage" label="Discount In Percentage :" register={register} errors={errors} />

                    <TourSmallTextDisplay label="Total Package Sales Price after discount :" value={12000} currency="BDT" />
                  </div>

                  <hr className="w-100" />

                  <div className="col-12">
                    <TourSmallTextDisplay label="Total Paid :" value={35000} currency="BDT" />

                    <TourSmallTextDisplay label="Total Due :" value={65000} currency="BDT" />
                  </div>
                </div>
              </div>
            </div>
          </form>
          <DevTool placement="bottom-left" control={control} />
        </div>
      </div>

      {/* TODO - Table has a title that looks different from the theme original */}
      {/* Table will contain dummy data for the fields that don't have data for now, actual data for the others */}
      {/* Table */}
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title col-lg-8">Table Title</h4>
            Table Search Bar Component
            {/* <TableSearchBar /> */}
          </div>
          <div className="card-body">
            Table Component
            {/* <BookingRestrictionsTable
              data={allBookingRestrictions}
              dataLoading={isAllBookingRestrictionsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => setBookingRestrictionUpdateId(id)}
              refetch={refetchAllRestrictions}
            /> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PackageBooking
