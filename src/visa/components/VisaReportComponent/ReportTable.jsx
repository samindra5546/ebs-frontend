import React from 'react';
// import { CustomTourTableClient } from '../../components/common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import { CustomTourTableClient } from '../../../tour/components/common/CustomTourTableClient';

const ReportTable = ({ data, reportValue }) => {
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
    columnHelper.accessor('serviceCharge', {
      header: () => <span>Visa Service Amount</span>
    }),
    columnHelper.accessor('discount', {
      header: () => <span>Discount</span>
    }),
    columnHelper.accessor('netInvoiceAmount', {
      header: () => <span>Net Invoice Amount</span>
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid Amount</span>
    }),
    columnHelper.accessor('totalDue', {
      header: () => <span>Total Due</span>
    }),
    columnHelper.accessor('grossMargin', {
      header: () => <span>Gross Margin</span>
    }),
    
  ];

  const summaryReportListColumns = [
    columnHelper.accessor('numberOfPackage', {
      header: () => <span>Number Of Package</span>
    }),
    columnHelper.accessor('totalBuyingPrice', {
      header: () => <span>Total Buying Price</span>
    }),
    columnHelper.accessor('appliedMarkupValue', {
      header: () => <span>Applied Markup Value</span>
    }),
    columnHelper.accessor('totalSellingPrice', {
      header: () => <span>Total Selling Price</span>
    }),
    columnHelper.accessor('discountAmount', {
      header: () => <span>Discount In Amount</span>
    }),
    columnHelper.accessor('netInvoiceAmount', {
      header: () => <span>Net Invoiced Amount</span>
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid Amount</span>
    }),
    columnHelper.accessor('totalDueAmount', {
      header: () => <span>Total Due Amount</span>
    }),
    columnHelper.accessor('grossMargin', {
      header: () => <span>Gross Margin</span>
    })
  ];

  return (
    <div>
      <CustomTourTableClient
        columns={
          reportValue == '1'
            ? detailReportListColumns
            : summaryReportListColumns
        }
        data={reportValue == '1' ? data?.detailsReport : data?.summaryReport}
        title="Visa Package Details Report"
      />
    </div>
  );
};

export default ReportTable;
