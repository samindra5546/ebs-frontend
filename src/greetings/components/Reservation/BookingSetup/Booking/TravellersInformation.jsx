import React from 'react';
import { useFieldArray, useFormState } from 'react-hook-form';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../flight/components/Common/FormComponents/FormInputLabel';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const TravellersInformation = ({ control }) => {
  const {
    fields: greetingBookingPassengers = [{}],
    append,
    remove
  } = useFieldArray({
    control,
    name: 'greetingBookingPassengers',
    exact: true
  });

  const { errors: formErrors } = useFormState({
    control,
    name: 'greetingBookingPassengers',
    exact: true
  });

  const formInputs = [
    {
      name: 'passengerName',
      required: true
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController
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

      {greetingBookingPassengers?.map((_, index) => {
        return (
          <div key={index} className="row">
            {index !== 0 && <hr className="mt-3" />}
            <div className="col-xl-12 d-flex justify-content-between align-items-center mb-3">
              <h6 className="m-0">
                <u>Traveller {index + 1}:</u>
              </h6>{' '}
              <button
                className="btn btn-danger"
                type="button"
                disabled={greetingBookingPassengers?.length <= 1}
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
                      inputName={`greetingBookingPassengers[${index}].${name}`}
                    />
                  </div>
                  <div className="col-lg-6">
                    <InputController
                      control={control}
                      name={`greetingBookingPassengers[${index}].${name}`}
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
        {formErrors?.greetingBookingPassengers?.message && (
          <span role="alert" className="d-block text-danger">
            * {formErrors?.greetingBookingPassengers?.message}
          </span>
        )}
      </div>
    </div>
  );
};

export default TravellersInformation;
