import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import TableEmptyMessage from '../../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import { Table } from 'react-bootstrap';
import useUrlPagination from '../../../../flight/hooks/useUrlPagination';

const BookingPaymentRegistry = () => {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId');
  const { page, size } = useUrlPagination();

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${requestId}`], {
    cacheTime: 0
  });

  console.log(bookingInfo, bookingInfoLoading, bookingInfoRefetch);

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Group Fare Payment Claim</h4>
        </div>
        <div className="card-body">
          <div className="row form-group">
            <div className="col-xl-6 form-group mb-3 row">
              <label className="col-lg-4 col-form-label">Request ID</label>
              <div className="col-lg-6">
                <input type="text" className="form-control" />
              </div>
            </div>
            <div className="col-xl-6 form-group mb-3 row">
              <label className="col-lg-4 col-form-label">Country Name</label>
              <div className="col-lg-6">
                <input type="text" className="form-control" />
              </div>
            </div>
          </div>
          <Table
            responsive
            className="primary-table-bordered table-bordered mt-2">
            <thead className="thead-primary">
              <tr>
                <th scope="col" className="text-center" style={{ width: '3%' }}>
                  SL No
                </th>
                <th scope="col" className="w-25">
                  Total Service Amount
                </th>
                <th scope="col" className="w-25">
                  Total Paid
                </th>
                <th scope="col" className="w-25">
                  Total Due
                </th>
                <th scope="col" className="w-25">
                  Claim Amount
                </th>
              </tr>
            </thead>
            {bookingInfoLoading ? (
              <TableLoaderSkeleton rowCount={size} />
            ) : (
              <tbody>
                {!bookingInfo?.length ? (
                  <TableEmptyMessage />
                ) : (
                  bookingInfo?.map((item, idx) => {
                    return (
                      <tr key={idx}>
                        <th className="text-center">
                          {(page - 1) * size + (idx + 1)}
                        </th>
                        <td>{item?.serviceAmount}</td>
                        <td>{item?.totalPaid}</td>
                        <td>{item?.totalDue}</td>
                        <td>
                          <input type="text" className="form-control" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            )}
          </Table>
          <div className="d-flex justify-content-end">
            <div className="d-flex gap-3">
              <button className="btn btn-primary">Save</button>
              <button className="btn btn-danger">Reset</button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Group Fare Payment History List</h4>
        </div>
        <div className="card-body">
          <Table
            responsive
            className="primary-table-bordered table-bordered mt-2">
            <thead className="thead-primary">
              <tr>
                <th scope="col" className="text-center" style={{ width: '3%' }}>
                  SL No
                </th>
                <th scope="col" className="w-25">
                  Claim Date
                </th>
                <th scope="col" className="w-25">
                  Payment Source
                </th>
                <th scope="col" className="w-25">
                  Reference
                </th>
                <th scope="col" className="w-25">
                  Claim Amount
                </th>
                <th scope="col" className="w-25">
                  Payment Amount
                </th>
                <th scope="col" className="w-25">
                  Remarks
                </th>
                <th scope="col" className="w-25">
                  Action
                </th>
              </tr>
            </thead>
            {bookingInfoLoading ? (
              <TableLoaderSkeleton rowCount={size} />
            ) : (
              <tbody>
                {!bookingInfo?.length ? (
                  <TableEmptyMessage />
                ) : (
                  bookingInfo?.map((item, idx) => {
                    return (
                      <tr key={idx}>
                        <th className="text-center">
                          {(page - 1) * size + (idx + 1)}
                        </th>
                        <td>{dateFormatter(item?.claimDate)}</td>
                        <td>{dateFormatter(item?.paymentDate)}</td>
                        <td>{item?.paymentSource}</td>
                        <td>{item?.reference}</td>
                        <td>{item?.claimAmount}</td>
                        <td>{item?.paymentAmount}</td>
                        <td>{item?.remarks}</td>
                        <td>Action</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            )}
          </Table>
        </div>
      </div>
    </div>
  );
};

export default BookingPaymentRegistry;

