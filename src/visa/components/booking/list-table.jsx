import { createColumnHelper } from '@tanstack/react-table';

const columnHelper = createColumnHelper();

export const VisaBookingListColumns = [
  columnHelper.accessor('inquiryNumber', {
    header: () => <span>Request ID</span>
  }),
  columnHelper.accessor('requestDate', {
    header: () => <span>Request Date</span>
  }),
  columnHelper.accessor('countryName', {
    header: () => <span>Country Name</span>
  }),
  columnHelper.accessor('bookingDate', {
    header: () => <span>Booking Date</span>
  }),
  columnHelper.accessor('supplierName', {
    header: () => <span>Supplier Name</span>
  }),
  columnHelper.accessor('visaEntryType', {
    header: () => <span>Visa Entry Type</span>
  }),
  columnHelper.accessor('noOfTravellers', {
    header: () => <span>Number of Travelers</span>
  }),
  columnHelper.accessor('nameOfCustomer', {
    header: () => <span>Name of Customer</span>
  }),
  columnHelper.accessor('phoneNumber', {
    header: () => <span>Contact Info</span>
  }),
  columnHelper.accessor('netServiceAmountAfterDiscBooking', {
    header: () => <span>Total Service Amount</span>
  }),
  columnHelper.accessor('totalPaid', {
    header: () => <span>Total Paid</span>
  }),
  columnHelper.accessor('totalDue', {
    header: () => <span>Total Due</span>
  }),
  columnHelper.accessor('visaBookingStatus', {
    header: () => <span>Status</span>
  })

  // columnHelper.accessor('activityDuration', {
  //   header: () => <span>Duration</span>,
  //   accessorFn: durationColumn
  // }),
  // columnHelper.accessor('salesChannel', {
  //   header: () => <span>Sales Channel</span>,
  //   accessorFn: salesChannelColumn
  // }),
  // columnHelper.accessor('isHajjUmrahPackage', {
  //   header: () => <span>Is Hajj/Umrah</span>,
  //   cell: (props) => (
  //     <ActiveInactive props={props} active={'Yes'} inactive={'No'} />
  //   )
  // }),
  // columnHelper.accessor('isActive', {
  //   header: () => <span>Status</span>,
  //   cell: (props) => <ActiveInactive props={props} />
  // }),
  // columnHelper.accessor('id', {
  //   header: () => <span>Action</span>,
  //   cell: packageActionColumn
  // })
];

