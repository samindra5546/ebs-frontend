import React from 'react';
import { CustomTourTableClient } from '../../components/common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import * as XLSX from 'xlsx';

const ReportTable = ({ data }) => {
  const exportToExcel = () => {
    // const exportData = modifiedData.map((row) => ({
    //   Parent: row.parent,
    //   'Column 1': row.col1,
    //   'Column 2': row.col2,
    //   'Column 3': row.col3
    // }));

    const ws = XLSX.utils.json_to_sheet(data?.reportList);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet 1');
    XLSX.writeFile(wb, 'table_with_parent_column.xlsx');
  };
  const columnHelper = createColumnHelper();

  const ReportListColumns = [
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
    columnHelper.group({
      header: "People",
      columns: [
        columnHelper.accessor('noOfAdults', {
          header: () => <span> Adults</span>
        }),
        columnHelper.accessor('noOfChilds', {
          header: () => <span> Childs</span>
        }),
        columnHelper.accessor('noOfInfants', {
          header: () => <span> Infants</span>
        })
      ]
    }),

    // columnHelper.accessor('noOfAdults', {
    //   header: () => <span>Adult</span>
    // }),
    // columnHelper.accessor('noOfChilds', {
    //   header: () => <span>Child</span>
    // }),
    // columnHelper.accessor('noOfInfants', {
    //   header: () => <span>Infant</span>
    // }),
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
  return (
    <div>
      <button onClick={exportToExcel}>Export to Excel</button>

      <CustomTourTableClient
        columns={ReportListColumns}
        data={data?.reportList}
        title="Tour Package Details Report"
      />
    </div>
  );
};

export default ReportTable;
