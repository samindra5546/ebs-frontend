import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelRefundApprovedModal } from './HotelRefundApprovalModal';
import { HotelRefundCancelModal } from './HotelRefundCancelModal';
import {
  HOTEL_REFUND_STATUS,
  REFUND_ACTION_BUTTONS_LABEL
} from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';

const HotelRefundApprovalQueue = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showApprovedModal, setShowApprovedModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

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

  function handleOpenCancelModal() {
    setShowCancelModal(true);
  }

  function handleCloseCancelModal() {
    setShowCancelModal(false);
  }

  const refundStatus = bookingDetailsData?.refundStatus;

  const disabledAction =
    refundStatus === HOTEL_REFUND_STATUS.IN_PROGRESS ||
    refundStatus === HOTEL_REFUND_STATUS.CANCELLED;

  return (
    <>
      <PageTitle
        activeMenu="Hotel Approval Queue List"
        motherMenu="Hotel Reservation List"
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
                  {REFUND_ACTION_BUTTONS_LABEL?.markAsRefundable}
                </button>
                <button
                  className="btn"
                  disabled={disabledAction}
                  onClick={handleOpenCancelModal}>
                  {REFUND_ACTION_BUTTONS_LABEL?.cancel}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showApprovedModal && (
        <HotelRefundApprovedModal
          id={id}
          onClose={handleCloseApprovedModal}
          showModal={showApprovedModal}
          refetch={refetch}
        />
      )}

      {showCancelModal && (
        <HotelRefundCancelModal
          id={id}
          showModal={showCancelModal}
          onClose={handleCloseCancelModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelRefundApprovalQueue;

