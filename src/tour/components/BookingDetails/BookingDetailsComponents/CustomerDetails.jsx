import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from './DetailsTable';

const CustomerDetails = ({ data = {} }) => {
  console.log('🚀 ~ CustomerDetails ~ data:', data);
  const columnsData = [
    { key: 'customerName', header: () => <span>Name</span> },
    { key: 'userId', header: () => <span>User Id</span> },
    { key: 'customerEmail', header: () => <span>Email Address</span> },
    { key: 'customerMobile', header: () => <span>Contact Number</span> },
    { key: 'invoiceAddress', header: () => <span>Invoice Address</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  const customerData = [
    {
      customerName: 'Shourov',
      userId: 'shourov',
      customerEmail: 'shourov@foisal.com',
      customerMobile: '01700',
      invoiceAddress: 'Dhaka'
    }
  ];

  return (
    <div className="mx-4">
      {customerData && (
        <DetailsTable
          title="Customer Details"
          columns={columns}
          data={customerData}
          theme="regular"
        />
      )}
    </div>
  );
};

export default CustomerDetails;

