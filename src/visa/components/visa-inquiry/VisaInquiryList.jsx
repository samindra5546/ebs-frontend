import { useTourPatch } from '../../../tour/tour-api/tourQueryClient';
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

const VisaInquiryList = ({ allVisaInquiries, refetch }) => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [visaInquiryId, setVisaInquiryId] = useState(null);

  const customerTypes = {
    Reminder: 'Lead',
    Pending: 'New',
    Declined: 'Declined',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  const {
    mutate: visaInquiryDeclineMutate,
    isLoading: visaInquiryDeclineLoading
  } = useTourPatch(`tourInquiries/decline/${visaInquiryId}`, {
    onSuccess: () => {
      Swal.fire('Declined!', `Visa Inquiry has been declined.`, 'success');
      refetch();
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
              visaInquiryDeclineHandler(row?.original.tourInquiryId);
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
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    }),
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Request ID</span>
    }),
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile</span>
    }),
    columnHelper.accessor('serviceType', {
      header: () => <span>Service Type</span>
    }),
    columnHelper.accessor('country', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('departureDate', {
      header: () => <span>Preferred Journey Date</span>,
      cell: (p) => (
        <>
          <div className="text-break">{dateFormatter(p.getValue())}</div>
        </>
      )
    }),
    columnHelper.accessor('noOfTravelers', {
      header: () => <span>Number of Travelers</span>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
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
      <CustomTourTableClient
        columns={VisaInquiryColumns}
        data={allVisaInquiries?.content}
        title="General Inquiry List"
      />
    </Fragment>
  );
};

export default VisaInquiryList;
