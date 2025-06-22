import { HotelBookingPreviewTitle } from './HotelBookingPreviewTitle';
import { HotelBookingInfo } from './HotelBookingInfo';
import { HotelBookingCustomerInfo } from './HotelBookingCustomerInfo';
import { HotelBookingDetails } from './HotelBookingDetails';
import { HotelRoomDetails } from './HotelRoomDetails';
import { HotelOrderDetails } from './HotelOrderDetails';
import { HotelPaymentDetailsInfo } from './HotelPaymentDetailsInfo';
import { CancellationPolicy } from './CancellationPolicy';
import { AdditionalRequest } from './AdditionalRequest';

export function HotelBookingPreview({
  bookingInfo,
  customerInfo,
  hotelInfo,
  roomInfo,
  priceSummaryInfo,
  additionalRequest,
  paymentDetailsInfo,
  cancellationPolicies,
  refundAction,
  customerNote,
  bookingPurpose
}) {
  return (
    <div className="booking-info-list">
      {bookingInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Booking Info</HotelBookingPreviewTitle>

          <HotelBookingInfo bookingInfo={bookingInfo} />
        </div>
      )}

      {customerInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Customer Info</HotelBookingPreviewTitle>

          <HotelBookingCustomerInfo customerInfo={customerInfo} />
        </div>
      )}

      {hotelInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Hotel Details</HotelBookingPreviewTitle>

          <HotelBookingDetails hotelDetails={hotelInfo} />
        </div>
      )}

      {roomInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Room Details</HotelBookingPreviewTitle>

          <HotelRoomDetails rooms={roomInfo} />
        </div>
      )}

      {additionalRequest && (
        <div className="booking-info-item">
          <AdditionalRequest requests={additionalRequest} />
        </div>
      )}

      {bookingPurpose && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Booking Purpose</HotelBookingPreviewTitle>

          <p className="booking-purpose">{bookingPurpose}</p>
        </div>
      )}

      {customerNote && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Customer Note</HotelBookingPreviewTitle>

          <p className="customer-note">{customerNote}</p>
        </div>
      )}

      {priceSummaryInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Order Details</HotelBookingPreviewTitle>

          <HotelOrderDetails orderDetails={priceSummaryInfo} />
        </div>
      )}

      {refundAction && <>{refundAction}</>}

      {paymentDetailsInfo && (
        <div className="booking-info-item">
          <HotelBookingPreviewTitle>Payment Details</HotelBookingPreviewTitle>

          <HotelPaymentDetailsInfo paymentDetails={paymentDetailsInfo} />
        </div>
      )}

      {cancellationPolicies && (
        <div className="booking-info-item">
          <CancellationPolicy policies={cancellationPolicies} />
        </div>
      )}
    </div>
  );
}

