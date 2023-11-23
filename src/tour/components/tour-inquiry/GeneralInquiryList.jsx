import React, { Fragment, useState } from 'react';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import {
  DeclineAction,
  DeleteAction,
  EditAction,
  ResponseAction
} from '../common/CustomTourTableActions';
import { dateFormatter } from '$utilities/dateFormatter';
import { declineConfirmation } from '../../tour-utils/swal';
import { useTourPatch } from '$tour-api/tourQueryClient';
import Swal from 'sweetalert2';

const GeneralInquiryList = ({ allGeneralInquiries, generalInquiryRefetch }) => {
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
    console.log({tourInquiryId})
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
  const generalInquiryActionFn = (tableInstance) => {
    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/package-tag', {
                state: tableInstance?.row?.original
              });
            }}
          />
          <ResponseAction
            onCLick={() => {
              console.log({tableInstance})
              navigate('/inquiry-response', {
                state: {
                  selectedData: tableInstance?.row?.original.tourInquiryId,
                  selectedinquiryNumber:
                    tableInstance?.row?.original.inquiryNumber,
                  path: 'generalInquiry'
                }
              });
            }}
          />

          <DeclineAction
            onClick={() => {
               console.log({ tableInstance });
              generalInquiryDeclineHandler(
                tableInstance?.row?.original.tourInquiryId
              );
            }}
          />
        </div>
      </>
    );
  };

  const durationColumn = (row) => {
    return (
      <span>
        <p>{row.email}</p>
      </span>
    );
  };

  const GeneralInquiryColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('email', {
      header: () => <span>Tag Identifier</span>,
      // cell: (row) => (
      //   <td>
      //     <span>{row.name}</span> <br />
      //     <span style={{ color: '#999999' }}>{row.email}</span>
      //   </td>
      // )
      // accessorFn: durationColumn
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
        <>
          <div className="text-break">{dateFormatter(p.getValue())}</div>
        </>
      )
    }),
    //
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
    //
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

    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: generalInquiryActionFn
    })
  ];
  return (
    <div>
      <Fragment>
        <CustomTourTableClient
          columns={GeneralInquiryColumns}
          data={allGeneralInquiries?.content}
          title="General Inquiry List"
        />
      </Fragment>
    </div>
  );
};

export default GeneralInquiryList;
