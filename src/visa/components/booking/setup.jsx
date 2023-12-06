import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import BookingInvoiceModal from '../../../tour/components/BookingDetails/BookingDetailsInvoiceContainer';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import CustomSearchable from '../../../tour/components/hook-form-components/CustomSearchable';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components/index';
import { ClaimTable } from '../../../tour/components/package-booking/claim-table.component';
import { PaymentHistoryTable } from '../../../tour/components/package-booking/payment-history-table.component';
import { useVisaPost, useVisaQuery } from '../../visa-api/visaQueryClient';
import CustomAmountInput from './custom-amount-input';
import { visaBookingSchema } from './schema';
import TravelerInformation from './traveler-information';

const VisaBookingSetup = () => {
  const [activeTab, setActiveTab] = useState('booking');
  const [selectedBookingDropdowns, setSelectedBookingDropdowns] = useState({
    visaMode: [],
    visaType: [],
    visaEntryType: []
  });
  // const [inquiryItem, setInquiryItem] = useState({})

  const bookingFormDefaultData = {
    noOfTravellers: 1,
    totalSupplierCost: 0,
    totalVisaFeeBooking: 0,
    totalServiceChargeBooking: 0,
    convinienceFeeBooking: 0,
    courierFeeBooking: 0,
    otherFeeBooking: 0,
    totalPaid: 0,
    totalDue: 0,
    visaBookingTravellerInfo: [{}]
  };

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useVisaQuery(
    ['inquiry-number'],
    '/visaBooking/inquiryNumber/dropDown'
  );

  const { data: suppliers, isLoading: isSuppliersLoading } = useVisaQuery(
    ['suppliers'],
    '/visaSuppliers/supplierDropDown',
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.id }))
    }
  );
  const { data: deliveryModes, isLoading: isDeliveryModesLoading } =
    useVisaQuery(
      ['delivery-mode'],
      '/visaBooking/passportDeliveryMode/dropDown',
      {
        select: (res) =>
          res?.map((item) => ({ label: item?.displayName, value: item?.id }))
      }
    );

  const { mutate: submitVisaBooking } = useVisaPost('/visaBooking', {
    onSuccess: (data) => {
      console.log('visa booking success: ', data);
    }
  });

  // http://192.168.168.154:2006/api/v1/visaBooking
  // http://192.168.168.154:2006/api/v1/visaBooking

  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaBookingSchema),
    defaultValues: bookingFormDefaultData
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'visaBookingTravellerInfo'
  });

  const [
    inquiryNumber,
    passportDeliveryMode,
    noOfTravellers,
    totalSupplierCost,
    totalVisaFeeBooking,
    totalServiceChargeBooking,
    convinienceFeeBooking,
    courierFeeBooking,
    otherFeeBooking,
    discountInAmount
  ] = useWatch({
    control,
    name: [
      'inquiryNumber',
      'passportDeliveryMode',
      'noOfTravellers',
      'totalSupplierCost',
      'totalVisaFeeBooking',
      'totalServiceChargeBooking',
      'convinienceFeeBooking',
      'courierFeeBooking',
      'otherFeeBooking',
      'discountInAmount'
    ]
  });

  const isDeliveryModeCourier = useMemo(() => {
    if (
      deliveryModes?.find((item) => item?.value == passportDeliveryMode)
        ?.label == 'Courier'
    ) {
      return true;
    } else {
      setValue('courierFeeBooking', '');
      return false;
    }
  }, [passportDeliveryMode, deliveryModes]);

  const handleInquiryNumberChange = (data, action, handler) => {
    if (action?.action === 'clear') {
      setValue('inquiryNumber', undefined);
      setValue('bookingDate', '');
      setValue('countryName', '');
      setValue('contactName', '');
      setValue('phoneNumber', '');
      setValue('email', '');
      setValue('noOfTravellers', '');
      setValue('visaEntryType', '');
      setValue('visaModeId', '');
      setValue('visaTypeId', '');
      setValue('totalChargePerPersonInWeb', '');
      setValue('totalVisaFeeBooking', '');
      setValue('totalServiceChargeBooking', '');
    }
    if (!data) return;

    console.log('noOfTravellers', { data, noOfTravellers });

    setSelectedBookingDropdowns({
      visaEntryType: [
        { value: data?.visaEntryTypeId, label: data?.visaEntryTypeName }
      ],
      visaMode: [{ value: data?.visaModeId, label: data?.visaModeName }],
      visaType: [{ value: data?.visaTypeId, label: data?.visaTypeName }]
    });

    setValue('bookingDate', data?.dateOfInquiry?.split('T')?.[0]);
    setValue(
      'preferredJourneyDate',
      data?.preferredJourneyDate?.split('T')?.[0]
    );
    setValue('countryName', data?.countryName);
    setValue('contactName', data?.contactName);
    setValue('phoneNumber', data?.phoneNumber);
    setValue('email', data?.email);
    setValue('noOfTravellers', data?.noOfTravellers);
    setValue('visaEntryType', data?.visaEntryTypeId);
    setValue('visaModeId', data?.visaModeId);
    setValue('visaTypeId', data?.visaTypeId);
    setValue('totalChargePerPersonInWeb', data?.totalChargePerPersonInWeb);
    setValue(
      'totalVisaFeeBooking',
      data?.visaFeePerPerson * data?.noOfTravellers
    );
    setValue(
      'totalServiceChargeBooking',
      data?.serviceChargePerPerson * data?.noOfTravellers
    );

    handler(data);
  };

  useEffect(() => {
    const visaFee =
      typeof totalVisaFeeBooking === 'number'
        ? totalVisaFeeBooking
        : parseFloat(totalVisaFeeBooking) || 0;
    const serviceCharge =
      typeof totalServiceChargeBooking === 'number'
        ? totalServiceChargeBooking
        : parseFloat(totalServiceChargeBooking) || 0;
    const convinience = parseFloat(convinienceFeeBooking) || 0;
    const courier = parseFloat(courierFeeBooking) || 0;
    const other = parseFloat(otherFeeBooking) || 0;
    const discount = parseFloat(discountInAmount) || 0;

    const supplier = parseFloat(totalSupplierCost) || 0;

    console.log({
      visaFee,
      serviceCharge,
      convinience,
      courier,
      other
    });

    const total = visaFee + serviceCharge + convinience + courier + other;
    let netAmount = total;

    setValue('totalSellingPriceWithoutDiscBooking', total);
    if (discount) {
      netAmount = total - (total * discount) / 100;
      setValue('netServiceAmountAfterDiscBooking', netAmount);
      setValue('totalDue', netAmount);
    } else {
      setValue('netServiceAmountAfterDiscBooking', netAmount);
      setValue('totalDue', netAmount);
    }
    setValue('grossMargin', netAmount - supplier);
  }, [
    totalVisaFeeBooking,
    totalServiceChargeBooking,
    convinienceFeeBooking,
    courierFeeBooking,
    otherFeeBooking,
    discountInAmount,
    totalSupplierCost
  ]);

  // useEffect(() => {
  //   if (!inquiryNumber) return;
  //   setValue(
  //     'totalVisaFeeBooking',
  //     inquiryNumber?.visaFeePerPerson ?? 0 * inquiryNumber?.noOfTravellers
  //   );
  //   setValue(
  //     'totalServiceChargeBooking',
  //     inquiryNumber?.serviceChargePerPerson ?? 0 * inquiryNumber?.noOfTravellers
  //   );
  // }, [inquiryNumber]);

  console.log('render test');

  const onSubmit = (data) => {
    const payload = {
      ...data,
      inquiryNumber: data.inquiryNumber?.inquiryNumber,
      visaFeePerPerson: inquiryNumber?.visaFeePerPerson,
      serviceChargePerPerson: inquiryNumber?.serviceChargePerPerson
    };
    console.log('submitted data: ', payload);
    submitVisaBooking(payload);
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

      <pre>{JSON.stringify(errors, null, 4)}</pre>
      <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
        <section>
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Search Info</h4>
            </div>
            <div className="card-body">
              <div className="row justify-content-lg-between">
                <div className="col-lg-6">
                  <CustomSearchable
                    control={control}
                    name="inquiryNumber"
                    label="Request ID"
                    placeholder="Select Request ID"
                    options={inquiryData}
                    conditions={{
                      getOptionLabel: (option) => option?.inquiryNumber,
                      getOptionValue: (option) => option?.inquiryNumber,
                      isClearable: true
                    }}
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
                        placeholder="Select request ID"
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="preferredJourneyDate"
                        label="Preferred Date of Journey"
                        type="date"
                        isRequired
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="visaModeId"
                        label="Visa Mode"
                        placeholder="Select visa mode"
                        options={selectedBookingDropdowns.visaMode}
                        isRequired
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="visaTypeId"
                        label="Visa Type"
                        placeholder="Select visa type"
                        options={selectedBookingDropdowns.visaType}
                        isRequired
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="visaEntryType"
                        label="Visa Entry Type"
                        placeholder="Select visa entry type"
                        options={selectedBookingDropdowns.visaEntryType}
                        isRequired
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="supplierId"
                        label="Supplier Name"
                        placeholder="Select Supplier Name"
                        options={suppliers}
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
                        name="contactName"
                        label="Customer Name"
                        placeholder="Select request ID"
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="phoneNumber"
                        label="Phone Number"
                        placeholder="Select request ID"
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="email"
                        label="Customer Email Address"
                        placeholder="Select request ID"
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="passportDeliveryMode"
                        label="Passport Delivery Mode"
                        placeholder="Select Passport Delivery Mode"
                        options={deliveryModes}
                        isRequired
                      />
                    </div>
                    {isDeliveryModeCourier && (
                      <div className="col-lg-12">
                        <CustomInput
                          control={control}
                          name="courierAddress"
                          label="Courier address"
                          placeholder="Write courier address here"
                          // inlineLabel={false}
                          isMultiline
                          conditions={{ rows: 2 }}
                          labelCls="col-lg-2"
                          fieldCls="col-lg-10"
                        />
                      </div>
                    )}
                    <div className="col-lg-12">
                      <CustomInput
                        control={control}
                        name="visaServiceShortDescription"
                        label="Visa Service Short Description"
                        placeholder="Write visa service short description here"
                        // inlineLabel={false}
                        isMultiline
                        conditions={{ rows: 2 }}
                        isRequired
                        labelCls="col-lg-2"
                        fieldCls="col-lg-10"
                      />
                    </div>
                    <div className="col-lg-12">
                      <CustomInput
                        control={control}
                        name="noOfTravellers"
                        label="Number of travelers"
                        placeholder="Number of travelers"
                        labelCls="col-lg-2"
                        fieldCls="col-lg-10"
                        isRequired
                        conditions={{ disabled: true }}
                      />
                    </div>
                    <div className="col-lg-12">
                      <CustomInput
                        control={control}
                        name="termsAndCondition"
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
                    className="d-flex flex-column justify-content-end align-items-end gap-2 w-lg-50"
                    style={{ marginLeft: 'auto' }}>
                    <CustomAmountInput
                      control={control}
                      name="totalChargePerPersonInWeb"
                      defaultValue=""
                      label="Per Person Price  :"
                      conditions={{ disabled: true }}
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalSupplierCost"
                      defaultValue=""
                      label="Total Supplier Cost  :"
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalVisaFeeBooking"
                      defaultValue=""
                      label="Visa Fee  :"
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalServiceChargeBooking"
                      defaultValue=""
                      label="Service Charge  :"
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="convinienceFeeBooking"
                      defaultValue=""
                      label="Convenience Fee  :"
                    />
                    {isDeliveryModeCourier && (
                      <CustomAmountInput
                        control={control}
                        name="courierFeeBooking"
                        defaultValue=""
                        label="Courier Fee  :"
                      />
                    )}
                    <CustomAmountInput
                      control={control}
                      name="otherFeeBooking"
                      defaultValue=""
                      label="Other Fee  :"
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalSellingPriceWithoutDiscBooking"
                      defaultValue=""
                      label="Total Selling Price :"
                      isRequired
                      conditions={{ disabled: true }}
                    />
                    <CustomAmountInput
                      control={control}
                      name="discountInAmount"
                      defaultValue=""
                      label="Discount in Amount  :"
                      placeholder={0}
                    />
                    <CustomAmountInput
                      control={control}
                      name="netServiceAmountAfterDiscBooking"
                      defaultValue=""
                      label="Net Service Amount :"
                      isRequired
                      conditions={{ disabled: true }}
                    />
                    <hr />
                    <CustomAmountInput
                      control={control}
                      name="totalPaid"
                      defaultValue=""
                      label="Total Paid Amount   :"
                      isRequired
                      conditions={{ disabled: true }}
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalDue"
                      defaultValue=""
                      label="Total Due Amount   :"
                      isRequired
                      conditions={{ disabled: true }}
                    />
                    <CustomAmountInput
                      control={control}
                      name="grossMargin"
                      defaultValue=""
                      label="Gross Margin   :"
                      isRequired
                      conditions={{ disabled: true }}
                    />
                  </div>
                </div>
              </div>
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Travelers Information</h4>
                </div>
                <div className="card-body">
                  {fields?.length
                    ? fields.map((item, index) => (
                        <TravelerInformation
                          key={item.id}
                          control={control}
                          index={index}
                          name="visaBookingTravellerInfo"
                        />
                      ))
                    : null}

                  {parseInt(noOfTravellers) > fields?.length && (
                    <div className="d-flex justify-content-end my-3">
                      <button
                        className="btn btn-primary"
                        onClick={() => append({})}>
                        Add Traveler
                      </button>
                    </div>
                  )}
                  {errors && (
                    <p className="text-danger m-0">
                      {errors?.visaBookingTravellerInfo?.root?.message}
                    </p>
                  )}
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
              {/* {false ? (
                <BookingInvoiceModal
                  bookingId={0}
                  setShow={() => {}}
                  show={false}
                />
              ) : null} */}
            </Fragment>
          )}
        </section>
        <section className="d-flex justify-content-end align-items-center">
          <button className="btn btn-primary" type="submit">
            Save
          </button>
        </section>
      </form>
    </Fragment>
  );
};

export default VisaBookingSetup;

