import { HotelBookingPreviewTitle } from './HotelBookingPreviewTitle';
import { HotelBookingInfo } from './HotelBookingInfo';
import { HotelBookingCustomerInfo } from './HotelBookingCustomerInfo';
import { HotelBookingDetails } from './HotelBookingDetails';
import { HotelRoomDetails } from './HotelRoomDetails';
import { HotelOrderDetails } from './HotelOrderDetails';
import { HotelPaymentDetailsInfo } from './HotelPaymentDetailsInfo';

const bookingInfo = {
  bookingNumber: 'HB202502092H2CQB',
  // TODO: Need to format
  bookingDate: '2025-02-11 04:09:34.733868',
  bookingStatus: 'Paid'
};

const customerInfo = {
  customerName: 'Golam Rabbani',
  customerEmail: 'golam.rabbani.tn99443@gmail.com',
  customerContact: '+8801515635397'
};

const hotelInfo = {
  name: 'Royal Pearl Suites',
  location: 'Chittagong',
  rating: '3 star',
  email: 'royal@gmail.com',
  checkInDate: 'Mon, 10 February, 2025',
  checkOutDate: 'Tue, 11 February, 2025',
  totalStay: '1 day'
};

const rooms = [
  {
    type: 'Elite Suite',
    cancellationPolicy: 'Refundable',
    board: 'Breakfast Included',
    specialRequest: null,
    noOfAdults: 2,
    noOfChild: 1
  },
  {
    type: 'Sea view',
    cancellationPolicy: 'Non Refundable',
    board: 'Breakfast Included',
    specialRequest: null,
    noOfAdults: 1,
    noOfChild: 2
  }
];

const orderInfo = {
  product: 'Hotel',
  formOfPayment: 'Online',
  noOfRooms: 1,
  totalRackRate: '23716',
  // TODO: Need to see with ceil
  totalHotelOfferPercentage: 63.33,
  totalHotelOfferAmount: 15020,
  totalTaxesAndFees: 2305,
  subTotal: 11001,
  couponCode: 'Ray150',
  couponDiscountAmount: 500,
  convenienceFee: 758,
  grandTotal: 11259
};

// Maybe rich text
const notesForTravellers = {
  cancellationPolicy: 'Cancellation Policy',
  childPolicy: 'Child Policy',
  petPolicy: 'Pet Policy',
  houseRules: 'House Rules '
};

const paymentDetails = {
  totalPaid: 11259,
  paymentMethodName: 'Bkash',
  refundedAmount: 0
};

export function HotelBookingPreview() {
  return (
    <div className="py-5">
      <div className="container">
        <div className="card">
          <div className="card-body d-grid gap-3">
            <div>
              <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>

              <HotelBookingInfo bookingInfo={bookingInfo} />
            </div>

            <div>
              <HotelBookingPreviewTitle>Customer Info</HotelBookingPreviewTitle>

              <HotelBookingCustomerInfo customerInfo={customerInfo} />
            </div>

            <div>
              <HotelBookingPreviewTitle>Hotel Details</HotelBookingPreviewTitle>

              <HotelBookingDetails hotelDetails={hotelInfo} />
            </div>

            <div>
              <HotelBookingPreviewTitle>Room Details</HotelBookingPreviewTitle>

              <HotelRoomDetails rooms={rooms} />
            </div>

            <div>
              <HotelBookingPreviewTitle>Order Details</HotelBookingPreviewTitle>

              <HotelOrderDetails orderDetails={orderInfo} />
            </div>

            <div>
              <HotelBookingPreviewTitle>
                Payment Details
              </HotelBookingPreviewTitle>

              <HotelPaymentDetailsInfo paymentDetails={paymentDetails} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
