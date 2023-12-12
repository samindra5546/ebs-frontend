import React from 'react';
import { CustomTourTableClient } from '../../components/common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';

const ReportTable = ({ data, reportValue = '1' }) => {
  const columnHelper = createColumnHelper();

  const detailReportListColumns = [
    columnHelper.accessor('bookingNumber', {
      header: () => <span>Booking ID</span>
    }),
    columnHelper.accessor('userCode', {
      header: () => <span>User ID</span>
    }),
    columnHelper.accessor('name', {
      header: () => <span>User Name</span>
    }),

    columnHelper.accessor('email', {
      header: () => <span>Email</span>
    }),
    columnHelper.accessor('mobileNumber', {
      header: () => <span>Contact Number</span>
    }),
    columnHelper.accessor('packageCode', {
      header: () => <span>Package ID</span>
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>
    }),
    columnHelper.accessor('bookingDate', {
      header: () => <span>Booking Date</span>
    }),
    columnHelper.accessor('packageMode', {
      header: () => <span>Package Type</span>
    }),
    columnHelper.accessor('activityDuration', {
      header: () => <span>Duration</span>
    }),
    columnHelper.accessor('journeyDate', {
      header: () => <span>Journey Date</span>
    }),
    columnHelper.accessor('returnDate', {
      header: () => <span>Return Date</span>
    }),
    columnHelper.accessor('noOfAdults', {
      header: () => <span> Adults</span>
    }),
    columnHelper.accessor('noOfChilds', {
      header: () => <span> Childs</span>
    }),
    columnHelper.accessor('noOfInfants', {
      header: () => <span> Infants</span>
    }),

    columnHelper.accessor('packagePricePerPerson', {
      header: () => <span>Listed Price Per Pax</span>
    }),
    columnHelper.accessor('totalBuyingPrice', {
      header: () => <span>Total Buying Price</span>
    }),
    columnHelper.accessor('defaultMarkup', {
      header: () => <span>Default Markup Rate</span>
    }),
    columnHelper.accessor('currentMarkup', {
      header: () => <span>Current Markup Rate</span>
    }),
    columnHelper.accessor('appliedMarkupValue', {
      header: () => <span>Applied Markup Value</span>
    }),
    columnHelper.accessor('totalSellingPrice', {
      header: () => <span>Total Selling Price</span>
    }),
    columnHelper.accessor('discountPercentage', {
      header: () => <span>Discount in %</span>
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

    // columnHelper.accessor('salesChannel', {
    //   header: () => <span>Sales Channel</span>,
    //   accessorFn: salesChannelAccessorFn
    // }),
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
      {reportValue == '1' ? (
        <>
          <CustomTourTableClient
            columns={detailReportListColumns}
            data={data?.reportList || []}
            title="Tor Package Details Report"
          />
        </>
      ) : (
        <>
          <CustomTourTableClient
            columns={summaryReportListColumns}
            data={data?.summaryReport || []}
            title="Tour Package Summary Report"
          />
        </>
      )}

      {/* <CustomTourTableClient
        columns={
          reportValue == '1'
            ? detailReportListColumns
            : summaryReportListColumns
        }
        data={reportValue == '1' ? data?.reportList : data?.summaryReport}
        title="Tour Package Details Report"
      /> */}
    </div>
  );
};

export default ReportTable;
