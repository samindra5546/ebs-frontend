import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useFieldArray, useFormState } from 'react-hook-form';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../flight/components/Common/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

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
    exact: true
  });

  const { data: { data: nationalityOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForNationalities'
  ]);

  const formInputs = [
    {
      name: 'passengerName',
      required: true
    },
    {
      name: 'phone',
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'dateOfBirth',
      controller: DatePickerController
    },
    {
      name: 'nationalityId',
      label: 'Nationality',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: nationalityOptions
      }
    },
    {
      name: 'passportNumber'
    },
    {
      name: 'passportExpireDate',
      controller: DatePickerController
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

      {bookingPassengers?.map((_, index) => {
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
                controller: InputController = TextInputController,
                inputProps = {},
                required = false
              }) => (
                <div
                  className="col-xl-6
                 form-group mb-3 row"
                  key={name}>
                  <div className="col-lg-4">
                    <FormInputLabel
                      label={label || convertToTitleCase(name)}
                      inputName={`bookingPassengers[${index}].${name}`}
                      required={required}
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

