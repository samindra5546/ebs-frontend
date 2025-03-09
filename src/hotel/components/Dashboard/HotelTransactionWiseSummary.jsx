import React from 'react';
import { formatNum } from '../../../utilities/helperUtils';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';

export const HotelTransactionWiseSummary = ({ data, isLoading }) => {
  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('bankName', {
      header: () => <span>Bank Name/MFS</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('noOfTransactions', {
      header: () => <span>No of transaction</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('totalTransaction', {
      header: () => <span>Total transaction</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('totalTransactionWithoutCharge', {
      header: () => <span>Received Without Gateway Charge</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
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
