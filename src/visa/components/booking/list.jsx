import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { CreateOrBackToList } from '../../../tour/components/common/CustomTourTableActions';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import FormLabel from '../../../tour/components/common/FormLabel';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components';
import CustomSearchable from '../../../tour/components/hook-form-components/CustomSearchable';
import { useVisaPost, useVisaQuery } from '../../visa-api/visaQueryClient';
import { VisaBookingListColumns } from './list-table';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import { CiFilter } from 'react-icons/ci';

const VisaBookingList = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // const [queries, setQueries] = useState();
  const queries = {
    pageNumber: 1,
    pageSize: 100,
    isBookingDate: true
  };

  const advanceSearchDefault = {};
  const advanceSearchSchema = yup.object().shape({});

  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });
  console.log(
    '🚀 ~ file: list.jsx:45 ~ VisaBookingList ~ getValues:',
    getValues()
  );

  const navigate = useNavigate();
  const { mutate, data, isLoading } = useVisaPost(`/visaBooking/getAll`, {
    onSuccess: () => {
      isModalOpen && setIsModalOpen(false);
    }
  });

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useVisaQuery(
    ['inquiry-number'],
    '/visaBooking/inquiryNumber/dropDown',
    {
      enabled: isModalOpen
    }
  );
  const { data: services, isLoading: isServicesLoading } = useVisaQuery(
    ['services'],
    '/countryWiseVisaService/countryWiseVisaService/dropDown',
    {
      enabled: isModalOpen
    }
  );
  const { data: modes, isLoading: isModesLoading } = useVisaQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {
      enabled: isModalOpen
    }
  );
  const { data: countries, isLoading: isCountriesLoading } = useVisaQuery(
    ['countries'],
    '/countryWiseVisaService/visaCountry/dropDown',
    {
      enabled: isModalOpen
    }
  );
  const { data: customerNames, isLoading: isCustomerNamesLoading } =
    useVisaQuery(['customer-names'], '/visaBooking/customerName/dropDown', {
      enabled: isModalOpen
    });

  const onSubmit = (data) => {
    console.log({ data });
    if (data?.inquiryNumber?.inquiryNumber)
      queries.requestId = data?.inquiryNumber?.map((item) => item?.id);
    if (data?.service?.id)
      queries.visaServiceName = data?.service?.map((item) => item?.id);
    if (data?.mode?.id)
      queries.visaModeId = data?.mode?.map((item) => item?.id);
    if (data?.country?.id)
      queries.countryId = data?.country?.map((item) => item?.id);
    if (data?.customerName) queries.customerName = data?.customerName;
    if (data?.fromDate)
      queries.fromDate = new Date(data?.fromDate).toISOString();
    if (data?.toDate) queries.toDate = new Date(data?.toDate).toISOString();
    if (data?.status) queries.paymentStatus = data?.status;
    if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === false
    ) {
      queries.isBookingDate = false;
    } else if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === true
    ) {
      queries.isBookingDate = true;
    }

    mutate(queries);
  };

  const refetchVisaBookingList = () => mutate(queries);

  useEffect(() => {
    refetchVisaBookingList();
  }, []);

  return (
    <Fragment>
      <TourPageTitle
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
            navigate('/visa-booking');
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
              onClick={() => setIsModalOpen(false)}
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
                    label="Request ID"
                    options={inquiryData}
                    inlineLabel={false}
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
                    name="service"
                    label="Visa Service Name"
                    options={services}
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
                  <CustomSelect
                    control={control}
                    name="country"
                    label="Country"
                    options={countries}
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
                    name="customerName"
                    label="Booking Customer Name"
                    options={customerNames}
                    inlineLabel={false}
                    conditions={{
                      getOptionLabel: (option) => option?.displayName,
                      getOptionValue: (option) => option?.name,
                      isClearable: true
                    }}
                  />
                </div>
                <div className="col-lg-6">
                  <FormLabel title="Date Range" />
                  <div className="row">
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="fromDate"
                        type="date"
                        hideLabel
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomInput
                        control={control}
                        name="toDate"
                        type="date"
                        hideLabel
                      />
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div>
                    <FormLabel title="Status" />
                    <Controller
                      name="status"
                      control={control}
                      render={({ field: { value, onChange } }) => (
                        <div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              value="partial"
                              checked={value === 'partial'}
                              onChange={() => {
                                onChange('partial');
                              }}
                              id="status1"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="status1">
                              Partial
                            </label>
                          </div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              value="full"
                              checked={value === 'full'}
                              onChange={() => {
                                onChange('full');
                              }}
                              id="status2"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="status2">
                              Full
                            </label>
                          </div>
                          <div className="form-check form-check-inline cursor-pointer">
                            <input
                              className="form-check-input me-0"
                              type="radio"
                              value="unpaid"
                              checked={value === 'unpaid'}
                              onChange={() => {
                                onChange('unpaid');
                              }}
                              id="status3"
                            />
                            <label
                              className="form-check-label"
                              htmlFor="status3">
                              Unpaid
                            </label>
                          </div>
                        </div>
                      )}
                    />
                  </div>
                </div>
                <div className="col-lg-6">
                  <div>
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
                </div>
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
                  reset();
                  refetchVisaBookingList();
                }}
                disabled={isLoading}>
                Reset
              </Button>
            </div>
          </Modal.Footer>
        </form>
      </Modal>

      <CustomTourTableClient
        columns={VisaBookingListColumns}
        data={data?.data?.content ?? []}
        title="Visa Service Booking List"
      />
    </Fragment>
  );
};

export default VisaBookingList;

