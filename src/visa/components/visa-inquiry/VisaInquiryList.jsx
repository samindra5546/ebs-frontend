import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { declineConfirmation } from '../../../tour/tour-utils/swal';
import {
  BookingAction,
  DeclineAction,
  ResponseAction
} from '../../../tour/components/common/CustomTourTableActions';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';
import { dateFormatter } from '../../../tour/tour-utils/dateFormatter';
import {
  useVisaPatch,
  useVisaPost,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import { Button, Modal } from 'react-bootstrap';
import { IoIosCloseCircleOutline } from 'react-icons/io';
import CustomSearchable from '../../../tour/components/hook-form-components/CustomSearchable';
import { CustomInput } from '../../../tour/components/hook-form-components';
import FormLabel from '../../../tour/components/common/FormLabel';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const VisaInquiryList = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visaInquiryId, setVisaInquiryId] = useState(null);
  const [allContents, setAllContents] = useState([]);
  const [searchedResult, setSearchedResult] = useState([]);
  const [isSearchOn, setIsSearchOn] = useState(false);

  const { mutate } = useVisaPost(
    `/visaInquiries/search?page=${1}&size=${1000}`,
    {
      onSuccess: (data) => {
        setIsModalOpen(false);
        setSearchedResult(data?.data?.content);
      }
    }
  );

  const { refetch: visaInquiryRefetch } = useVisaQuery(
    [`visa-inquiry`],
    `/visaInquiries?page=${1}&size=${1000}`,
    {
      onSuccess: (data) => {
        setAllContents(data.content);
      }
    }
    // `/tourInquiries?page=${1}&size=${1000}`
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

  const advanceSearchSchema = yup.object({
    inquiryNumber: yup.object().optional().nullable(),
    country: yup.object().optional().nullable(),
    mode: yup.object().optional().nullable(),
    name: yup.object().optional().nullable(),
    status: yup.number().optional().nullable(),
    fromDate: yup
      .string()
      .test('isAcceptedDate', '', (value, scheme) => {
        let toDate = scheme.parent.toDate;
        if (value && !toDate) {
          return scheme.createError({
            message: 'End date cannot be empty when start date is selected'
          });
        } else if (value && toDate) {
          clearErrors();
          let fromDate = new Date(value);
          toDate = new Date(toDate);
          if (fromDate > toDate) {
            scheme.createError({
              message: 'StartDate cannot be larger than End date'
            });
          } else {
            return value;
          }
        }
      })
      .optional()
      .nullable(),
    toDate: yup
      .string()
      .test('isAcceptedDate', '', (value, scheme) => {
        let fromDate = scheme.parent.fromDate;
        if (value && !fromDate) {
          return scheme.createError({
            message: 'Start date cannot be empty when empty date is selected'
          });
        } else if (value && fromDate) {
          clearErrors();
          let toDate = new Date(value);
          fromDate = new Date(fromDate);
          if (fromDate > toDate) {
            scheme.createError({
              message: 'StartDate cannot be larger than End date'
            });
          } else {
            return value;
          }
        }
      })
      .optional()
      .nullable()
  });
  const advanceSearchDefault = {
    inquiryNumber: null,
    country: null,
    mode: null,
    name: null,
    status: null,
    fromDate: null,
    toDate: null
  };
  const {
    handleSubmit,
    control,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });

  const onSubmit = (data) => {
    console.log(data)
    const searchParam = {};
    data?.inquiryNumber
      ? (searchParam.requestId = data?.inquiryNumber?.inquiryNumber)
      : (searchParam.requestId = null);
    data?.country
      ? (searchParam.countryId = data?.country?.id)
      : (searchParam.countryId = null);
    data?.mode
      ? (searchParam.visaModeId = data?.mode?.id)
      : (searchParam.visaModeId = null);
    data?.name
      ? (searchParam.customerName = data?.name?.name)
      : (searchParam.customerName = null);
    data?.status
      ? (searchParam.status = data?.status)
      : (searchParam.status = null);
    data?.fromDate
      ? (searchParam.startDate = new Date(data?.fromDate).toISOString())
      : (searchParam.startDate = null);
    data?.toDate
      ? (searchParam.endDate = new Date(data?.toDate).toISOString())
      : (searchParam.endDate = null);
    mutate(searchParam);
    setIsSearchOn(true);
  };

  const resetForm = () => {
    reset(advanceSearchDefault);
    setSearchedResult([]);
    setIsModalOpen(false);
    setIsSearchOn(false);
  };

  const customerTypes = {
    New: 'Pending',
    Reminder: 'Lead',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  const {
    mutate: visaInquiryDeclineMutate,
    isLoading: visaInquiryDeclineLoading
  } = useVisaPatch(`visaInquiries/${visaInquiryId}/decline`, {
    onSuccess: () => {
      Swal.fire('Declined!', `Visa Inquiry has been declined.`, 'success');
      visaInquiryRefetch();
      setVisaInquiryId(null);
    }
  });
  const visaInquiryDeclineHandler = (visaInquiryId) => {
    if (visaInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setVisaInquiryId(visaInquiryId);
          visaInquiryDeclineMutate();
        }
      });
    }
  };

  //action function
  const visaInquiryActionFn = (row) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate('/package-booking/inquiry/create', {
                state: {
                  inquiryId: row?.original.id,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'visa-inquiry-list'
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              console.log(row?.original)
              navigate('/inquiry-response-visa', {
                state: {
                  selectedData: row?.original.id,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'visa-inquiry-list'
                }
              })}
            }
          />
          <DeclineAction
            onCLick={() => {
              visaInquiryDeclineHandler(row?.original?.id);
            }}
          />
        </div>
      </>
    );
  };
  const VisaInquiryColumns = [
    columnHelper.accessor('tagIdentifier', {
      header: () => <span>Personal Info</span>,

      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span className="class-for-name">{row.original.name}</span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('dateOfInquiry', {
      header: () => <span>Date of Inquiry</span>,
      cell: (p) => (
        <>
          <span className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </span>
        </>
      )
    }),
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Request ID</span>
    }),
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile</span>
    }),
    columnHelper.accessor('country', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('departureDate', {
      header: () => <span>Preferred Journey Date</span>,
      cell: (p) => (
        <>
          <span className="text-break">{dateFormatter(p.getValue())}</span>
        </>
      )
    }),
    columnHelper.accessor('noOfTravellers', {
      header: () => <span>Number of Travelers</span>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
    }),
    columnHelper.accessor('visaType', {
      header: () => <span>Service Type</span>
    }),
    columnHelper.accessor('visaModeName', {
      header: () => <span>Visa Mode</span>
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div>
            <span className="class-for-name">
              {customerTypes[row.original.inquiryStatus]}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    }),
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>
    }),

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => visaInquiryActionFn(row)
    })
  ];
  return (
    <Fragment>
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
            <div className="row g-4">
              <div className="col-lg-6">
                <CustomSearchable
                  control={control}
                  name="inquiryNumber"
                  label="Request ID"
                  options={allContents}
                  inlineLabel={false}
                  conditions={{
                    getOptionLabel: (option) => option?.inquiryNumber,
                    getOptionValue: (option) => option?.inquiryNumber,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSearchable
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
                <CustomSearchable
                  control={control}
                  name="country"
                  label="Country"
                  options={countries}
                  inlineLabel={false}
                  conditions={{
                    getOptionLabel: (option) => option?.displayName,
                    getOptionValue: (option) => option?.id,
                    isClearable: true
                  }}
                />
              </div>
              <div className="col-lg-6">
                <CustomSearchable
                  control={control}
                  name="name"
                  label="Booking Customer Name"
                  options={allContents}
                  inlineLabel={false}
                  conditions={{
                    getOptionLabel: (option) => option?.name,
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
              <div className="col-lg-6"></div>
              <div className="col-lg-12">
                <div>
                  <FormLabel title="Inquiry Status" />
                  <Controller
                    name="status"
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
                            id="status1"
                          />
                          <label className="form-check-label" htmlFor="status1">
                            Pending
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
                            id="status2"
                          />
                          <label className="form-check-label" htmlFor="status2">
                            Lead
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
                            id="status3"
                          />
                          <label className="form-check-label" htmlFor="status3">
                            Booked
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
                            id="status4"
                          />
                          <label className="form-check-label" htmlFor="status3">
                            Declined
                          </label>
                        </div>
                        <div className="form-check form-check-inline cursor-pointer">
                          <input
                            className="form-check-input me-0"
                            type="radio"
                            checked={value === 5}
                            onChange={() => {
                              onChange(5);
                            }}
                            id="status5"
                          />
                          <label className="form-check-label" htmlFor="status3">
                            Closed
                          </label>
                        </div>
                      </div>
                    )}
                  />
                </div>
              </div>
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

      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <CustomTourTableClient
        columns={VisaInquiryColumns}
        data={isSearchOn ? searchedResult : allContents}
        title="Visa Inquiry List"
      />
    </Fragment>
  );
};

export default VisaInquiryList;
