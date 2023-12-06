import { useQuery, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { Table } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import CustomLoading from '../../../../../flight/components/SharedLayouts/CustomLoading';
import useValidatedForm from '../../../../../flight/hooks/useValidatedForm';
import useGroupFareCreate from '../../../../hooks/useGroupFareCreate';

const PaymentClaimForm = () => {
  const { bookingId } = useParams();
  const queryClient = useQueryClient();

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery([`/api/Booking/GetBookingInfo?BookingId=${bookingId}`], {
    cacheTime: 0
  });

  const claimCreateSchema = yup
    .object({
      claimAmount: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
    })
    .required();

  const { control, handleSubmit, reset } = useValidatedForm(claimCreateSchema);

  const { mutate: claimCreateMutation, isLoading: claimCreateMutationLoading } =
    useGroupFareCreate({
      endpoint: '/api/Booking/PaymentClaimAdd',
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [
            '/api/Booking/GetPaymentHistoryList?BookingId=' + bookingId
          ]
        });

        bookingInfoRefetch();
        reset();
      }
    });

  const onFormSubmit = (data) => {
    const payload = {
      bookingId,
      claimAmount: data.claimAmount
    };

    claimCreateMutation(payload);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Payment Claim</h4>
      </div>
      <div className="card-body">
        {bookingInfoLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <>
            <form onSubmit={handleSubmit(onFormSubmit)}>
              <Table
                responsive
                className="primary-table-bordered table-bordered mt-2">
                <thead className="thead-primary">
                  <tr>
                    <th scope="col" className="w-25">
                      Total Service Amount
                    </th>
                    <th scope="col" className="w-25">
                      Total Paid
                    </th>
                    <th scope="col" className="w-25">
                      Total Due
                    </th>
                    <th scope="col" className="w-25">
                      Claim Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{bookingInfo?.netInvoiceAmount}</td>
                    <td>{bookingInfo?.totalPaidAmount}</td>
                    <td>{bookingInfo?.totalDueAmount}</td>
                    <td>
                      <TextInputController
                        control={control}
                        name="claimAmount"
                        type="number"
                      />
                    </td>
                  </tr>
                </tbody>
              </Table>
              <div className="d-flex justify-content-end">
                <div className="d-flex gap-3">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={claimCreateMutationLoading}>
                    Save
                  </button>
                  <button
                    className="btn btn-danger"
                    type="button"
                    onClick={() => reset()}>
                    Reset
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentClaimForm;

