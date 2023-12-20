import { Button, Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { CustomSelect } from '../hook-form-components';
import FormLabel from '../common/FormLabel';
import React from 'react';
import CustomDatePicker from '../hook-form-components/CustomDatePicker';
import { InquiryStatuses } from './InquiryStatuses';

export const AdvanceSearchComponentForInquiry = ({
  isModalOpen,
  setIsModalOpen,
  setInquiryId,
  setInquiryLocation,
  setMobileNumber,
  setName,
  setPackageName,
  setInquiryStatus,
  inquiryNumbers,
  inquiryLocations,
  customerNames,
  contactNumbers,
  isTour,
  isHajj,
  packageNames,
  control,
  resetForm,
  handleSubmit,
  onSubmit,
  errors
}) => {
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

  const handleSearchInquiryStatus = (newValue, action) => {
    if (action?.action === 'input-change') {
      setInquiryStatus(newValue);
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
            {!isTour
              ? `General Inquiry Advanced Search`
              : isHajj
                ? `Hajj Inquiry Advanced Search`
                : `Tour Inquiry Advanced Search`}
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
                  name="inquiryNumber"
                  label="Inquiry ID"
                  options={inquiryNumbers}
                  inlineLabel={false}
                  handleSearch={handleSearchInquiryId}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.inquiryNumber,
                    getOptionValue: (option) => option?.inquiryNumber,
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
              {isTour && (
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
              )}
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  name="status"
                  label="Inquiry Status"
                  options={InquiryStatuses}
                  inlineLabel={false}
                  handleSearch={handleSearchInquiryStatus}
                  isMultiSelect
                  conditions={{
                    getOptionLabel: (option) => option?.label,
                    getOptionValue: (option) => option?.value,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-12">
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
