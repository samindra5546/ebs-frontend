import moment from 'moment';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { Controller } from 'react-hook-form';
import { CiFilter } from 'react-icons/ci';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import CustomModal from '../../../shared/components/CustomModal';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  CustomAdvanceSelect,
  CustomDatePicker,
  CustomSelect
} from '../../../shared/hook-form-components/index';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import VisaBookingInvoiceModal from '../booking-details/VisaBookingDetailsInvoiceContainer';
import { VisaBookingListColumns } from './list-table';
import { TableView } from './TableView';

const VisaBookingList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inquirySearch, setInquirySearch] = useState('');
  const [customerNameSearch, setCustomerNameSearch] = useState('');
  const [serviceNameSearch, setServiceNameSearch] = useState('');
  const [countryNameSearch, setCountryNameSearch] = useState('');
  const [isDateTypeSelected, setIsDateTypeSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(false);
  const [inquiryDateSelected, setInquiryDateSelected] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [showPaymentHistoryTableModal, setShowPaymentHistoryTableModal] =
    useState(false);
  const [rowId, setRowID] = useState(false);
  // const [queries, setQueries] = useState();

  const advanceSearchDefault = {
    isBookingDate: false,
    mode: '',
    inquiryNumber: '',
    service: '',
    country: '',
    customerName: '',
    status: '',
    fromDate: '',
    toDate: '',
    bookingStatus: '',
    paymentStatus: '',
    isDateSelected: false
  };
  const advanceSearchSchema = yup
    .object({
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable(),
      customerName: yup.mixed().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return (
            value !== null &&
            value !== undefined &&
            (Array.isArray(value) || typeof value == 'object') &&
            value.length !== 0
          );
        });
        if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: `'To Date' cannot be blank when 'From Date' is set`
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be blank when 'To Date' is set`
            });
          }
        } else if (isDateTypeSelected && (!values.fromDate || !values.toDate)) {
          return schema.createError({
            path: 'isBookingDate',
            message: 'Date must be selected '
          });
        } else if (!isDateTypeSelected && (values.fromDate || values.toDate)) {
          return schema.createError({
            path: 'isBookingDate',
            message: 'Date Type must be selected when date is specified'
          });
        } else if (values.fromDate && values.toDate) {
          let fromDate = formattedDate(values.fromDate);
          let toDate = formattedDate(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be larger than 'To Date'`
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: 'At least one field must be filled'
          });
        }
        return true;
      }
    });

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useHookForm({
    schema: advanceSearchSchema,
    defaultValues: advanceSearchDefault
  });

  //pagination
  const { page, size, setPagination } = useUrlPagination();

  const [queries, setQueries] = useState({
    pageNumber: page,
    pageSize: size,
    isAdvancedSearch: false
  });

  const navigate = useNavigate();

  const { mutate, data, isLoading } = usePostMutation(`/visaBooking/getAll`, {
    isDisableToaster: true,
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
      const { content, ...rest } = res.data;
      setPagination(rest);
    }
  });

  const formattedDate = (date) => {
    const offset = new Date().getTimezoneOffset();

    const adjustedDate = moment.utc(date).add(offset, 'minutes');

    return adjustedDate.format('YYYY-MM-DD');
  };

  const paymentStatuses = [
    {
      value: 1,
      label: 'Unpaid'
    },
    {
      value: 2,
      label: 'Partially Paid'
    },
    {
      value: 3,
      label: 'Fully Paid'
    }
  ];

  const debouncedInquirySearchTerm = useDebounce(inquirySearch, 500);
  const debouncedCustomerNameSearchTerm = useDebounce(customerNameSearch, 500);
  const debouncedServiceName = useDebounce(serviceNameSearch, 500);
  const debouncedCountryName = useDebounce(countryNameSearch, 500);

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useGetQuery(
    [`inquiry-number, ${debouncedInquirySearchTerm}`],
    '/visaBooking/visaBookingInquiryNumber',
    {
      enabled: isModalOpen
    },
    {
      searchText: debouncedInquirySearchTerm
    }
  );
  const { data: services, isLoading: isServicesLoading } = useGetQuery(
    [`services , ${debouncedServiceName}`],
    '/countryWiseVisaService/countryWiseVisaService/dropDown',
    {
      enabled: isModalOpen
    },
    {
      visaServiceName: debouncedServiceName
    }
  );
  const { data: modes, isLoading: isModesLoading } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      enabled: isModalOpen
    }
  );
  const { data: countries, isLoading: isCountriesLoading } = useGetQuery(
    [`countries , ${debouncedCountryName}`],
    '/countryWiseVisaService/visaCountry/dropDown',
    {
      enabled: isModalOpen
    },
    {
      countryName: debouncedCountryName
    }
  );
  const { data: bookingStatuses, isLoading: isbookingStatuseLoading } =
    useGetQuery(['bookingStatuses'], '/visaBooking/bookingStatusDropdown', {
      enabled: isModalOpen
    });
  const { data: customerNames, isLoading: isCustomerNamesLoading } =
    useGetQuery(
      ['customer-names', debouncedCustomerNameSearchTerm],
      '/visaBooking/customerName/dropDown',
      {
        enabled: isModalOpen
      },
      {
        customerName: debouncedCustomerNameSearchTerm
      }
    );

  const handleSearchInquiry = (newValue, action) => {
    if (action?.action == 'input-change') {
      setInquirySearch(newValue);
    }
  };
  const handleCustomerNameSearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setCustomerNameSearch(newValue);
    }
  };
  const handleServiceNameSearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setServiceNameSearch(newValue);
    }
  };
  const handleCountryNameSearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setCountryNameSearch(newValue);
    }
  };

  const onSubmit = (data) => {
    const formData = { pageNumber: 1, pageSize: 10 };
    if (data?.inquiryNumber)
      formData.requestId = data?.inquiryNumber?.map((item) => item?.bookingId);
    if (data?.service)
      formData.visaServiceName = data?.service?.map((item) => item?.id);

    if (data?.mode) formData.visaModeId = data?.mode?.map((item) => item?.id);

    if (data?.country)
      formData.countryId = data?.country?.map((item) => item?.id);
    if (data?.customerName?.name)
      formData.customerName = data?.customerName?.name;

    if (data?.bookingStatus)
      formData.bookingStatus = data?.bookingStatus?.map((item) => item?.id);

    if (data?.paymentStatus)
      formData.paymentStatus = data?.paymentStatus?.map((item) => item?.id);

    if (data?.fromDate)
      formData.fromDate = formattedDate(moment(data?.fromDate).toDate());
    if (data?.toDate)
      formData.toDate = formattedDate(
        moment(data?.toDate).add(1, 'days').toDate()
      );

    if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === false
    ) {
      formData.isBookingDate = false;
    } else if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === true
    ) {
      formData.isBookingDate = true;
    }
    setQueries(() => {
      mutate({ ...formData, isAdvancedSearch: true });

      return { ...formData, isAdvancedSearch: true };
    });
  };

  const refetchVisaBookingList = () => mutate(queries);

  const handleReset = () => {
    reset();
    setQueries(() => {
      const data = { pageNumber: 1, pageSize: 10, isAdvancedSearch: false };
      mutate(data);
      return data;
    });
  };

  useEffect(() => {
    setQueries((prevState) => {
      const updatedState = { ...prevState, pageNumber: page, pageSize: size };
      mutate(updatedState);
      return updatedState;
    });
  }, [page, size]);

  function handleModalOpen(bookingId, modalType) {
    setBookingId(bookingId);
    if (modalType === 'payment_history') {
      setShowPaymentHistoryTableModal(true);
    } else if (modalType === 'mail_invoice') {
      setRowID(bookingId);
    }
  }

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Visa Service Booking List'}
        motherMenu="Visa Service"
        pageContent={'Visa Booking List : Visa Booking'}
      />

      {/* <CreateOrBackToList path="/visa-booking" title="Create" /> */}
      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          className="btn btn-secondary"
          style={{ backgroundColor: '#362465', color: 'white' }}
          onClick={() => {
            navigate('/visa-booking-list/create');
          }}>
          Create
        </button>
        <button
          className="border border-secondary rounded px-3 py-1"
          onClick={() => setIsModalOpen(true)}>
          <CiFilter className="fs-3" />
        </button>
      </div>

      <Modal
        show={isModalOpen}
        size="lg"
        onEscapeKeyDown={() => setIsModalOpen(false)}>
        <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
          <Modal.Header>
            <Modal.Title>Advance Search</Modal.Title>
            <IoIosCloseCircleOutline
              onClick={handleReset}
              style={{
                width: '32px',
                height: '32px',
                color: 'red',
                cursor: 'pointer'
              }}
            />
          </Modal.Header>
          <Modal.Body>
            <form>
              <div className="row g-4 position-relative">
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="inquiryNumber"
                    label="Request ID"
                    options={inquiryData}
                    inlineLabel={false}
                    handleSearch={handleSearchInquiry}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.inquiryNumber,
                      getOptionValue: (option) => option?.inquiryNumber,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="service"
                    label="Visa Service Name"
                    options={services}
                    inlineLabel={false}
                    isMultiSelect
                    onSearch={handleServiceNameSearch}
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="bookingStatus"
                    label="Visa Booking Status"
                    options={bookingStatuses?.map((option) => ({
                      displayName: option.name,
                      id: option.value
                    }))}
                    inlineLabel={false}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="paymentStatus"
                    label="Payment Status"
                    options={paymentStatuses?.map((option) => ({
                      displayName: option.label,
                      id: option.value
                    }))}
                    inlineLabel={false}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomSelect
                    control={control}
                    name="mode"
                    label="Visa Mode"
                    options={modes}
                    inlineLabel={false}
                    isMultiSelect
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="country"
                    label="Country"
                    options={countries}
                    inlineLabel={false}
                    isMultiSelect
                    onSearch={handleCountryNameSearch}
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.id,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="customerName"
                    label="Booking Customer Name"
                    options={customerNames}
                    inlineLabel={false}
                    onSearch={handleCustomerNameSearch}
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.name,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-12">
                  <div className="row">
                    <FormLabel title="Date Type" />
                    <Controller
                      name="isBookingDate"
                      control={control}
                      render={({
                        field: { onChange },
                        fieldState: { error }
                      }) => (
                        <div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              checked={inquiryDateSelected}
                              onChange={() => {
                                onChange(false);
                                setIsDateTypeSelected(() => true);
                                setInquiryDateSelected(() => true);
                                setBookingDateSelected(() => false);
                              }}
                              id="isBookingDate1"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isBookingDate1">
                              Inquiry Date
                            </label>
                          </div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              checked={bookingDateSelected}
                              onChange={() => {
                                onChange(true);
                                setIsDateTypeSelected(() => true);
                                setBookingDateSelected(() => true);
                                setInquiryDateSelected(() => false);
                              }}
                              id="isBookingDate2"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isBookingDate2">
                              Booking Date
                            </label>
                          </div>
                          {error && (
                            <div className="col-lg-6 mb-2">
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    />
                  </div>
                  <div className="row mt-1">
                    <div className="col-lg-6">
                      <FormLabel title="From Date" />
                      <CustomDatePicker
                        control={control}
                        name="fromDate"
                        type="date"
                        hideLabel
                      />
                    </div>
                    <div className="col-lg-6">
                      <FormLabel title="To Date" />
                      <CustomDatePicker
                        control={control}
                        name="toDate"
                        type="date"
                        hideLabel
                      />
                    </div>
                  </div>
                  {errors?.date && (
                    <div className="col-lg-6 mt-2">
                      <p className="text-danger m-0">{errors?.date?.message}</p>
                    </div>
                  )}
                </div>

                {errors?.search && (
                  <div className="col-lg-6 mt-2">
                    <p className="text-danger m-0">{errors?.search?.message}</p>
                  </div>
                )}
              </div>
            </form>
          </Modal.Body>
          <Modal.Footer>
            <div className="w-100 d-flex justify-content-end align-items-center gap-2">
              <Button
                variant="secondary"
                className="px-5"
                type="submit"
                disabled={isLoading}>
                Search
              </Button>
              <Button
                variant="outline-secondary"
                className="px-5"
                onClick={() => {
                  reset(advanceSearchDefault);
                  setIsDateTypeSelected(false);
                  setBookingDateSelected(false);
                  setInquiryDateSelected(false);
                  // handleReset();
                }}
                disabled={isLoading}>
                Reset
              </Button>
            </div>
          </Modal.Footer>
        </form>
      </Modal>

      <CustomTable
        isLoading={isLoading}
        columns={VisaBookingListColumns(handleReset, handleModalOpen)}
        data={data?.data?.content}
        title="Visa Service Booking List"
        serverPagination
      />

      <CustomModal
        title="Payment History"
        showModal={showPaymentHistoryTableModal}
        onClose={() => {
          setBookingId('');
          setShowPaymentHistoryTableModal(false);
        }}>
        <TableView bookingId={bookingId} />
      </CustomModal>

      <VisaBookingInvoiceModal
        notificationArea="VISA_BOOKING_PAYMENT"
        bookingId={bookingId}
        setShow={setRowID}
        show={rowId}
      />
    </Fragment>
  );
};

export default VisaBookingList;

