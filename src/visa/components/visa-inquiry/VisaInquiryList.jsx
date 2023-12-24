import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { declineConfirmation } from '../../../tour/tour-utils/swal';
import {
  BookingAction,
  DeclineAction,
  ResponseAction
} from '../common/CustomVisaTableActions';
import {
  useVisaPatch,
  useVisaPost,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { VisaInquirySearchComponent } from './VisaInquirySearchComponent';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';

const VisaInquiryList = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visaInquiryId, setVisaInquiryId] = useState(null);
  const [searchedResult, setSearchedResult] = useState([]);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const initialSearchState = {
    inquiryId: null,
    name: null,
    mode: null,
    country: null,
    status: null
  };

  const [searchState, setSearchState] = useState(initialSearchState);

  const { mutate } = useVisaPost(
    `/visaInquiries/search?page=${1}&size=${1000}`,
    {
      onSuccess: (data) => {
        setIsModalOpen(false);
        setSearchedResult(data?.data?.content);
      }
    }
  );

  const {
    data: visaInquiries,
    isLoading: visaInquiryLoading,
    refetch: visaInquiryRefetch
  } = useVisaQuery(
    [`visa-inquiry`],
    `/visaInquiries?page=${1}&size=${1000}`
    // `/tourInquiries?page=${1}&size=${1000}`
  );

  const { data: inquiryNumbers } = useVisaQuery(
    [searchState?.inquiryId],
    '/visaInquiries/inquiryNumbers/DropDown',
    {},
    { inquiryNumber: searchState.inquiryId }
  );

  const { data: contactNames } = useVisaQuery(
    [searchState?.name],
    '/visaInquiries/contactNames/DropDown',
    { select: (res) => res.map((item) => ({ label: item, value: item })) },
    { contactName: searchState.name }
  );

  const { data: modes } = useVisaQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    {}
  );
  const { data: countries } = useVisaQuery(
    [searchState?.country],
    '/visaInquiries/countryNames/DropDown',
    {},
    { searchText: searchState?.country }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      country: yup.array().of(yup.object()).optional().nullable(),
      mode: yup.number().optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      status: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return (
            value !== null &&
            value !== undefined &&
            Array.isArray(value) &&
            value.length !== 0
          );
        });
        if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: 'To Date cannot be blank when from Date is set'
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: 'From Date cannot be blank when To Date is set'
            });
          }
        } else if (values.fromDate && values.toDate) {
          let fromDate = new Date(values.fromDate);
          let toDate = new Date(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: 'From Date cannot be larger than To Date'
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: ' At least one field must be filled'
          });
        }
        return true;
      }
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
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });

  const onSubmit = (data) => {
    const searchParam = {};
    data?.inquiryNumber
      ? (searchParam.requestId = data?.inquiryNumber?.map((item) => item?.id))
      : (searchParam.requestId = null);
    data?.country
      ? (searchParam.countryId = data?.country?.map((item) => item?.id))
      : (searchParam.countryId = null);
    data?.mode
      ? (searchParam.visaModeId = data?.mode)
      : (searchParam.visaModeId = null);
    data?.name
      ? (searchParam.customerName = data?.name?.map((item) => item?.name))
      : (searchParam.customerName = null);
    data?.status
      ? (searchParam.status = data?.status?.map((item) => item?.value))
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
    setSearchState(initialSearchState);
    reset(advanceSearchDefault);
    setSearchedResult([]);
    setIsSearchOn(false);
  };

  const customerTypes = {
    New: 'Pending',
    Lead: 'Reminder',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  const { mutate: visaInquiryDeclineMutate } = useVisaPatch(
    `visaInquiries/${visaInquiryId}/decline`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Visa Inquiry has been declined.`, 'success');
        visaInquiryRefetch();
        setVisaInquiryId(null);
      }
    }
  );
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
              navigate('/visa-booking', {
                state: {
                  inquiryId: row?.original?.id,
                  inquiryNumber: row?.original?.inquiryNumber
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              navigate('/inquiry-response-visa', {
                state: {
                  selectedData: row?.original.id,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'visa-inquiry-list'
                }
              });
            }}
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
      accessorFn: (row) => `${row?.name} ${row?.email}`,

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
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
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
        <div className="text-break d-flex gap-1 justify-content-center">
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('noOfTravellers', {
      header: () => <span>Number of Travelers</span>,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {row.original.noOfTravellers}
          </div>
        );
      }
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
    }),
    columnHelper.accessor('visaType', {
      header: () => <span>Service Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {row.original.visaType}
          </div>
        );
      }
    }),
    columnHelper.accessor('visaModeName', {
      header: () => <span>Visa Mode</span>
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {customerTypes[row.original.inquiryStatus]}
          </div>
        );
      }
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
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
      <VisaInquirySearchComponent
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        setSearchState={setSearchState}
        inquiryNumbers={inquiryNumbers}
        contactNames={contactNames}
        modes={modes}
        countries={countries}
        control={control}
        resetForm={resetForm}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        errors={errors}
      />

      <TourPageTitle
        activeMenu="Visa Inquiry List"
        motherMenu="Visa Service"
        pageContent="Visa Inquiry List"
      />
      {!visaInquiryLoading && (
        <>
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
            data={isSearchOn ? searchedResult : visaInquiries?.content}
            title="Visa Inquiry List"
          />
        </>
      )}
    </Fragment>
  );
};

export default VisaInquiryList;
