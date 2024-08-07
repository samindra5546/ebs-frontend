import { createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import { dateFormatter } from '../../visa-utils/dateFormatter';

export const VisaBookingPaymentHistoryTable = ({
  paymentData,
  setClaimData,
  setRowID = () => {},
  previewMode,
  isLoading,
  tableViewMode
}) => {
  const columnHelper = createColumnHelper();

  const paymentHistoryActionFn = (row) => {
    return (
      row.getValue() && (
        <div className="text-end">
          {!tableViewMode &&
            row.row.index == 0 &&
            !row?.row?.original?.paymentAmount && (
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                type="button"
                onClick={() => {
                  setClaimData?.((prevState) => ({
                    ...prevState,
                    id: row.getValue(),
                    amount: row.row.getValue('claimAmount'),
                    updateMode: true,
                    updateValue: row.row.getValue('claimAmount')
                  }));
                }}>
                <i className="fas fa-pen"></i>
              </button>
            )}
          <button
            className="btn btn-info light shadow btn-xs sharp me-1"
            type="button"
            onClick={() => {
              setRowID?.(row.getValue());
            }}>
            <i className="fas fa-envelope"></i>
          </button>
        </div>
      )
    );
  };

  const PaymentHistoryColumns = [
    columnHelper.accessor('claimDate', {
      header: () => <span>Claim Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentDate', {
      header: () => <span>Payment Date</span>,
      cell: (data) => dateFormatter(data.getValue())
    }),
    columnHelper.accessor('paymentSource', {
      header: () => <span>Payment Source</span>
    }),
    columnHelper.accessor('reference', {
      header: () => <span>Reference</span>
    }),
    columnHelper.accessor('claimAmount', {
      header: () => <div className="text-end">Claim Amount</div>,
      cell: (data) => <div className="text-end">{data.getValue()}</div>
    }),
    columnHelper.accessor('paymentAmount', {
      header: () => <div className="text-end">Payment Amount</div>,
      cell: (data) => <div className="text-end">{data.getValue()}</div>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
    }),
    ...(previewMode
      ? []
      : [
          columnHelper.accessor('id', {
            header: () => <span className="d-block text-center">Action</span>,
            cell: (row) =>
              row.getValue() ? paymentHistoryActionFn(row) : <></>
          })
        ])
  ];

  return (
    <CustomTable
      columns={PaymentHistoryColumns}
      data={paymentData?.claimGenerationListDataResponse}
      title="Payment History List"
      isLoading={isLoading}
    />
  );
};
