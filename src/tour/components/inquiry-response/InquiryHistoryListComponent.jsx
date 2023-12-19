import React, { Fragment, useState } from 'react';
import { useTourQuery } from '../../tour-api/tourQueryClient';
import VisaInquiryCreateMailModal from '../../../visa/components/visa-inquiry/VisaInquiryCreateMailModal';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { MailAction } from '../common/CustomTourTableActions';
import { createColumnHelper } from '@tanstack/react-table';
import { CustomTourTableClient } from '../common/CustomTourTableClient';

const InquiryHistoryListComponent = ({ data, dataLoading }) => {
     const [showModal, setShowModal] = useState(false);
     const [emailbodycallingId, setEmailbodycallingId] = useState('');
     const [mailData, setMailData] = useState({});

     const prepareMailData = (item) => {
       const mailDataobj = {};
       mailDataobj.toMail = [item?.toEmail];
       mailDataobj.ccMail = [item?.ccEmail];
       mailDataobj.subject = item?.subject;
       mailDataobj.body = item?.body;
       setMailData(mailDataobj);
     };

     // get inquiry response email body info
     const {
       isLoading: inquiryResponseEmailLoading,
       refetch: inquiryResponseEmailDataRefetch,
       data: inquiryResponseEmailData
     } = useTourQuery(
       ['inquiryResponseById', emailbodycallingId],
       `/email/getEmailData?id=${emailbodycallingId}&area=TOUR_INQUIRY_RESPONSE`,

       {
         enabled: !!emailbodycallingId,
         onSuccess: (data) => {
           prepareMailData(data);
         }
       }
     );

     const mailHandler = (item) => {
       setEmailbodycallingId(item?.id);
       setShowModal(true);
     };
      const columnHelper = createColumnHelper();

      const responseListFunc = (row) => {
        return (
          <>
            <div className="d-flex gap-1 justify-content-center">
              <MailAction
                onCLick={() => {
                  mailHandler(row?.original);
                }}
              />
            </div>
          </>
        );
      };

      const InquiryResponseListColumns = [
        columnHelper.accessor('responseDate', {
          header: () => <span>Response Date</span>,
          cell: (p) => (
            <>
              <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
                {dateFormatter(p.getValue())}
              </div>
            </>
          )
        }),
        columnHelper.accessor('responseText', {
          header: () => <span>Response Text</span>,
          cell: (p) => (
            <>
              <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
                {p.getValue()}
              </div>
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
        columnHelper.accessor('inquiryStatus', {
          header: () => <span>Status</span>,
          cell: (p) => (
            <>
              <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
                {p.getValue() === 5 ? (
                  <div className="d-flex align-items-center">
                    <i className="fa  me-1"></i> Closed
                  </div>
                ) : p.getValue() === 4 ? (
                  <div className="d-flex align-items-center">
                    <i className="fa  me-1"></i> Declined
                  </div>
                ) : (
                  <div className="d-flex align-items-center">
                    <i className="fa  me-1"></i> Reminder
                  </div>
                )}
              </div>
            </>
          )
        }),
        columnHelper.accessor('action', {
          header: () => <span>Action</span>,
          cell: ({ row }) => (
            <div style={{ padding: '5px' }}>{responseListFunc(row)}</div>
          )
        })
      ];

  return (
    <>
      <Fragment>
        {!dataLoading && (
          <CustomTourTableClient
            columns={InquiryResponseListColumns}
            data={data?.content}
          />
        )}
      </Fragment>
      {!!showModal && (
        <VisaInquiryCreateMailModal
          mailData={mailData}
          setShowModal={setShowModal}
          showModal={showModal}
        />
      )}
    </>
  );
};

export default InquiryHistoryListComponent;
