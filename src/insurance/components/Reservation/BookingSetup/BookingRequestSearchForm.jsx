import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import * as yup from 'yup';

const BookingRequestSearchForm = ({ handleTicketNumberChange = () => {} }) => {
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId');

  //split size  schema
  const splitTicketNumberFormSchema = yup
    .object({
      splitSize: yup
        .number()
        .typeError('Please enter a valid number')
        .min(2, 'Minimum number of tickets is 2')
        .required('Number of tickets is required')
    })
    .required();

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(splitTicketNumberFormSchema)
  });

  return (
    <form onSubmit={handleSubmit(handleTicketNumberChange)}>
      <div className="form-group row flex-wrap gap-3">
        <label className="col-lg-2 col-form-label" htmlFor="val-splitSize">
          Request Id:
          <span className="text-danger">&nbsp;*</span>
        </label>
        <div className="col-lg-3 ">
          <Controller
            control={control}
            name="splitSize"
            defaultValue={requestId}
            render={({ field, fieldState: { error } }) => {
              return (
                <>
                  <input
                    type="number"
                    className="form-control"
                    id="val-splitSize"
                    name="val-splitSize"
                    placeholder="Number of tickets"
                    {...field}
                  />

                  {!!error?.message && (
                    <p className="text-danger m-0 mt-1">{error?.message}</p>
                  )}
                </>
              );
            }}
          />
        </div>

        <div className="col-lg-2 d-flex gap-2">
          <button type="submit" className="btn btn-primary w-100">
            Apply
          </button>
        </div>
      </div>
    </form>
  );
};

export default BookingRequestSearchForm;
