import { Button, Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { Controller } from 'react-hook-form';
import React from 'react';
import { CustomSelect } from '../hook-form-components';
import FormLabel from '../common/FormLabel';
import CustomDatePicker from '../hook-form-components/CustomDatePicker';

export const AdvanceSearchBookingComponent = ({
  isModalOpen,
  setIsModalOpen,
  setBookingId,
  setInquiryId,
  setInquiryLocation,
  setMobileNumber,
  setName,
  setPackageName,
  setIsDateSelected,
  bookingNumbers,
  inquiryNumbers,
  inquiryLocations,
  customerNames,
  contactNumbers,
  isHajj,
  packageNames,
  control,
  resetForm,
  handleSubmit,
  onSubmit,
  errors
}) => {
  const handleSearchBookingId = (newValue, action) => {
    if (action?.action === 'input-change') {
      setBookingId(newValue);
    }
  };
  const handleSearchInquiryId = (newValue, action) => {
    if (action?.action === 'input-change') {
      setInquiryId(newValue);
    }
  };

  const handleSearchInquiryLocation = (newValue, action) => {
    if (action?.action === 'input-change') {
      setInquiryLocation(newValue);
    }
  };

  const handleSearchMobileNumber = (newValue, action) => {
    if (action?.action === 'input-change') {
      setMobileNumber(newValue);
    }
  };

  const handleSearchName = (newValue, action) => {
    if (action?.action === 'input-change') {
      setName(newValue);
    }
  };

  const handleSearchPackageName = (newValue, action) => {
    if (action?.action === 'input-change') {
      setPackageName(newValue);
    }
  };
  return (
    <Modal
      show={isModalOpen}
      size="lg"
      onEscapeKeyDown={() => setIsModalOpen(false)}>
      <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header>
          <Modal.Title>
            {isHajj
              ? `Booked Hajj Package Advanced Search`
              : `Booked Tour Package Advanced Search`}
          </Modal.Title>
          <IoIosCloseCircleOutline
            onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}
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
            <div className="row g-4">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="bookingNumber"
                  label="Booking ID"
                  options={bookingNumbers}
                  inlineLabel={false}
                  handleSearch={handleSearchBookingId}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.bookingNumber,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="inquiryNumber"
                  label="Inquiry ID"
                  options={inquiryNumbers}
                  inlineLabel={false}
                  handleSearch={handleSearchInquiryId}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.inquiryNumber,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="name"
                  label="User Name"
                  options={customerNames}
                  inlineLabel={false}
                  handleSearch={handleSearchName}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="mobile"
                  label="Mobile Number"
                  options={contactNumbers}
                  inlineLabel={false}
                  handleSearch={handleSearchMobileNumber}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="package"
                  label="Package Name"
                  options={packageNames}
                  inlineLabel={false}
                  handleSearch={handleSearchPackageName}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.packageName,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="location"
                  label="Inquiry Location"
                  options={inquiryLocations}
                  inlineLabel={false}
                  handleSearch={handleSearchInquiryLocation}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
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
                    render={({ field: { value, onChange } }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            value={false}
                            checked={value === false}
                            onChange={() => {
                              onChange(false);
                              setIsDateSelected(true);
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
                            value={true}
                            checked={value === true}
                            onChange={() => {
                              onChange(true);
                              setIsDateSelected(true);
                            }}
                            id="isBookingDate2"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="isBookingDate2">
                            Booking Date
                          </label>
                        </div>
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
              <div className="col-lg-12">
                <div className="col-lg-8">
                  <FormLabel title="Booking Status" />
                  <Controller
                    name="bookingStatus"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 1}
                            onChange={() => {
                              onChange(1);
                            }}
                            id="requested"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="requested">
                            Requested
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 2}
                            onChange={() => {
                              onChange(2);
                            }}
                            id="pending"
                          />
                          <label className="form-check-label" htmlFor="pending">
                            Pending
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 3}
                            onChange={() => {
                              onChange(3);
                            }}
                            id="confirmed"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="confirmed">
                            Confirmed
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 4}
                            onChange={() => {
                              onChange(4);
                            }}
                            id="cancelled"
                          />
                          <label
                            className="form-check-label"
                            htmlFor="cancelled">
                            Cancelled
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>
                <div className="col-lg-6 mt-1">
                  <FormLabel title="Payment Status" />
                  <Controller
                    name="paymentStatus"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 1}
                            onChange={() => {
                              onChange(1);
                            }}
                            id="unpaid"
                          />
                          <label className="form-check-label" htmlFor="unpaid">
                            Unpaid
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 2}
                            onChange={() => {
                              onChange(2);
                            }}
                            id="partial"
                          />
                          <label className="form-check-label" htmlFor="partial">
                            Partially Paid
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 3}
                            onChange={() => {
                              onChange(3);
                            }}
                            id="full"
                          />
                          <label className="form-check-label" htmlFor="full">
                            Full Paid
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>
              </div>
              {errors?.search && (
                <div className="col-lg-12">
                  <p className="text-danger m-0">{errors?.search?.message}</p>
                </div>
              )}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <div className="w-100 d-flex justify-content-end align-items-center gap-2">
            <Button variant="secondary" className="px-5" type="submit">
              Search
            </Button>
            <Button
              variant="outline-secondary"
              className="px-5"
              type="reset"
              onClick={() => resetForm()}>
              Reset
            </Button>
          </div>
        </Modal.Footer>
      </form>
    </Modal>
  );
};
