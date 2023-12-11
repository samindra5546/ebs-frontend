import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import CustomSearchable from '../../../tour/components/hook-form-components/CustomSearchable';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components/index';
import { ClaimTable } from '../../../tour/components/package-booking/claim-table.component';
import { PaymentHistoryTable } from '../../../tour/components/package-booking/payment-history-table.component';
import {
  useVisaPost,
  useVisaPut,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import CustomAmountInput from './custom-amount-input';
import { visaBookingSchema } from './schema';
import TravelerInformation from './traveler-information';
import { visaBookingDateFormatter } from '../../visa-utils/dateFormatter';
import CustomDatePicker from '../../../tour/components/hook-form-components/CustomDatePicker';

const VisaBookingSetup = () => {
  const { state } = useLocation();

  console.log({ state });

  const [bookingId, setBookingId] = useState(state?.bookingId);
  const [inquiryNum, setInquiryNum] = useState(null);
  const [inquirySearch, setInquirySearch] = useState(null);
  const [defaultState, setDefaultState] = useState({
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
  });

  const [activeTab, setActiveTab] = useState('booking');
  const [selectedBookingDropdowns, setSelectedBookingDropdowns] = useState({
    visaMode: [],
    visaType: [],
    visaEntryType: []
  });

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useVisaQuery(
    ['inquiry-number'],
    '/visaBooking/inquiryNumber/dropDown'
  );
  const { data: selectedInquiry, isLoading: isSelectedInquiry } = useVisaQuery(
    ['inquiry-number', inquiryNum],
    '/visaBooking/inquiryNumber/dropDown',
    {
      enabled: !!inquiryNum,
      onSuccess: (res) => {
        handleSetDataByInquiryNumber(res?.[0], (data) =>
          setValue('inquiryNumber', data)
        );
      }
    },
    { searchText: inquiryNum }
  );

  const { data: suppliers, isLoading: isSuppliersLoading } = useVisaQuery(
    ['suppliers'],
    '/visaBooking/supplier/dropDown',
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
  const {
    data: bookingDetails,
    isLoading: isBookingDetailsLoading,
    refetch
  } = useVisaQuery(
    ['booking-details', bookingId],
    `/visaBooking/${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  const { mutate: submitVisaBooking } = useVisaPost('/visaBooking', {
    onSuccess: (data) => {
      setBookingId(data?.data?.data);
      reset();
    }
  });

  const { mutate: updateVisaBooking } = useVisaPut(`/visaBooking/${bookingId}`);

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
    defaultValues: defaultState
  });
  console.log(
    '🚀 ~ file: setup.jsx:113 ~ VisaBookingSetup ~ getValues:',
    getValues()
  );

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
      setValue('dateOfInquiry', '');
      setValue('countryName', '');
      setValue('contactName', '');
      setValue('phoneNumber', '');
      setValue('email', '');
      setValue('noOfTravellers', '');
      setValue('visaEntryType', '');
      setValue('visaServiceName', '');
      setValue('visaEntryTypeName', '');
      setValue('visaModeId', '');
      setValue('visaTypeId', '');
      setValue('totalChargePerPersonInWeb', '');
      setValue('totalVisaFeeBooking', '');
      setValue('totalServiceChargeBooking', '');
    }
    if (!data) return;

    handleSetDataByInquiryNumber(data, handler);
  };

  const handleSearchInquiry = (newValue, action) => {
    console.log({ newValue, action });
    // if (action?.action == 'input-change') {
    //   setInquirySearch(newValue);
    // }
  };

  const handleSetDataByInquiryNumber = (data, handler) => {
    setSelectedBookingDropdowns({
      visaEntryType: [
        { value: data?.visaEntryTypeId, label: data?.visaEntryTypeName }
      ],
      visaMode: [{ value: data?.visaModeId, label: data?.visaModeName }],
      visaType: [{ value: data?.visaTypeId, label: data?.visaTypeName }]
    });

    setBookingId(data?.visaBookingId);

    setValue('dateOfInquiry', visaBookingDateFormatter(data?.dateOfInquiry));
    setValue(
      'preferredJourneyDate',
      visaBookingDateFormatter(data?.preferredJourneyDate)
    );
    setValue('countryName', data?.countryName);
    setValue('contactName', data?.contactName);
    setValue('phoneNumber', data?.phoneNumber);
    setValue('email', data?.email);
    setValue('noOfTravellers', data?.noOfTravellers);
    setValue('visaEntryType', data?.visaEntryTypeId);
    setValue('visaModeId', data?.visaModeId);
    setValue('visaTypeId', data?.visaTypeId);
    setValue('visaServiceName', data?.visaServiceName);
    setValue('visaEntryTypeName', data?.visaEntryTypeName);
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

    const total = visaFee + serviceCharge + convinience + courier + other;
    let netAmount = total;

    setValue('totalSellingPriceWithoutDiscBooking', total);
    if (discount) {
      netAmount = total - discount;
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

  const onSubmit = (data) => {
    if (!inquiryNumber?.editable) return;
    const payload = {
      inquiryNumber: data.inquiryNumber?.inquiryNumber,
      visaInquiryId: data?.inquiryNumber?.id,
      dateOfInquiry: data?.dateOfInquiry
        ? new Date(data?.dateOfInquiry).toISOString()
        : null,
      // processingTime: 'string',
      visaFeePerPerson: inquiryNumber?.visaFeePerPerson,
      serviceChargePerPerson: inquiryNumber?.serviceChargePerPerson,
      totalChargePerPersonInWeb: data?.totalChargePerPersonInWeb,
      contactName: data?.contactName,
      phoneNumber: data?.phoneNumber,
      email: data?.email,
      noOfTravellers: data?.noOfTravellers,
      preferredJourneyDate: data?.preferredJourneyDate
        ? new Date(data?.preferredJourneyDate).toISOString()
        : null,
      visaServiceShortDescription: data?.visaServiceShortDescription,
      termsAndCondition: data?.termsAndCondition,
      remarks: data?.remarks,
      passportDeliveryMode: data?.passportDeliveryMode,
      courierAddress: data?.courierAddress,
      totalSupplierCost: data?.totalSupplierCost,
      totalVisaFeeBooking: data?.totalVisaFeeBooking,
      totalServiceChargeBooking: data?.totalServiceChargeBooking,
      convinienceFeeBooking: data?.convinienceFeeBooking,
      courierFeeBooking: data?.courierFeeBooking,
      otherFeeBooking: data?.otherFeeBooking,
      totalSellingPriceWithoutDiscBooking:
        data?.totalSellingPriceWithoutDiscBooking,
      discountInAmount: data?.discountInAmount,
      netServiceAmountAfterDiscBooking: data?.netServiceAmountAfterDiscBooking,
      grossMargin: data?.grossMargin,
      totalPaid: data?.totalPaid,
      totalDue: data?.totalDue,
      visaBookingStatus: data?.visaBookingStatus,
      remarksForStatus: data?.remarksForStatus,
      cancellationDate: data?.cancellationDate,
      visaServiceName: data?.visaServiceName,
      // countryWiseVisaServiceId: data?.countryWiseVisaServiceId,
      visaModeId: data?.visaModeId,
      visaTypeId: data?.visaTypeId,
      visaEntryTypeId: inquiryNumber?.visaEntryTypeId,
      supplierId: data?.supplierId,
      visaBookingTravellerInfo: data?.visaBookingTravellerInfo?.map((item) => ({
        dateOfBirth: item?.dateOfBirth
          ? new Date(item?.dateOfBirth).toISOString()
          : null,
        nationality: item?.nationality,
        travellerName: item?.travellerName,
        passportNumber: item?.passportNumber,
        passportExpiryDate: item?.passportExpiryDate
          ? new Date(item?.passportExpiryDate).toISOString()
          : null
      }))
    };

    if (bookingId) {
      updateVisaBooking(payload);
    } else {
      submitVisaBooking(payload);
    }
  };

  useEffect(() => {
    if (!bookingDetails) return;

    const {
      id,
      inquiryNumber,
      bookingDate,
      visaFeePerPerson,
      serviceChargePerPerson,

      visaBookingStatus,
      remarksForStatus,
      cancellationDate,
      visaServiceName,
      visaInquiryId,
      ...rest
    } = bookingDetails;

    setDefaultState(bookingDetails);
    for (const key in rest) {
      if (Object.hasOwnProperty.call(rest, key)) {
        setValue(key, rest[key]);
      }
    }

    setInquiryNum(bookingDetails?.inquiryNumber);
  }, [bookingDetails]);

  return (
    <Fragment>
      <TourPageTitle
        activeMenu="Visa Service Booking"
        motherMenu="Visa Service"
      />
      <div className="d-flex justify-content-between align-items-center">
        <h2>Visa Service Booking</h2>
        <CreateOrBackToList path="/visa-booking/list" title="Back to List" />
      </div>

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
                    placeholder="Select request ID"
                    options={inquiryData}
                    handleSearch={handleSearchInquiry}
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
                  <CustomDatePicker
                    control={control}
                    name="dateOfInquiry"
                    label="Request Date"
                    conditions={{ disabled: true }}
                  />
                  {/* <CustomInput
                    control={control}
                    name="dateOfInquiry"
                    type="date"
                    label="Request Date"
                    conditions={{ disabled: true, readOnly: true }}
                  /> */}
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
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomDatePicker
                        control={control}
                        name="preferredJourneyDate"
                        label="Preferred Date of Journey"
                        isRequired
                      />
                      {/* <CustomInput
                        control={control}
                        name="preferredJourneyDate"
                        label="Preferred Date of Journey"
                        type="date"
                        handleChange={(e, handler) =>
                          handler(
                            visaBookingDateFormatter(new Date(e?.target?.value))
                          )
                        }
                        isRequired
                      /> */}
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="visaServiceName"
                        label="Visa Service Name"
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="visaEntryTypeName"
                        label="Entry Type"
                        conditions={{ disabled: true, readOnly: true }}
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
                        conditions={{ disabled: true, readOnly: true }}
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
                        conditions={{ disabled: true, readOnly: true }}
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
                        conditions={{ disabled: true, readOnly: true }}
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
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="phoneNumber"
                        label="Phone Number"
                        placeholder="Select request ID"
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="email"
                        label="Customer Email Address"
                        placeholder="Select request ID"
                        conditions={{ disabled: true, readOnly: true }}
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
                        conditions={{ disabled: true, readOnly: true }}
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
                      conditions={{ disabled: true, readOnly: true }}
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalSupplierCost"
                      defaultValue={defaultState?.totalSupplierCost}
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
                      conditions={{ disabled: true, readOnly: true }}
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
                      conditions={{ disabled: true, readOnly: true }}
                    />
                    <hr />
                    <CustomAmountInput
                      control={control}
                      name="totalPaid"
                      defaultValue=""
                      label="Total Paid Amount   :"
                      isRequired
                      conditions={{ disabled: true, readOnly: true }}
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalDue"
                      defaultValue=""
                      label="Total Due Amount   :"
                      isRequired
                      conditions={{ disabled: true, readOnly: true }}
                    />
                    <CustomAmountInput
                      control={control}
                      name="grossMargin"
                      defaultValue=""
                      label="Gross Margin   :"
                      isRequired
                      conditions={{ disabled: true, readOnly: true }}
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
                          conditions={{ disabled: true, readOnly: true }}
                        />
                      </div>
                      <div className="col-lg-6">
                        <CustomInput
                          control={control}
                          name="country"
                          label="Country Name"
                          placeholder="Country Name"
                          conditions={{ disabled: true, readOnly: true }}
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
          <Button
            variant="secondary"
            className="px-5"
            type="submit"
            disabled={!inquiryNumber?.editable}>
            {!!bookingId ? 'Update' : 'Save'}
          </Button>
        </section>
      </form>
    </Fragment>
  );
};

export default VisaBookingSetup;

