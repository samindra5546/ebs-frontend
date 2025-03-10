import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelRefundInitiateModal } from './HotelRefundInitiateModal';
import { REFUND_ACTION_BUTTONS_LABEL } from '../../../constants/constants';
import { showInitiateRefundAction } from '../../../utils';

const HotelRefundInitiate = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showRefundModal, setShowRefundModal] = useState(false);

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  function handleOpenRefundModal() {
    setShowRefundModal(true);
  }

  function handleCloseRefundModal() {
    setShowRefundModal(false);
  }

  const disabledRefundInitButton = !showInitiateRefundAction({
    bookingStatus: bookingDetailsData?.bookingStatus,
    paymentStatus: bookingDetailsData?.paymentStatus,
    refundStatus: bookingDetailsData?.refundStatus,
    refundAmount: bookingDetailsData?.priceSummary?.refundAmount
  });

  return (
    <>
      <PageTitle
        activeMenu="Hotel Refund Initiate"
        motherMenu="Hotel Reservation List"
        isBack
      />

      <div className="card">
        <div className="card-body">
          <BookingDetailsContent
            data={bookingDetailsData}
            isLoading={isBookingDetailsDataFetching}
            refundAction={
              <div className="my-3 d-flex justify-content-center gap-3 custom-button flex-wrap">
                <button
                  disabled={disabledRefundInitButton}
                  className="btn"
                  onClick={handleOpenRefundModal}>
                  {REFUND_ACTION_BUTTONS_LABEL.refundInitiate}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showRefundModal && (
        <HotelRefundInitiateModal
          id={id}
          onClose={handleCloseRefundModal}
          showModal={showRefundModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelRefundInitiate;

