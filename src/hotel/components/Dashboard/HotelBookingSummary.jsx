import React from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';

export const HotelBookingSummary = ({ data, isLoading }) => {
  // Ensure data is an array
  const tableData = Array.isArray(data) ? data : data ? [data] : [];

  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('totalCount', {
      header: () => <span>Total Count</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('cancelledBookingCount', {
      header: () => <span>Refunded</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('unpaidBookingCount', {
      header: () => <span>Unpaid</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('paidBookingCount', {
      header: () => <span>Paid</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    })
  ];

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Booking Summary</h2>
        <CustomTable
          columns={columns}
          data={tableData}
          title=""
          isLoading={isLoading}
          isHideSearch
          isMinimalTable
          isNoSticky
        />
      </div>
    </div>
  );
};
