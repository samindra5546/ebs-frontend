import React, { Fragment, useState } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { dateFormatter } from '../../visa-utils/dateFormatter';
import { CustomVisaTableClient } from '../common/CustomVisaTableClient';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';
import { MailAction } from '../../../tour/components/common/CustomTourTableActions';
// import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';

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
  } = useVisaQuery(
    ['inquiryResponseById', emailbodycallingId],
    `/email/getEmailData?id=${emailbodycallingId}&area=VISA_INQUIRY_RESPONSE`,

    {
      enabled: !!emailbodycallingId,
      onSuccess: (data) => {
        prepareMailData(data);
      }
    }
  );

  const mailHandler = (item) => {
    console.log({item})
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
              console.log({ row });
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
          <CustomVisaTableClient
            columns={InquiryResponseListColumns}
            data={data?.content}
          />
        )}
      </Fragment>
      {!!showModal && (
        <VisaInquiryCreateMailModal
          mailData={mailData}
          setShow={setShowModal}
          show={showModal}
        />
      )}
    </>
  );
};

export default InquiryHistoryListComponent;
