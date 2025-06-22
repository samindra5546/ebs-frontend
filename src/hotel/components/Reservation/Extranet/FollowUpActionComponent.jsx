import React, { useState } from 'react';
import CustomModal from '../../../../shared/components/CustomModal';
import * as yup from 'yup';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { CustomInput } from '../../../../shared/hook-form-components';
import { usePostMutation, useGetQuery } from '../../../../shared/api/Mutations';
import Loader from '../../../../flight/components/SharedLayouts/Loader';
import { formatDateTimeWithShortMonthYear } from '../../../../shared/utils/dateFormatter';
import { isValidUrl } from '../../../utils';
import { FollowUpAction } from '../../../../shared/components/table/CustomTableActions';
import { Container } from 'react-bootstrap';
import Timeline from '../../shared/Timeline';

export const FollowUpActionComponent = ({
  isShowFollowUpModal,
  bookingId,
  handleCloseModal
}) => {
  const {
    data: bookingFollowUpData,
    isFetching: isBookingFollowUpDataFetching,
    refetch
  } = useGetQuery(
    ['bookingFollowUpData', bookingId],
    `/bookings/followUp/${bookingId}`,
    {
      enabled: !!bookingId,
      select: (data) => {
        // transforming data to match the expected format for the Timeline component
        return data?.map((log) => ({
          header: log.followedBy,
          date: log.followUpOn,
          description: log.followUpRemarks
        }));
      }
    }
  );

  const { control, handleSubmit, reset } = useHookForm({
    schema: HotelInitiateVoidFormSchema,
    defaultValues: hotelInitiateVoidFormDefaultValues
  });

  // create a mutation for follow-up action
  const { mutateAsync } = usePostMutation('bookings/followUp');

  const onSubmit = async (data) => {
    if (!data) return;

    const payload = {
      bookingId,
      followUpRemarks: data?.comments
    };

    await mutateAsync(payload);

    if (refetch) {
      refetch();
    }

    reset();
    handleCloseModal();
  };

  return (
    <CustomModal
      title="Follow Up"
      showModal={!!isShowFollowUpModal}
      onClose={handleCloseModal}>
      <Container fluid>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CustomInput
            label="Comments"
            control={control}
            name="comments"
            isMultiline
            isRequired
          />

          <div className="mt-3 mb-5">
            <div className="row">
              <div className="form-group p-0">
                <div className="col-lg-12 p-0 text-end">
                  <button type="submit" className="btn btn-primary me-3">
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger me-3"
                    onClick={reset}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
        <p className="border-bottom"></p>
        {/* History Section */}
        {bookingFollowUpData?.length > 0 && (
          <div className="mt-4">
            <Timeline
              data={bookingFollowUpData}
              isLoading={isBookingFollowUpDataFetching}
            />
          </div>
        )}
      </Container>
    </CustomModal>
  );
};

const HotelInitiateVoidFormSchema = yup.object({
  comments: yup
    .string()
    .max(500, 'Comment must not exceed 500 characters')
    .required('Comment is required')
});

const hotelInitiateVoidFormDefaultValues = {
  comments: ''
};

