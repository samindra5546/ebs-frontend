import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination';
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton';
import Swal from 'sweetalert2';
import { declineConfirmation } from '../../../helper/declineConfirmation';
import Loader from '../../../admin/Components/SharedLayouts/Loader';
import { useTourPatch } from '../../tour-api/tourQueryClient';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { dateFormatter } from '../../../utils/dateFormatter';

export const GeneralInquiryTable = ({
  allGeneralInquiries,
  allGeneralInquiriesLoading,
  page,
  size,
  setPage,
  setSize,
  refetch
}) => {
  const navigate = useNavigate();
  const [generalInquiryId, setGeneralInquiryId] = useState(null);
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

  const bookingButtonHandler = (id) => {
    navigate(`/package-booking?inquiryId=${id}`, {
      state: {
        inquiryType: 1
      }
    });
  };
  const responseButtonHandler = (rowData) => {
    navigate('/inquiry-response', {
      state: {
        selectedData: rowData.tourInquiryId,
        selectedinquiryNumber: rowData.inquiryNumber
      }
    });
  };

  useEffect(() => {
    refetch();
  }, []);

  const customerTypes = {
    Reminder: 'New',
    Pending: 'Lead',
    Declined: 'Closed',
    Closed: 'Closed',
    Booked: 'Booked'
  };
  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-left" style={{ width: '3%' }}>
              SL No
            </th>
            <th scope="col" className="w-25 text-left">
              Inquiry ID
            </th>
            <th scope="col" className="w-25 text-left">
              Personal Info
            </th>
            <th scope="col" className="w-25 text-left">
              Date of Inquiry
            </th>
            <th scope="col" className="w-25 text-left">
              Mobile
            </th>
            <th scope="col" className="w-25 text-left">
              Destination
            </th>
            <th scope="col" className="w-25 text-left">
              Leaving from
            </th>
            <th scope="col" className="">
              Preferred Date
            </th>
            <th scope="col" className="">
              Next Reminder Date
            </th>
            <th scope="col" className="text-left">
              Requirement
            </th>
            <th scope="col" className="text-left">
              Customer Type
            </th>
            <th scope="col" className="text-left">
              Actions
            </th>
            <th scope="col" className="text-left">
              Status
            </th>
          </tr>
        </thead>
        {allGeneralInquiriesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allGeneralInquiries?.content ? (
              <TableEmptyMessage />
            ) : (
              allGeneralInquiries?.content?.map((item, index) => {
                const {
                  tourInquiryId,
                  name,
                  inquiryNumber,
                  email,
                  dateOfInquiry,
                  mobileNumber,
                  inquiryLocation,
                  customerLocation,
                  preferredJourneyDate,
                  requirement,
                  nextReminderDate,
                  inquiryStatus
                } = item;
                return (
                  <tr key={index}>
                    <th className="text-left">
                      {(page - 1) * size + (index + 1)}
                    </th>
                    <td className="text-left">{inquiryNumber}</td>
                    <td className="text-left">
                      <span>{name}</span> <br />
                      <span style={{ color: '#999999' }}>{email}</span>
                    </td>
                    <td className="text-left">
                      {dateFormatter(dateOfInquiry)}
                    </td>
                    <td className="text-left">{mobileNumber}</td>
                    <td className="text-left">{inquiryLocation}</td>
                    <td className="text-left">{customerLocation}</td>
                    <td className="text-left">
                      {dateFormatter(preferredJourneyDate)}
                    </td>
                    <td className="text-left">
                      {dateFormatter(nextReminderDate)}
                    </td>
                    <td className="text-left">{requirement}</td>
                    <td className="text-left">
                      {customerTypes[inquiryStatus]}
                    </td>
                    <td>
                      {Boolean(
                        generalInquiryDeclineLoading &&
                          generalInquiryId === tourInquiryId
                      ) ? (
                        <Loader roleDeleteLoading />
                      ) : (
                        <>
                          <button
                            className="btn btn-success shadow sharp m-1"
                            disabled={inquiryStatus === 'Declined'}
                            onClick={() =>
                              bookingButtonHandler(item.tourInquiryId)
                            }>
                            Booking
                          </button>
                          <button
                            className="btn btn-info shadow sharp m-1"
                            //  disabled={inquiryStatus === 'Declined'}
                            onClick={() => responseButtonHandler(item)}>
                            Response
                          </button>
                          <button
                            className="btn btn-danger shadow sharp"
                            disabled={inquiryStatus === 'Declined'}
                            onClick={() => {
                              generalInquiryDeclineHandler(tourInquiryId);
                            }}>
                            Decline
                          </button>
                        </>
                      )}
                    </td>
                    <td className="text-left">{inquiryStatus}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={allGeneralInquiries?.totalPages}
        totalRecords={allGeneralInquiries?.totalElements}
        setPage={setPage}
        setSize={setSize}
      />
    </>
  );
};
