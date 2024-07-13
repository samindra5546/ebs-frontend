import React from 'react';
import useTableColumn from '../../../../shared/hooks/useTableColumn';
import { DetailsTable } from '../../../../tour/components/BookingDetails/BookingDetailsComponents/DetailsTable';

export const VisaCustomerDetails = ({ data }) => {
  const columnsData = [
    { key: 'customerName', header: () => <span>Name</span> },
    // { key: 'customerId', header: () => <span>User ID</span> },
    { key: 'contactEmail', header: () => <span>Email Address</span> },
    { key: 'contactNumber', header: () => <span>Contact Number</span> }
  ];

  const { columnData: columns } = useTableColumn({ columnsData });

  return (
    <div className="mx-4 no-break-in-print-mode break-avoid">
      <DetailsTable
        title="Customer Details"
        columns={columns}
        data={[
          {
            customerName: data?.customerName,
            // customerId: data?.customerId,
            contactEmail: (
              <span className="text-nowrap">{data?.contactEmail}</span>
            ),
            contactNumber: data?.contactNumber
          }
        ]}
        theme="regular"
      />
    </div>
  );
};

