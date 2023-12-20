import {
  useTourPatch,
  useTourPost,
  useTourQuery
} from '../../tour-api/tourQueryClient';
import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { declineConfirmation } from '../../tour-utils/swal';
import {
  BookingAction,
  DeclineAction,
  ResponseAction
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { PACKAGE_BOOKING } from '../../constants/constants';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { AdvanceSearchComponentForInquiry } from './AdvanceSearchComponentForInquiry';

const GeneralInquiryList = ({
  allGeneralInquiries,
  refetch,
  isModalOpen,
  setIsModalOpen
}) => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [generalInquiryId, setGeneralInquiryId] = useState(null);
  const [inquiryId, setInquiryId] = useState(null);
  const [inquiryLocation, setInquiryLocation] = useState(null);
  const [inquiryStatus, setInquiryStatus] = useState(null);
  const [name, setName] = useState(null);
  const [mobileNumber, setMobileNumber] = useState(null);
  const [searchedResult, setSearchedResult] = useState([]);
  const [isSearchOn, setIsSearchOn] = useState(false);

  const customerTypes = {
    New: 'Pending',
    Lead: 'Reminder',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  const { mutate: generalInquiryDeclineMutate } = useTourPatch(
    `tourInquiries/decline/${generalInquiryId}`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Tour Inquiry has been declined.`, 'success');
        refetch();
        setGeneralInquiryId(null);
      }
    }
  );
  const generalInquiryDeclineHandler = (tourInquiryId) => {
    if (tourInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setGeneralInquiryId(tourInquiryId);
          generalInquiryDeclineMutate();
        }
      });
    }
  };

  const { data: inquiryNumbers } = useTourQuery(
    [inquiryId],
    `tourInquiries/inquiryNumbers/dropDown`,
    {},
    { inquiryNumber: inquiryId, inquiryType: 1, isHajjUmrah: false }
  );

  const { data: locations } = useTourQuery(
    [inquiryLocation],
    `tourInquiries/inquiryLocations/dropDown`,
    {},
    { inquiryLocation: inquiryLocation, isHajjUmrah: false }
  );
  const inquiryLocations = locations?.map((item) => ({
    label: item,
    value: item
  }));

  const { data: names } = useTourQuery(
    [name],
    `tourInquiries/names/dropDown`,
    {},
    { name: name, inquiryType: 1, isHajjUmrah: false }
  );

  const customerNames = names?.map((item) => ({
    label: item,
    value: item
  }));

  const { data: mobileNumbers } = useTourQuery(
    [mobileNumber],
    `tourInquiries/mobileNumbers/dropDown`,
    {},
    { mobileNumber: mobileNumber, inquiryType: 1, isHajjUmrah: false }
  );
  const contactNumbers = mobileNumbers?.map((item) => ({
    label: item,
    value: item
  }));

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      status: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return value !== null && value !== undefined;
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
    location: null,
    mobile: null,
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

  const resetForm = () => {
    reset(advanceSearchDefault);
    setSearchedResult([]);
    setIsSearchOn(false);
  };

  const { mutate } = useTourPost(
    `/tourInquiries/generalInquiries/search?page=${1}&size=${1000}`,
    {
      onSuccess: (data) => {
        setIsModalOpen(false);
        setSearchedResult(data?.data?.content);
      }
    }
  );
  const onSubmit = (data) => {
    const searchParam = {};
    data?.inquiryNumber
      ? (searchParam.inquiryId = data?.inquiryNumber?.map((item) => item?.id))
      : (searchParam.inquiryId = null);
    data?.location
      ? (searchParam.inquiryLocation = data?.location?.map(
          (item) => item?.value
        ))
      : (searchParam.inquiryLocation = null);
    data?.mobile
      ? (searchParam.mobileNumber = data?.mobile?.map((item) => item?.value))
      : (searchParam.mobileNumber = null);
    data?.name
      ? (searchParam.name = data?.name?.map((item) => item?.value))
      : (searchParam.name = null);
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

  //action function
  const generalInquiryActionFn = (row) => {
    return (
      <>
        <div className="d-flex gap-2 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  inquiryId: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'generalInquiry'
                }
              })
            }
          />
          <ResponseAction
            onCLick={() =>
              navigate('/inquiry-response', {
                state: {
                  selectedData: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'generalInquiry'
                }
              })
            }
          />
          <DeclineAction
            onCLick={() => {
              generalInquiryDeclineHandler(row?.original.tourInquiryId);
            }}
          />
        </div>
      </>
    );
  };
  const GeneralInquiryColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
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
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile</span>
    }),
    columnHelper.accessor('inquiryLocation', {
      header: () => <span>Destination</span>
    }),
    columnHelper.accessor('customerLocation', {
      header: () => <span>Leaving From</span>
    }),
    //
    columnHelper.accessor('preferredJourneyDate', {
      header: () => <span>Preferred Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    }),
    columnHelper.accessor('requirement', {
      header: () => <span>Requirement</span>,
      cell: (p) => (
        <div
          className="text-break d-flex justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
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
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>
    }),

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => (
        <div style={{ padding: '5px' }}>{generalInquiryActionFn(row)}</div>
      )
    })
  ];
  return (
    <Fragment>
      <AdvanceSearchComponentForInquiry
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        setInquiryId={setInquiryId}
        setInquiryLocation={setInquiryLocation}
        setMobileNumber={setMobileNumber}
        setName={setName}
        setInquiryStatus={setInquiryStatus}
        isTour={false}
        packageNames={null}
        inquiryNumbers={inquiryNumbers}
        inquiryLocations={inquiryLocations}
        customerNames={customerNames}
        contactNumbers={contactNumbers}
        control={control}
        resetForm={resetForm}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        errors={errors}
      />
      <CustomTourTableClient
        columns={GeneralInquiryColumns}
        data={isSearchOn ? searchedResult : allGeneralInquiries?.content}
        title="General Inquiry List"
      />
    </Fragment>
  );
};

export default GeneralInquiryList;
