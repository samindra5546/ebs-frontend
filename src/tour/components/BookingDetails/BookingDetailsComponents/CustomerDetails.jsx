import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

const CustomerDetails = ({ data = {} }) => {
  const columnsData = [
    { key: 'customerName', header: () => <span>Name</span> },
    // { key: 'userId', header: () => <span>User ID</span> },
    { key: 'customerEmail', header: () => <span>Email</span> },
    { key: 'customerMobile', header: () => <span>Contact Number</span> },
    { key: 'invoiceAddress', header: () => <span>Invoice Address</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  return (
    <div className="mx-4">
      <DetailsTable
        title="Customer Details"
        columns={columns}
        data={[
          {
            customerName: data?.customerName,
            // userId: data?.userId,
            customerEmail: (
              <span className="text-nowrap">{data?.customerEmail}</span>
            ),
            customerMobile: data?.customerMobile,
            invoiceAddress: (
              <div style={{ textAlign: 'left' }}>{data?.invoiceAddress}</div>
            )
          }
        ]}
        theme="regular"
      />
    </div>
  );
};

export default CustomerDetails;

