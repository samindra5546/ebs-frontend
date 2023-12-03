import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import Select from 'react-select';

const CRMLeadsCreateForm = () => {
  //.........getting Services type data.........//
  const { data: { data: servicesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode'
  ]);
  const createSupportTicketSchema = yup.object().shape({
    message: yup.string().required('Message is required')
  });
  // Hook Form Initalize
  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(createSupportTicketSchema)
  });

  const onSubmit = (data) => {
    console.log(data);
  };
  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Create Leads</h4>
      </div>
      <div className="card-body pt-3">
        <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-xl-4">
              {/* first Name  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-firstName">
                    First Name
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      id="val-firstName"
                      name="val-firstName"
                      placeholder="First Name"
                      {...register('firstName')}
                    />
                  </div>
                </div>
              </div>
              {/* Date of Birth  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-birthDate">
                    Date of Birth
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="date"
                      className="form-control"
                      id="val-birthDate"
                      name="val-birthDate"
                      {...register('birthDate')}
                    />
                  </div>
                </div>
              </div>
              {/* Phone Number  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-phone">
                    Phone Number
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      id="val-phone"
                      name="val-phone"
                      placeholder="Phone number"
                      {...register('phone')}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-xl-4">
              {/* Last Name  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-lastName">
                    Last Name
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="text"
                      className="form-control"
                      id="val-lastName"
                      name="val-lastName"
                      placeholder="Last Name"
                      {...register('lastName')}
                    />
                  </div>
                </div>
              </div>
              {/* Gender  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-gender">
                    Gender
                  </label>
                  <div className="col-lg-12">
                    <select
                      className="form-select"
                      id="val-gender"
                      name="gender"
                      {...register('gender')}>
                      <option value={''} hidden>
                        Select One
                      </option>

                      <option value={1}>Male</option>
                      <option value={2}>Female</option>
                      <option value={3}>Other</option>
                    </select>
                    {errors && (
                      <p className="text-danger m-0">
                        {errors.gender?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              {/* Email  */}
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-12 col-form-label"
                    htmlFor="val-email">
                    Email
                  </label>
                  <div className="col-lg-12">
                    <input
                      type="email"
                      className="form-control"
                      id="val-email"
                      name="val-email"
                      placeholder="Email"
                      {...register('email')}
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Description  */}
            <div className="col-xl-8">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-12 col-form-label"
                  htmlFor="val-services">
                  Services
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-12">
                  <Controller
                    control={control}
                    name={'services'}
                    defaultValue={[]}
                    render={({ field, fieldState: { error } }) => (
                      <Fragment>
                        <Select
                          isMulti
                          menuShouldScrollIntoView
                          inputId={field?.name}
                          options={servicesData}
                          getOptionLabel={(option) => option?.name}
                          getOptionValue={(option) => option?.id}
                          classNamePrefix="select"
                          placeholder="Select one or more"
                          style={{
                            lineHeight: '40px',
                            color: '#7e7e7e',
                            paddingLeft: '15px'
                          }}
                          {...field}
                        />
                        {!!error && (
                          // <p className="text-danger m-0">Must select at least one option</p>
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </Fragment>
                    )}
                  />
                </div>
              </div>
            </div>
            {/* Description  */}
            <div className="col-xl-8">
              <div className="form-group mb-3 row">
                <label
                  className="col-lg-12 col-form-label"
                  htmlFor="val-description">
                  Description
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-12">
                  <textarea
                    className="form-txtarea form-control"
                    id="val-description"
                    name="val-description"
                    rows="5"
                    placeholder="Type description here…​"
                    {...register('description')}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.description?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-8">
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    reset();
                  }}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CRMLeadsCreateForm;
