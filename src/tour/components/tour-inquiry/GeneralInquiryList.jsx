import { useTourPatch } from '../../tour-api/tourQueryClient';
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

const GeneralInquiryList = ({ allGeneralInquiries, refetch }) => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [generalInquiryId, setGeneralInquiryId] = useState(null);

  const customerTypes = {
    New: 'Pending',
    Lead: 'Reminder',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  const {
    mutate: generalInquiryDeclineMutate,
    isLoading: generalInquiryDeclineLoading
  } = useTourPatch(`tourInquiries/decline/${generalInquiryId}`, {
    onSuccess: () => {
      Swal.fire('Declined!', `Tour Inquiry has been declined.`, 'success');
      refetch();
      setGeneralInquiryId(null);
    }
  });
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
      <CustomTourTableClient
        columns={GeneralInquiryColumns}
        data={allGeneralInquiries?.content}
        title="General Inquiry List"
      />
    </Fragment>
  );
};

export default GeneralInquiryList;
