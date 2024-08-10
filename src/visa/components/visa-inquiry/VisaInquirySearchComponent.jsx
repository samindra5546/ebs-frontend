import React, { useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { useGetQuery } from '../../../shared/api/Mutations';
import FormLabel from '../../../shared/components/FormLabel';
import {
  CustomAdvanceSelect,
  CustomDatePicker,
  CustomSelect
} from '../../../shared/hook-form-components';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { VisaInquiryStatuses } from '../../../tour/components/tour-inquiry/InquiryStatuses';

export const VisaInquirySearchComponent = ({
  isModalOpen = false,
  setIsModalOpen,
  setSearchState,
  // contactNames = [],
  modes = [],
  countries = [],
  control,
  resetForm,
  handleSubmit,
  onSubmit,
  errors
}) => {
  const handleSearchState = (newValue, action, keyName) => {
    setSearchState((prev) => {
      return {
        ...prev,
        [keyName]: newValue
      };
    });
  };

  const [inquirySearch, setInquirySearch] = useState('');
  const debouncedinquirySearch = useDebounce(inquirySearch, 500);

  const [customerNameSearch, setCustomerNameSearch] = useState('');
  const debouncedCustomerNameSearch = useDebounce(customerNameSearch, 500);

  const { data: inquiryNumbers } = useGetQuery(
    ['inquiry-search-getall', debouncedinquirySearch],
    '/visaInquiries/inquiryNumbers/DropDown',
    {
      enabled: isModalOpen,
      select: (inquiries) =>
        inquiries?.map((inquiry) => ({
          ...inquiry,
          label: inquiry?.inquiryNumber,
          value: inquiry?.id
        }))
    },
    { ...(inquirySearch && { inquiryNumber: debouncedinquirySearch }) }
  );

  const { data: contactNames } = useGetQuery(
    ['visa-inquiry-contact-names-dropdown', debouncedCustomerNameSearch],
    '/visaInquiries/contactNames/DropDown',
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { contactName: debouncedCustomerNameSearch }
  );

  const handleInquiryNumberSearch = (newValue, action) => {
    if (action?.action == 'input-change') {
      setInquirySearch(newValue);
    }
  };
  return (
    <Modal
      show={isModalOpen}
      size="lg"
      onEscapeKeyDown={() => setIsModalOpen(false)}>
      <form className="form-validate" onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header>
          <Modal.Title>Advance Search</Modal.Title>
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
          <div className="row g-4">
            <div className="col-lg-6">
              <CustomAdvanceSelect
                isMultiSelect
                control={control}
                name="inquiryNumber"
                label="Request ID"
                options={inquiryNumbers}
                inlineLabel={false}
                onSearch={handleInquiryNumberSearch}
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
                name="mode"
                label="Visa Mode"
                options={modes}
                inlineLabel={false}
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
                name="country"
                label="Country"
                options={countries}
                inlineLabel={false}
                handleSearch={(newValue, action) =>
                  handleSearchState(newValue, action, 'country')
                }
                isMultiSelect
                conditions={{
                  getOptionLabel: (option) => option?.name,
                  getOptionValue: (option) => option?.id,
                  isClearable: true
                }}
              />
            </div>
            <div className="col-lg-6">
              <CustomSelect
                control={control}
                name="name"
                label="Booking Customer Name"
                options={contactNames}
                inlineLabel={false}
                // handleSearch={(newValue, action) =>
                //   handleSearchState(newValue, action, 'name')
                // }
                handleSearch={(value) => {
                  setCustomerNameSearch(value);
                }}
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
            <div className="col-lg-6">
              <CustomSelect
                control={control}
                name="status"
                label="Inquiry Status"
                options={VisaInquiryStatuses}
                inlineLabel={false}
                isMultiSelect
                conditions={{
                  getOptionLabel: (option) => option?.label,
                  getOptionValue: (option) => option?.value,
                  isClearable: true
                }}
              />
            </div>
            {errors?.search && (
              <div className="col-lg-12">
                <p className="text-danger m-0">{errors?.search?.message}</p>
              </div>
            )}
          </div>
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

