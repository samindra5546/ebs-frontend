import { Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import React, { useState } from 'react';
import { useTourPut } from '../../tour-api/tourQueryClient';
import BookingDetailsInvoiceConatiner from '../BookingDetails/BookingDetailsInvoiceContainer';
import TableEmptyMessage from '../common/table/TableEmptyMessage';
import Loader from '$flight/components/SharedLayouts/Loader';
import TablePagination from '$flight/components/Common/TableComponents/TablePagination';
import { prettyDateTime } from '$utilities/dateFormatter';
import cancelConfirmation from '$tour/tour-utils/swal/cancel-confirmation';

const BookedPackageTable = ({
  allBookedPackage,
  allBookedPackageFilter,
  allBookedPackageLoading,
  page,
  setPage,
  size,
  setSize,
  refetch,
  reset
}) => {
  const [showModal, setShowModal] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');

  const {
    mutate: bookingPackageCancelMutate,
    isLoading: packageCancelLoading
  } = useTourPut('/tourBookings/cancel', {
    onSuccess: ({ data }) => {
      refetch();
    }
  });
  const bookedPackageDeclineHandler = (bookedPackageId) => {
    console.log(bookedPackageId);
    if (bookedPackageId) {
      cancelConfirmation().then((result) => {
        if (result.isConfirmed) {
          const data = {
            id: bookedPackageId,
            cancellationRemarks: result?.value
          };
          bookingPackageCancelMutate(data);
        }
      });
    }
  };

  const handleClick = (id, email) => {
    setShowModal((state) => !state);
    setBookingId(id);
    setEmail(email);
  };

  return (
    <div className="table-container">
      {Boolean(allBookedPackageLoading) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th
                scope="col"
                className="text-center sticky-col-left"
                style={{ width: '4%' }}>
                SL No
              </th>
              <th scope="col">Inquiry ID</th>
              <th scope="col">Personal Info</th>
              <th scope="col">Date of Booking</th>
              <th scope="col">Booking ID</th>
              <th scope="col">Mobile</th>
              <th scope="col">Tour Code</th>
              <th scope="col">Package Name</th>
              <th scope="col">Location</th>
              <th scope="col">Date of Travel</th>
              <th scope="col">Tour Duration</th>
              <th scope="col">Package Price</th>
              <th scope="col">Total Paid</th>
              <th scope="col">Due Amount</th>
              <th scope="col" className="sticky-col-right">
                <center>Action</center>
              </th>
              <th scope="col">Status</th>
            </tr>
          </thead>

          <tbody>
            {!allBookedPackage?.content?.length ? (
              <TableEmptyMessage />
            ) : (
              allBookedPackage?.content?.map((item, idx) => {
                return (
                  <tr key={idx}>
                    <td className="text-center frozen-column">
                      {(page - 1) * size + (idx + 1)}
                    </td>
                    <td>{item.inquiryNumber}</td>
                    <td>{item.name}</td>
                    <td>{prettyDateTime(item.bookingDate)} </td>
                    <td>{item.bookingNumber}</td>
                    <td>{item.mobileNumber}</td>
                    <td>{item.packageCode}</td>
                    <td style={{ whiteSpace: 'pre-line' }}>
                      {item.packageName}
                    </td>
                    <td>{item.location}</td>
                    <td>{prettyDateTime(item.journeyDate)}</td>
                    <td>{item.noOfDays}</td>
                    <td>{item.packageSalesPrice}</td>
                    <td>{item.totalPaid}</td>
                    <td>{item.totalDue}</td>
                    <td className="sticky-col-right">
                      <div className="d-flex gap-1 justify-content-center">
                        <Link to={`/package-booking?bookingId=${item?.id}`}>
                          <button className="btn btn-primary shadow btn-xs sharp me-1">
                            <i className="fas fa-pencil-alt"></i>
                          </button>
                        </Link>
                        <button
                          onClick={() => handleClick(item?.id, item?.email)}
                          className="btn btn-info shadow btn-xs sharp me-1">
                          <i className="fas fa-envelope"></i>
                        </button>

                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            bookedPackageDeclineHandler(item?.id);
                          }}>
                          <i className="fa fa-trash"></i>
                        </button>
                      </div>
                    </td>
                    <td>{item.paymentStatus}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      )}
      <TablePagination
        totalPages={allBookedPackage?.totalPages}
        totalRecords={allBookedPackage?.totalElements}
      />

      {!!showModal && (
        <BookingDetailsInvoiceConatiner
          bookingId={bookingId}
          email={email}
          setShow={setShowModal}
          show={showModal}
        />
      )}
    </div>
  );
};
export default BookedPackageTable;
