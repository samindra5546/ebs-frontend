import { useState } from 'react';
import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import {
  HOTEL_BOOKING_STATUS,
  HOTEL_REFUND_STATUS,
  REFUND_ACTION_BUTTONS_LABEL
} from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { HotelPendingManualRefundModal } from './HotelPendingManualRefundModal';

const HotelPendingManualRefund = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showApprovedModal, setShowApprovedModal] = useState(false);
  const { approve, voidApprove } = REFUND_ACTION_BUTTONS_LABEL

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  function handleOpenApprovedModal() {
    setShowApprovedModal(true);
  }

  function handleCloseApprovedModal() {
    setShowApprovedModal(false);
  }

  const disabledAction =
    bookingDetailsData?.refundStatus === HOTEL_REFUND_STATUS.APPROVED;

  const isVoid = bookingDetailsData?.bookingStatus === HOTEL_BOOKING_STATUS.VOID;

  return (
    <>
      <PageTitle
        activeMenu="Pending Manual Refund"
        motherMenu="Revenue Action"
        isBack
      />

      {id && <HotelBookingCycle bookingId={id} />}

      <div className="card">
        <div className="card-body">
          <BookingDetailsContent
            data={bookingDetailsData}
            isLoading={isBookingDetailsDataFetching}
            refundAction={
              <div className="my-3 d-flex justify-content-center gap-3 custom-button flex-wrap">
                <button
                  className="btn"
                  disabled={disabledAction}
                  onClick={handleOpenApprovedModal}>
                  {isVoid ? voidApprove : approve}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showApprovedModal && (
        <HotelPendingManualRefundModal
          id={id}
          onClose={handleCloseApprovedModal}
          showModal={showApprovedModal}
          refetch={refetch}
          title={isVoid ? "Void Approval" : "Refund Approval"}
        />
      )}
    </>
  );
};

export default HotelPendingManualRefund;

