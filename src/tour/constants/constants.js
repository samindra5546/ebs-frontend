/**
 * ROUTE CONSTANTS
 */
export const PACKAGE_BOOKING = '/package-booking';
export const BOOKED_PACKAGES_LIST = '/booked-package';

export const InquiryStatuses = [
  {
    label: 'Pending',
    value: 1
  },
  {
    label: 'Reminder',
    value: 2
  },
  {
    label: 'Declined',
    value: 3
  },
  // {
  //   label: 'Closed',
  //   value: 4
  // },
  {
    label: 'Booked',
    value: 5
  }
];
export const VisaInquiryStatuses = [
  {
    label: 'Pending',
    value: 1
  },
  {
    label: 'Reminder',
    value: 2
  },
  {
    label: 'Declined',
    value: 4
  },
  {
    label: 'Closed',
    value: 5
  }
];

export const bookingStatuses = [
  {
    value: 1,
    label: 'Pending'
  },
  {
    value: 2,
    label: 'Confirmed'
  },
  {
    value: 3,
    label: 'Cancelled'
  }
];

export const paymentStatuses = [
  {
    value: 1,
    label: 'Unpaid'
  },
  {
    value: 2,
    label: 'Partially Paid'
  },
  {
    value: 3,
    label: 'Fully Paid'
  }
];
