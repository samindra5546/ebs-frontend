import React from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { CustomTable } from '../../../shared/components/table/CustomTable';

const ReportTable = ({ data, reportValue = '1', isLoading }) => {
  const columnHelper = createColumnHelper();

  const detailReportListColumns = [
    columnHelper.accessor('requestDate', {
      header: () => <span>Request Date</span>
    }),
    columnHelper.accessor('requestId', {
      header: () => <span>Request ID</span>
    }),
    columnHelper.accessor('customerId', {
      header: () => <span>Customer ID</span>
    }),
    columnHelper.accessor('customerName', {
      header: () => <span>Customer Name</span>
    }),
    columnHelper.accessor('phoneNumber', {
      header: () => <span>Phone Number</span>
    }),
    columnHelper.accessor('email', {
      header: () => <span>Email</span>
    }),
    columnHelper.accessor('country', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('preferredJourneyDate', {
      header: () => <span>Estimated Journey Date</span>
    }),
    columnHelper.accessor('bookingDate', {
      header: () => <span>Booking Date</span>
    }),
    columnHelper.accessor('noOfTravellers', {
      header: () => <span>Number of Travellers</span>
    }),
    columnHelper.accessor('travellerName', {
      header: () => <span>Traveller Name</span>
    }),
    columnHelper.accessor('dateOfBirth', {
      header: () => <span>Traveller DOB</span>
    }),
    columnHelper.accessor('passportNumber', {
      header: () => <span>Passport</span>
    }),
    columnHelper.accessor('serviceStatus', {
      header: () => <span> Service Status</span>
    }),
    columnHelper.accessor('supplierName', {
      header: () => <span> Supplier Name</span>
    }),
    columnHelper.accessor('totalSupplierCost', {
      header: () => <span> Supplier Cost</span>
    }),
    columnHelper.accessor('totalSellingPrice', {
      header: () => <span>Total Selling Price</span>
    }),
    columnHelper.accessor('discount', {
      header: () => <span>Discount</span>
    }),
    columnHelper.accessor('netInvoiceAmount', {
      header: () => <span>Net Service Amount</span>
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid Amount</span>
    }),
    columnHelper.accessor('totalDue', {
      header: () => <span>Total Due</span>
    }),
    columnHelper.accessor('grossMargin', {
      header: () => <span>Gross Margin</span>
    })
  ];

  const summaryReportListColumns = [
    columnHelper.accessor('nameOfField', {
      header: () => <span>Name of Field </span>
    }),
    columnHelper.accessor('amount', {
      header: () => <span>Amount</span>
    })
  ];

  return (
    <div>
      {reportValue == '1' ? (
        <>
          <CustomTable
            isLoading={isLoading}
            columns={detailReportListColumns}
            data={data?.detailsReport || []}
            title="Visa Package Details Report"
          />
        </>
      ) : (
        <>
          <CustomTable
            isLoading={isLoading}
            columns={summaryReportListColumns}
            data={data?.summaryReportList || []}
            title="Visa Package Summary Report"
          />
        </>
      )}
      <></>
    </div>
  );
};

export default ReportTable;
