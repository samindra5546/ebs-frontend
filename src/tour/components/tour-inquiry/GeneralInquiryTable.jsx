import React, { useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useTourPatch } from '$tour-api/tourQueryClient';
import { useNavigate } from 'react-router-dom';
import { TableEmptyMessage, TableLoaderSkeleton } from '../common/table';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { declineConfirmation } from '../../tour-utils/swal';
import { dateFormatter } from '$utilities/dateFormatter';
import {
  PACKAGE_BOOKING_CREATE,
  PACKAGE_BOOKING_INQUIRY,
  PACKAGE_BOOKING_MAIN
} from '$tour/constants/constants';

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
    navigate(
      `/${PACKAGE_BOOKING_MAIN}/${PACKAGE_BOOKING_INQUIRY}/${PACKAGE_BOOKING_CREATE}`,
      {
        state: {
          // inquiryType: 1,
          inquiryId: id
        }
      }
    );
  };
  const responseButtonHandler = (rowData) => {
    navigate('/inquiry-response', {
      state: {
        selectedData: rowData.tourInquiryId,
        selectedinquiryNumber: rowData.inquiryNumber,
        path: 'generalInquiry'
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
    <div className="table-container">
      {Boolean(allGeneralInquiriesLoading) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th
                scope="col"
                className="sticky-col-left"
                style={{ width: '3%' }}>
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
              <th scope="col">Requirement</th>
              <th scope="col">Customer Type</th>
              <th scope="col">Status</th>
              <th scope="col" className="sticky-col-right">
                Actions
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
                      <th className="text-center">
                        {(page - 1) * size + (index + 1)}
                      </th>
                      <td>{inquiryNumber}</td>
                      <td>
                        <span>{name}</span> <br />
                        <span style={{ color: '#999999' }}>{email}</span>
                      </td>
                      <td>{dateFormatter(dateOfInquiry)}</td>
                      <td>{mobileNumber}</td>
                      <td>{inquiryLocation}</td>
                      <td>{customerLocation}</td>
                      <td>{dateFormatter(preferredJourneyDate)}</td>
                      <td>{dateFormatter(nextReminderDate)}</td>
                      <td>{requirement}</td>
                      <td>{customerTypes[inquiryStatus]}</td>
                      <td>{inquiryStatus}</td>
                      <td className="sticky-col-right">
                        {Boolean(
                          generalInquiryDeclineLoading &&
                            generalInquiryId === tourInquiryId
                        ) ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <div className="d-flex gap-1 justify-content-center">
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
                              className="btn btn-danger shadow sharp m-1"
                              disabled={inquiryStatus === 'Declined'}
                              onClick={() => {
                                generalInquiryDeclineHandler(tourInquiryId);
                              }}>
                              Decline
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          )}
        </Table>
      )}
      <TablePagination
        totalPages={allGeneralInquiries?.totalPages}
        totalRecords={allGeneralInquiries?.totalElements}
        setPage={setPage}
        setSize={setSize}
      />
    </div>
  );
};
