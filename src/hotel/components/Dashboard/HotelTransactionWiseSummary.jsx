import React from 'react';
import { formatNum } from '../../../utilities/helperUtils';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';
import { TableEmptyMessage } from '../../../shared/components/table';

export const HotelTransactionWiseSummary = ({ data, isLoading }) => {
  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('bankName', {
      header: () => <span>Bank Name</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('totalReceived', {
      header: () => <span>Received</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    }),
    columnHelper.accessor('totalReceivedWithoutGatewayCharge', {
      header: () => <span>Received Without Gateway Charge</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    }),
    columnHelper.accessor('bookings', {
      header: () => <span>Bookings</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('nights', {
      header: () => <span>Nights</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('rooms', {
      header: () => <span>Rooms</span>,
      cell: (props) => <span className=" -block">{props?.getValue()}</span>
    })
  ];

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Transaction Wise Summary</h2>
        <CustomTable
          columns={columns}
          data={data}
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
