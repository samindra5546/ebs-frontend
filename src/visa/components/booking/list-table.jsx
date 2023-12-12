import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import { useVisaPut } from '../../visa-api/visaQueryClient';
import { visaBookingDateFormatter } from '../../visa-utils/dateFormatter';

const columnHelper = createColumnHelper();

const VisaBookingActionColumn = (props) => {
  const navigate = useNavigate();
  const { mutate: handleCancel } = useVisaPut(
    `/visaBooking/cancleVisaBooking?id=${props?.getValue()}`
  );
  return (
    <div className="d-flex gap-2">
      <span
        style={{ cursor: 'pointer' }}
        onClick={() => {
          navigate('/visa-booking', {
            state: {
              bookingId: props.getValue()
            }
          });
        }}>
        <u>Edit</u>
      </span>
      <span style={{ cursor: 'pointer' }} onClick={() => handleCancel({})}>
        <u>Cancel</u>
      </span>
      <span
        style={{ cursor: 'pointer' }}
        onClick={
          () => console.log({ props })
          // navigate('/traveller-status', {
          //   state: {
          //     inquiryNumber: props.getValue()
          //   }
          // })
        }>
        <u>Status Update</u>
      </span>
    </div>
  );
};

export const VisaBookingListColumns = [
  columnHelper.accessor('inquiryNumber', {
    header: () => <span>Request ID</span>
  }),
  columnHelper.accessor('requestDate', {
    header: () => <span>Request Date</span>,
    cell: (props) => (
      <span>
        {props?.getValue()
          ? visaBookingDateFormatter(new Date(props.getValue()))
          : null}
      </span>
    )
  }),
  columnHelper.accessor('countryName', {
    header: () => <span>Country Name</span>
  }),
  columnHelper.accessor('bookingDate', {
    header: () => <span>Booking Date</span>,
    cell: (props) => (
      <span>
        {props?.getValue()
          ? visaBookingDateFormatter(new Date(props.getValue()))
          : null}
      </span>
    )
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
  }),
  columnHelper.accessor('id', {
    header: () => <span>Action</span>,
    cell: VisaBookingActionColumn
  })
];

