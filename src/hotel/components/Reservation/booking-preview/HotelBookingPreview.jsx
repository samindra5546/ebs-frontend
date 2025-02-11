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
  rating: 3,
  email: 'royal@gmail.com',
  checkInDate: '2025-02-20 00:00:00.0',
  checkOutDate: '2025-02-22 00:00:00.0',
  noOfNights: 1
};

const rooms = [
  {
    name: 'Delux',
    type: 'Elite Suite',
    cancellationPolicy: 'Refundable',
    board: 'Breakfast Included',
    specialRequest: null
  },
  {
    name: 'Delux',
    type: 'Sea view',
    cancellationPolicy: 'Non Refundable',
    board: 'Breakfast Included',
    specialRequest: null
  }
];

const orderInfo = {
  product: 'Hotel',
  noOfRooms: 1,
  totalRackRate: 23716,
  // TODO: Need to see with ceil
  totalHotelOfferPercentage: 63.33,
  totalHotelOfferAmount: 15020,
  totalTaxesAndFees: 2305,
  subTotal: 11001,
  couponCode: 'Ray150',
  couponDiscountAmount: 500,
  convenienceFee: 758,
  grandTotal: 11259,
  currencyCode: 'BDT'
};

const paymentDetails = {
  totalPaid: 11259,
  paymentMethodName: 'Bkash',
  refundedAmount: null
};

export function HotelBookingPreview() {
  return (
    <div className="py-5">
      <div className="container">
        <div className="card">
          <div className="card-body booking-info-list">
            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>

              <HotelBookingInfo bookingInfo={bookingInfo} />
            </div>

            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Customer Info</HotelBookingPreviewTitle>

              <HotelBookingCustomerInfo customerInfo={customerInfo} />
            </div>

            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Hotel Details</HotelBookingPreviewTitle>

              <HotelBookingDetails hotelDetails={hotelInfo} />
            </div>

            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Room Details</HotelBookingPreviewTitle>

              <HotelRoomDetails rooms={rooms} />
            </div>

            <div className="booking-info-item">
              <HotelBookingPreviewTitle>Order Details</HotelBookingPreviewTitle>

              <HotelOrderDetails orderDetails={orderInfo} />
            </div>

            <div className="booking-info-item">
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

