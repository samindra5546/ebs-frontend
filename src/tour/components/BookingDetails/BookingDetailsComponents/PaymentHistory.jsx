import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

export const PaymentHistory = ({ data = {} }) => {
  console.log('🚀 ~ PaymentHistory ~ data:', data);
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

  const travelersData = [
    {
      paymentDate: '10-06-30',
      grandTotal: 100,
      txnAmount: 10,
      totalPaid: 50,
      totalDue: 20,
      paymentMode: 'Cash',
      paymentReference: '02'
    },
    {
      paymentDate: '10-06-30',
      grandTotal: 200,
      txnAmount: 15,
      totalPaid: 30,
      totalDue: 30,
      paymentMode: 'Online',
      paymentReference: '04'
    },
    {
      paymentDate: '10-06-30',
      grandTotal: -600,
      txnAmount: -360,
      totalPaid: 30,
      totalDue: 30,
      paymentMode: 'Online',
      paymentReference: '04'
    }
  ];

  return (
    <div className="mx-4">
      {travelersData && (
        <DetailsTable
          label="Tour"
          theme="advanced"
          title="Payment History"
          columns={columns}
          data={travelersData}
        />
      )}
    </div>
  );
};

