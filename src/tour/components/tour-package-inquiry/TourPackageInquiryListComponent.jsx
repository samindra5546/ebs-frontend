import { useTourPatch } from '$tour-api/tourQueryClient';
import { dateFormatter } from '$utilities/dateFormatter';
import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { declineConfirmation } from '../../tour-utils/swal';
import {
  DeclineAction,
  ResponseAction
} from '../common/CustomTourTableActions';
import { CustomTourTableClient } from '../common/CustomTourTableClient';

const TourPackageInquiryListComponent = ({ allPackageInquiries, refetch }) => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();
  const [generalInquiryId, setGeneralInquiryId] = useState(null);

  const customerTypes = {
    Reminder: 'New',
    Pending: 'Lead',
    Declined: 'Closed',
    Closed: 'Closed',
    Booked: 'Booked'
  };

  //decline mutate
  //   const {
  //     mutate: generalInquiryDeclineMutate,
  //     isLoading: generalInquiryDeclineLoading
  //   } = useTourPatch(`tourInquiries/decline/${generalInquiryId}`, {
  //     onSuccess: () => {
  //       Swal.fire('Declined!', `Tour Inquiry has been declined.`, 'success');
  //       refetch();
  //       setGeneralInquiryId(null);
  //     }
  //   });
  //   const generalInquiryDeclineHandler = (tourInquiryId) => {
  //     if (tourInquiryId) {
  //       declineConfirmation().then((result) => {
  //         if (result.isConfirmed) {
  //           setGeneralInquiryId(tourInquiryId);
  //           generalInquiryDeclineMutate();
  //         }
  //       });
  //     }
  //   };

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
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
  const PackageInquiryColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('personalInfo', {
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
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Mobile</span>
    }),
    columnHelper.accessor('tourCode', {
      header: () => <span>Tour Code</span>
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>
    }),
    columnHelper.accessor('inquiryLocation', {
      header: () => <span>Location</span>
    }),
    //
    columnHelper.accessor('preferredJourneyDate', {
      header: () => <span>Preferred Date</span>,
      cell: (p) => (
        <>
          <div className="text-break">{dateFormatter(p.getValue())}</div>
        </>
      )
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
    columnHelper.accessor('requirement', {
      header: () => <span>Requirement</span>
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
    //
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>
    }),

    // columnHelper.accessor('tagDescription', {
    //   header: () => <span>Description</span>,
    //   cell: (p) => (
    //     <>
    //       <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //         {p.getValue()}
    //       </div>
    //     </>
    //   )
    // }),
    // cell: (row) => (
    //   <td>
    //     <span>{row.name}</span> <br />
    //     <span style={{ color: '#999999' }}>{row.email}</span>
    //   </td>
    // )
    // accessorFn: durationColumn

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    })
  ];
  return (
    <div>
      <CustomTourTableClient
        columns={PackageInquiryColumns}
        data={allPackageInquiries?.content}
        title="Tour Package Inquiry List"
      />
    </div>
  );
};

export default TourPackageInquiryListComponent;
