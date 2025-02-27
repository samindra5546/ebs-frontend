import React from 'react';
import { formatNum } from '../../../utilities/helperUtils';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { createColumnHelper } from '@tanstack/react-table';

export const PropertySummary = ({ data, isLoading }) => {
  const columnHelper = createColumnHelper();

  const columns = [
    columnHelper.accessor('name', {
      header: () => <span>Hotel Name</span>
    }),
    columnHelper.accessor('gmv', {
      header: () => <span>GMV</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    }),
    columnHelper.accessor('totalReceived', {
      header: () => <span>Received</span>,
      cell: (props) => (
        <span className="d-block">{formatNum(props?.getValue())}</span>
      )
    }),
    columnHelper.accessor('count', {
      header: () => <span>Count</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('rooms', {
      header: () => <span>Rooms</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    }),
    columnHelper.accessor('nights', {
      header: () => <span>Nights</span>,
      cell: (props) => <span className="d-block">{props?.getValue()}</span>
    })
  ];

  return (
    <div className="route-wise-summary-container d-flex flex-column justify-content-between h-100">
      <div className="content flex-grow-1">
        <h2 className="fs-4">Property Wise Summary</h2>
        <CustomTable
          columns={columns}
          data={data}
          title=""
          isLoading={isLoading}
          isHideSearch
          isMinimalTable
          serverPagination
          isNoSticky
        />
      </div>
    </div>
  );
};
