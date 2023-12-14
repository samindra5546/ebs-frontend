import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import formatDate from '../../../tour/components/common/dateFormatter';
import {
  TableLoaderSkeleton,
  TableEmptyMessage
} from '../../../tour/components/common/table';
import { useVisaQuery } from '../../visa-api/visaQueryClient';
import VisaInquiryCreateMailModal from '../visa-inquiry/VisaInquiryCreateMailModal';

const InquiryHistoryList = ({ data, dataLoading, page, size }) => {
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
      // enabled: !!selectedInquiryId,
      onSuccess: (data) => {
        prepareMailData(data);
      }
    }
  );

  const mailHandler = (item) => {
    setEmailbodycallingId(item?.id);
    setShowModal(true);
  };

  return (
    <>
      <Fragment>
        <Table
          responsive
          className="primary-table-bordered table-bordered mt-2">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: '3%' }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Response Date
              </th>
              <th scope="col" className="w-25">
                Response Text
              </th>
              <th scope="col" className="w-25">
                Next Reminder Date
              </th>

              <th scope="col" className="w-25">
                Status
              </th>

              <th scope="col" className="text-center" style={{ width: '5%' }}>
                Action
              </th>
            </tr>
          </thead>
          {dataLoading ? (
            <TableLoaderSkeleton rowCount={size} />
          ) : (
            <tbody>
              {!data?.content?.length ? (
                <TableEmptyMessage />
              ) : (
                data?.content?.map((item, idx) => {
                  return (
                    <tr key={idx}>
                      <th className="text-center">
                        {(page - 1) * size + (idx + 1)}
                      </th>
                      <td>{formatDate(item?.responseDate)}</td>
                      <td
                        className="text-break"
                        style={{ whiteSpace: 'pre-line' }}>
                        {item?.responseText}
                      </td>
                      <td>{formatDate(item?.nextReminderDate)}</td>

                      <td>
                        {item?.inquiryStatus === 5 ? (
                          <div className="d-flex align-items-center">
                            <i className="fa  me-1"></i> Closed
                          </div>
                        ) : item?.inquiryStatus === 4 ? (
                          <div className="d-flex align-items-center">
                            <i className="fa  me-1"></i> Declined
                          </div>
                        ) : (
                          <div className="d-flex align-items-center">
                            <i className="fa me-1"></i> Reminder
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            onClick={() => mailHandler(item)}
                            className="btn btn-primary shadow btn-xs sharp me-1">
                            <i className="fas fa-envelope"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          )}
        </Table>
        <TablePagination
          totalPages={data?.totalPages}
          totalRecords={data?.totalElements}
        />

        {!!showModal && (
          <VisaInquiryCreateMailModal
            mailData={mailData}
            setShowModal={setShowModal}
            showModal={showModal}
          />
        )}
      </Fragment>
    </>
  );
};

export default InquiryHistoryList;
