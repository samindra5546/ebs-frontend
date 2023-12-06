import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import BookingInvoiceModal from '../../../tour/components/BookingDetails/BookingDetailsInvoiceContainer';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components/index';
import { ClaimTable } from '../../../tour/components/package-booking/claim-table.component';
import { PaymentHistoryTable } from '../../../tour/components/package-booking/payment-history-table.component';
import CustomAmountInput from './custom-amount-input';
import { useVisaQuery } from '../../visa-api/visaQueryClient';

const VisaBookingSetup = () => {
  const [activeTab, setActiveTab] = useState('booking');

  const bookingFormDefaultData = {};
  const visaBookingSchema = yup.object({});

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useVisaQuery(
    ['inquiry-number'],
    '/visaBooking/inquiryNumber/dropDown'
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaBookingSchema),
    defaultValues: bookingFormDefaultData
  });
  console.log(
    '🚀 ~ file: setup.jsx:35 ~ VisaBookingSetup ~ getValues:',
    getValues()
  );

  const handleInquiryNumberChange = (event, handler) => {
    const value = event?.target?.value;
    if (!value) return;
    const data = JSON.parse(value);
    if (!data) return;

    console.log({ data });

    setValue('bookingDate', data?.dateOfInquiry);
    setValue('countryName', data?.countryName);
    handler(value);
  };
  return (
    <Fragment>
      <TourPageTitle
        activeMenu="Visa Service Booking"
        motherMenu="Visa Service"
      />
      <div className="d-flex justify-content-between align-items-center">
        <h2>Visa Service Booking</h2>
        <CreateOrBackToList
          path="/visa/booking-list/list"
          title="Back to List"
        />
      </div>
      <section>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Search Info</h4>
          </div>
          <div className="card-body">
            <div className="row justify-content-lg-between">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="inquiryNumber"
                  label="Request ID"
                  placeholder="Select Request ID"
                  options={inquiryData?.map((item) => ({
                    label: item?.inquiryNumber,
                    value: JSON.stringify(item)
                  }))}
                  handleChange={handleInquiryNumberChange}
                  isRequired
                />
              </div>
              <div className="col-lg-6">
                <CustomInput
                  control={control}
                  name="bookingDate"
                  type="date"
                  label="Request Date"
                  placeholder={new Date()}
                  conditions={{ disabled: true }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section>
        {/* TAB */}
        <div className="d-flex mb-4" style={{ width: 'fit-content' }}>
          <div
            role="button"
            onClick={() => {
              setActiveTab('booking');
            }}
            className={`user-select-none px-3 py-2 border-bottom ${
              activeTab === 'booking'
                ? 'fw-bold border-primary border-4'
                : 'border-light border-2'
            }`}>
            Booking
          </div>
          <div
            role="button"
            onClick={() => setActiveTab('payment')}
            style={{ cursor: 'not-allowed' }}
            className={`${'text-muted'} user-select-none px-3 py-2 border-bottom border-2 ${
              activeTab === 'payment'
                ? 'fw-bold border-primary border-4'
                : 'border-light border-2'
            }`}>
            Payment Request & History
          </div>
        </div>
        {/* TAB BODY */}
        {activeTab === 'booking' && (
          <section>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Visa Service Booking Info</h4>
              </div>
              <div className="card-body">
                <div className="row justify-content-lg-between gy-3">
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="countryName"
                      label="Country"
                      placeholder="Select booking ID"
                      conditions={{ disabled: true }}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="journeyDate"
                      label="Preferred Date of Journey"
                      type="date"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="visaMode"
                      label="Visa Mode"
                      placeholder="Select visa mode"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="visaType"
                      label="Visa Type"
                      placeholder="Select visa type"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="supplier"
                      label="Supplier Name"
                      placeholder="Select Supplier Name"
                      isRequired
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Booking Customer Info</h4>
              </div>
              <div className="card-body">
                <div className="row justify-content-lg-between gy-3">
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="customerName"
                      label="Customer Name"
                      placeholder=""
                      conditions={{ disabled: true }}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="phoneNumber"
                      label="Phone Number"
                      placeholder=""
                      conditions={{ disabled: true }}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="email"
                      label="Customer Email Address"
                      placeholder=""
                      conditions={{ disabled: true }}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="deliveryMode"
                      label="Passport Delivery Mode"
                      placeholder="Select Passport Delivery Mode"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="courierAddress"
                      label="Courier address"
                      placeholder="Write courier address here"
                      // inlineLabel={false}
                      isMultiline
                      conditions={{ rows: 2 }}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="shortDescription"
                      label="Visa Service Short Description"
                      placeholder="Write visa service short description here"
                      // inlineLabel={false}
                      isMultiline
                      conditions={{ rows: 2 }}
                      isRequired
                    />
                  </div>
                  <div className="col-lg-12">
                    <CustomSelect
                      control={control}
                      name="noOfTravelers"
                      label="Number of travelers"
                      placeholder="Select number of travelers"
                      labelCls="col-lg-2"
                      fieldCls="col-lg-10"
                      isRequired
                      // inlineLabel={false}
                    />
                  </div>
                  <div className="col-lg-12">
                    <CustomInput
                      control={control}
                      name="termsConditions"
                      label="Terms and Conditions"
                      placeholder="Write terms and conditions here"
                      labelCls="col-lg-2"
                      fieldCls="col-lg-10"
                      // inlineLabel={false}
                      isMultiline
                    />
                  </div>
                  <div className="col-lg-12">
                    <CustomInput
                      control={control}
                      name="remarks"
                      label="Remarks"
                      placeholder="Write remarks here"
                      labelCls="col-lg-2"
                      fieldCls="col-lg-10"
                      // inlineLabel={false}
                      isMultiline
                      conditions={{ rows: 2 }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Payment Details</h4>
              </div>
              <div className="card-body">
                <div
                  className="d-flex flex-column justify-content-end align-items-end gap-2"
                  style={{ width: '50%', marginLeft: 'auto' }}>
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Per Person Price  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Total Supplier Cost  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Visa Fee  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Service Charge  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Convenience Fee  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Courier Fee  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Other Fee  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Total Selling Price :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Discount in Amount  :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Net Service Amount :"
                    isRequired
                  />
                  <hr />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Total Paid Amount   :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Total Due Amount   :"
                    isRequired
                  />
                  <CustomAmountInput
                    control={control}
                    name="perPersonPrice"
                    defaultValue=""
                    label="Gross Margin   :"
                    isRequired
                  />
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Travelers Information</h4>
              </div>
              <div className="card-body">
                <div className="row gy-3">
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="noOfTravelers"
                      label="Name"
                      placeholder="Select name"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="dateOfBirth"
                      label="Date of Birth"
                      type="date"
                    />
                  </div>
                  <div className="col-lg-4">
                    <CustomSelect
                      control={control}
                      name="nationality"
                      label="Nationality"
                      placeholder="Select nationality"
                      inlineLabel={false}
                    />
                  </div>
                  <div className="col-lg-4">
                    <CustomInput
                      control={control}
                      name="passportNo"
                      label="Passport Number"
                      placeholder="123456"
                      inlineLabel={false}
                    />
                  </div>
                  <div className="col-lg-4">
                    <CustomInput
                      control={control}
                      name="expDate"
                      label="Passport Expiry Date"
                      type="date"
                      inlineLabel={false}
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end my-3">
                  <button className="btn btn-primary">Add Traveler</button>
                </div>
              </div>
            </div>
          </section>
        )}
        {activeTab === 'payment' && (
          <Fragment>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Payment Claim</h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <div className="row">
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="country"
                        label="Booking ID"
                        placeholder="Booking ID"
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="country"
                        label="Country Name"
                        placeholder="Country Name"
                        conditions={{ disabled: true }}
                      />
                    </div>
                  </div>
                  <ClaimTable
                    tableData={[]}
                    claimAmount={0}
                    setClaimAmount={() => {}}
                    clientPaymentFetchLoading={false}
                  />
                  <button
                    className="btn btn-primary d-block"
                    style={{ marginLeft: 'auto' }}
                    disabled={false}>
                    Save
                  </button>
                </div>
              </div>
            </div>
            <PaymentHistoryTable tableData={[]} setShowModal={() => {}} />
            {false ? (
              <BookingInvoiceModal
                bookingId={0}
                setShow={() => {}}
                show={false}
              />
            ) : null}
          </Fragment>
        )}
      </section>
    </Fragment>
  );
};

export default VisaBookingSetup;

