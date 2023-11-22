import React, { Fragment } from 'react';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { useNavigate } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { DeleteAction, EditAction } from '../common/CustomTourTableActions';
import { dateFormatter } from '$utilities/dateFormatter';

const GeneralInquiryList = ({ allGeneralInquiries, generalInquiryRefetch }) => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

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

          <DeleteAction
            title="Package Tag"
            apiEndpoint={`/packageTags/deleteTag`}
            id={tableInstance?.row?.original?.id}
            refetch={generalInquiryRefetch}
          />
        </div>
      </>
    );
  };

  const GeneralInquiryColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('email', {
      header: () => <span>Tag Identifier</span>,
      cell: (row) => (
        <td>
          {/* <span>{row.original.name}</span> <br />
          <span style={{ color: '#999999' }}>{row.original.email}</span> */}
        </td>
      )
    }),
    columnHelper.accessor('dateOfInquiry', {
      header: () => <span>Date of Inquiry</span>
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
    columnHelper.accessor(dateFormatter('preferredJourneyDate'), {
      header: () => <span>Preferred Date</span>
    }),
    //
    columnHelper.accessor(dateFormatter('nextReminderDate'), {
      header: () => <span>Next Reminder Date</span>
    }),
    columnHelper.accessor('requirement', {
      header: () => <span>Requirement</span>
    }),
    //
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>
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
