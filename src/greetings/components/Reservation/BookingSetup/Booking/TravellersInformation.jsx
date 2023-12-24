import React from 'react';
import { useFieldArray, useFormState } from 'react-hook-form';
import DatePickerController from '../../../../../common/components/FormComponents/DatePickerController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';
import FormInputLabel from '../../../../../common/components/FormComponents/FormInputLabel';
import { getCurrentDate } from '../../../../../utilities/dateFormatter';

const TravellersInformation = ({ control }) => {
  const {
    fields: bookingPassengers = [{}],
    append,
    remove
  } = useFieldArray({
    control,
    name: 'bookingPassengers',
    exact: true
  });

  const { errors: formErrors } = useFormState({
    control,
    name: 'bookingPassengers',
    exact: true,
    keyName: 'filedId'
  });

  const formInputs = [
    {
      name: 'passengerName',
      required: true
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        max: getCurrentDate()
      }
    },
    {
      name: 'passportNumber'
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between mb-2">
        <h4>Travellers Information</h4>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => append({ id: 0 })}>
          + Traveller
        </button>
      </div>

      {bookingPassengers?.map(({ filedId = '' }, index) => {
        return (
          <div key={filedId} className="row">
            {index !== 0 && <hr className="mt-3" />}
            <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
              <h6 className="m-0">
                <u>Traveller {index + 1}:</u>
              </h6>{' '}
              <button
                className="btn btn-danger"
                type="button"
                disabled={bookingPassengers?.length <= 1}
                onClick={() => remove(index)}>
                <i className="fa fa-trash"></i>
              </button>
            </div>

            {/* Form  */}
            {formInputs.map(
              ({
                name = ' ',
                label = '',
                required = false,
                controller: InputController = TextInputController,
                inputProps = {}
              }) => (
                <div
                  className="col-xl-6
                 form-group mb-3 row"
                  key={name}>
                  <div className="col-lg-4">
                    <FormInputLabel
                      required={required}
                      label={label || convertToTitleCase(name)}
                      inputName={`bookingPassengers[${index}].${name}`}
                    />
                  </div>
                  <div className="col-lg-6">
                    <InputController
                      control={control}
                      name={`bookingPassengers[${index}].${name}`}
                      {...inputProps}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        );
      })}

      <div>
        {formErrors?.bookingPassengers?.message && (
          <span role="alert" className="d-block text-danger">
            * {formErrors?.bookingPassengers?.message}
          </span>
        )}
      </div>
    </div>
  );
};

export default TravellersInformation;

