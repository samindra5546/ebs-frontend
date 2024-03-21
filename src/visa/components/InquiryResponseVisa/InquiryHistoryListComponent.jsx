import React, { Fragment, useState } from 'react';
import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';
import {
  EditAction,
  MailAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { useGetQuery } from '../../../shared/api/Mutations';
import { dateFormatter } from '../../../utilities/dateFormatter';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const InquiryHistoryListComponent = ({
  data,
  dataLoading,
  setValue,
  setLatestResponseRow,
  setSelectedInquiryHistory
}) => {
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
  } = useGetQuery(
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
    setEmailbodycallingId(item?.id);
    setShowModal(true);
  };

  const firstRowEditFn = (data) => {
    setSelectedInquiryHistory(data);
    setLatestResponseRow(data?.id);
    setValue('responseText', data?.responseText);
    setValue('nextReminderDate', data?.nextReminderDate);
    setValue('inquiryStatus', data?.inquiryStatus);
    setValue('visaServiceInquiryId', data?.visaServiceInquiryId);
  };


  const responseListFunc = (row) => {
    {
      return (
        <>
          <div className="d-flex gap-1 justify-content-center">
            {row.index === 0 && row.original.inquiryStatus !== 5 && (
              <EditAction
                onCLick={() => {
                  firstRowEditFn(row?.original);
                }}
              />
            )}

            <MailAction
              onCLick={() => {
                mailHandler(row?.original);
              }}
            />
          </div>
        </>
      );
    }
  };

  const columnsData = [
    {
      key: 'responseDate',
      header: () => <span>Response Date</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    },
    {
      key: 'responseText',
      header: () => <span>Response Text</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    {
      key: 'nextReminderDate',
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {dateFormatter(p.getValue())}
          </div>
        </>
      )
    },
    {
      key: 'inquiryStatus',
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
    },
    {
      key: 'action',
      header: () => <span>Action</span>,
      cell: ({ row }) => (
        <div style={{ padding: '5px' }}>{responseListFunc(row)}</div>
      )
    }
  ];

  const { columnData: inquiryHistoryColumn } = useTableColumn({ columnsData });

  return (
    <>
      <Fragment>
        {!dataLoading && (
          <CustomTable
            columns={inquiryHistoryColumn}
            data={data}
            title="Inquiry History List"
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
