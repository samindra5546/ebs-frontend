import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

export const PaymentHistory = ({ data = [] }) => {
  const columnsData = [
    { key: 'paymentDate', header: () => <span>Payment Date</span> },
    { key: 'grandTotal', header: () => <span>Grand Total (BDT)</span> },
    { key: 'txnAmount', header: () => <span>Txn Amount (BDT)</span> },
    { key: 'totalPaid', header: () => <span>Total Paid (BDT)</span> },
    { key: 'totalDue', header: () => <span>Total Due (BDT)</span> },
    { key: 'paymentMode', header: () => <span>Payment Mode</span> },
    { key: 'paymentReference', header: () => <span>Payment Reference</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  return (
    Array.isArray(data) &&
    data.length > 0 && (
      <div className="mx-4 no-break-in-print-mode break-avoid">
        <DetailsTable
          label="Holiday"
          theme="advanced"
          title="Payment History"
          columns={columns}
          data={data?.map((payment) => ({
            ...payment,
            txnAmount: payment?.paymentAmount
          }))}
        />
      </div>
    )
  );
};

