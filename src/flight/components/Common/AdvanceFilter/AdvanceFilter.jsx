import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { Fragment } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { DatePicker } from 'rsuite';
import * as yup from 'yup';

const AdvanceFilter = ({ show, setAdvanceSearchQuery, isBookingStatus }) => {
  //.........getting Flight Type data.........//
  const { data: { data: flightTypesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);
  //.........getting platForm Type data.........//
  const { data: { data: platFormTypesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
  ]);
  const { data: { data: bookingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForBookingStatus'
  ]);

  const filter_schema = yup.object({
    SupplierId: yup.string().trim(),
    SupplierPNR: yup.string().trim(),
    AirlinePNR: yup.string().trim(),
    FlightTypeId: yup.string().trim(),
    PlatformTypeId: yup.string().trim()
  });

  //  Hook form for  validation  and  form  handling //
  const { register, handleSubmit, reset, control } = useForm({
    mode: 'all',
    resolver: yupResolver(filter_schema)
  });

  //onSubmit
  const onSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    if (searchQuery) {
      setAdvanceSearchQuery(searchQuery);
    }
  };

  return (
    <>
      {' '}
      {show && (
        <div className="card mb-3">
          <div className="card-body py-3">
            <div className="form-validation">
              <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  {/* from date  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="BookingStartDate">
                        Booking From Date
                      </label>
                      <div className="col-lg-12">
                        {/* <DatePickerController
                          control={control}
                          id="BookingStartDate"
                          name={"BookingStartDate"}
                        /> */}
                        <Controller
                          name={'BookingStartDate'}
                          control={control}
                          defaultValue={''}
                          render={({
                            field: { value, onChange },
                            fieldState: { error }
                          }) => {
                            const dateValue = moment(value);

                            return (
                              <Fragment>
                                <DatePicker
                                  block
                                  size="lg"
                                  editable={false}
                                  placeholder="DD MMM, YYYY - HH:MM"
                                  classPrefix="custom-date-picker"
                                  format={'dd MMM, yyyy - HH:mm'}
                                  value={
                                    dateValue.isValid()
                                      ? dateValue.toDate()
                                      : null
                                  }
                                  onChange={(value) =>
                                    onChange(value ? value?.toISOString() : '')
                                  }
                                />

                                {error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </Fragment>
                            );
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  {/* To date  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="BookingEndDate">
                        Booking To Date
                      </label>
                      <div className="col-lg-12">
                        <Controller
                          name={'BookingEndDate'}
                          control={control}
                          defaultValue={''}
                          render={({
                            field: { value, onChange },
                            fieldState: { error }
                          }) => {
                            const dateValue = moment(value);

                            return (
                              <Fragment>
                                <DatePicker
                                  block
                                  size="lg"
                                  editable={false}
                                  placeholder="DD MMM, YYYY - HH:MM"
                                  classPrefix="custom-date-picker"
                                  format={'dd MMM, yyyy - HH:mm'}
                                  value={
                                    dateValue.isValid()
                                      ? dateValue.toDate()
                                      : null
                                  }
                                  onChange={(value) =>
                                    onChange(value ? value?.toISOString() : '')
                                  }
                                />

                                {error && (
                                  <p className="text-danger m-0">
                                    {error?.message}
                                  </p>
                                )}
                              </Fragment>
                            );
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Supplies   */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="supplier">
                        Supplier
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="supplier"
                          name="supplier"
                          {...register('SupplierId')}>
                          <option value={''}>All</option>
                          {suppliersData?.map(({ name = '', id = '' }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* Airline   PNR*/}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-airlines-pnr">
                        Airlines PNR
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-airlines-pnr"
                          name="val-airlines-pnr"
                          placeholder="Enter Airlines PNR"
                          {...register('AirlinePNR')}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Supplier PNR*/}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-supplier-pnr">
                        Supplier PNR
                      </label>
                      <div className="col-lg-12">
                        <input
                          type="text"
                          className="form-control"
                          id="val-supplier-pnr"
                          name="val-supplier-pnr"
                          placeholder="Enter Supplier PNR"
                          {...register('SupplierPNR')}
                        />
                      </div>
                    </div>
                  </div>
                  {/* FlightType  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="flightType">
                        Flight Type
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="flightType"
                          name="flightType"
                          {...register('FlightTypeId')}>
                          <option value={''}>All</option>
                          {flightTypesData?.map(({ name = '', id = '' }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* Platform Type  */}
                  <div className="col-xl-3">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="platformType">
                        Platform Type
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="platformType"
                          name="platformType"
                          {...register('PlatformTypeId')}>
                          <option value={''}>All</option>
                          {platFormTypesData?.map(({ name = '', id = '' }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  {/* Booking Status  */}
                  {isBookingStatus && (
                    <div className="col-xl-3">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="bookingStatus">
                          Booking Status
                        </label>
                        <div className="col-lg-12">
                          <select
                            className="form-select"
                            id="bookingStatus"
                            name="bookingStatus"
                            {...register('bookingStatus')}>
                            <option value={''}>All</option>
                            {bookingStatusData?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                  {/* action button  */}
                  <div className="form-group mb-3 row gap-2">
                    <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                      <button type="submit" className="btn btn-primary">
                        Filter
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => {
                          reset();
                          setAdvanceSearchQuery('');
                        }}>
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdvanceFilter;
