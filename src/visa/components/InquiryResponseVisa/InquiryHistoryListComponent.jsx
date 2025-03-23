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
import { createColumnHelper } from '@tanstack/react-table';
import { dateFormatterWithTime } from '../../../shared/utils/dateFormatter';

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

  const columnHelper = createColumnHelper();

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
        setMailData(data);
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
    columnHelper.accessor('responseDate', {
      header: () => <span>Response Date</span>,
      accessorFn: (row) => `${dateFormatter(row?.responseDate)}`,
      cell: ({ row }) => (
        <div className="d-flex gap-2 align-items-center">
          <i className="fa-regular fa-calendar text-secondary"></i>
          <span>{dateFormatter(row.original.responseDate)}</span>
        </div>
      )
    }),

    columnHelper.accessor('responseText', {
      header: () => <span>Response Text</span>,
      accessorFn: (row) => `${row?.responseText}`,
      cell: ({ row }) => (
        <TableCellLargeText cellValue={row.original.responseText} />
      )
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      accessorFn: (row) => `${dateFormatterWithTime(row?.nextReminderDate)}`,
      cell: ({ row }) => (
        <div className="d-flex gap-2 align-items-center">
          {row.original.nextReminderDate && (
            <i className="text-secondary fa-solid fa-calendar"></i>
          )}

          <span>{dateFormatterWithTime(row.original.nextReminderDate)}</span>
        </div>
      )
    }),
    columnHelper.accessor('inquiryStatus', {
      header: () => <span>Status</span>,
      cell: ({ row }) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {row.original.inquiryStatus === 5 ? (
              <div className="d-flex align-items-center">
                <i className="fa  me-1"></i> Closed
              </div>
            ) : row.original.inquiryStatus === 4 ? (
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
      cell: ({ row }) => {
        return <div style={{ padding: '5px' }}>{responseListFunc(row)}</div>;
      }
    })
  ];

  return (
    <>
      <Fragment>
        {!dataLoading && (
          <CustomTable
            columns={columnsData}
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
