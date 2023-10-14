import React, { Fragment } from 'react'
import { AppInput } from '../../../admin/Components/Common/FormComponents'
import { getPackageBookingForm } from './package-booking-form-state'

export const PackageBookingTraveler = ({ label, name, traveler, index, mainArr, removeFunction, onSubmit }) => {
  const { register, errors } = getPackageBookingForm()

  return (
    <Fragment key={traveler.id}>
      {index !== 0 && <hr />}
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center pb-4">
          <p className="mb-0" style={{ fontSize: '1rem' }}>
            <strong>
              #{label} - {mainArr.indexOf(traveler) + 1}
            </strong>
          </p>
          <button className="btn btn-danger shadow btn-xs sharp" onClick={() => removeFunction(index)}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <AppInput name={`${name}.${index}.name`} label="Name" placeholder="Traveler name here" register={register} errors={errors} />
                <AppInput
                  name={`${name}.${index}.mobileNumber`}
                  label="Mobile Number"
                  placeholder="Traveler mobile number here"
                  register={register}
                  errors={errors}
                />
                <AppInput
                  name={`${name}.${index}.emailAddress`}
                  label="Email Address"
                  placeholder="Traveler email address here"
                  register={register}
                  errors={errors}
                />
              </div>
              <div className="col-xl-6">
                <AppInput name={`${name}.${index}.age`} label="Age" placeholder="Traveler age here" register={register} errors={errors} />
                <AppInput
                  name={`${name}.${index}.nidCardNumber`}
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
  )
}
