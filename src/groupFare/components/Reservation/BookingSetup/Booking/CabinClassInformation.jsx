import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useFieldArray, useFormState } from 'react-hook-form';
import FormInputLabel from '../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import flightAPI from '../../../../../flight/helpers/flightAPI';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const CabinClassInformation = ({ control }) => {
  const {
    fields: bookingClassDetails = [{}],
    append,
    remove
  } = useFieldArray({
    control,
    name: 'bookingClassDetails',
    exact: true,
    keyName: 'fieldId'
  });

  const { errors: formErrors } = useFormState({
    control,
    name: 'bookingClassDetails',
    exact: true
  });

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const formInputs = [
    {
      name: 'cabinClassId',
      label: 'Class Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'numberOfTickets',
      required: true,
      inputProps: {
        type: 'number',
        defaultValue: 1
      }
    }
  ];

  return (
    <div>
      <div className="d-flex justify-content-between mb-3">
        <h4>Cabin Class Information</h4>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={() => append({ id: 0 })}>
          + Cabin Class
        </button>
      </div>

      {bookingClassDetails?.map(({ fieldId = '' }, index) => {
        return (
          <div key={fieldId} className="row mb-3">
            <div className="col-xl-12 d-flex justify-content-between align-items-center">
              {/* Form  */}
              {formInputs.map(
                ({
                  name = '',
                  label = '',
                  controller: InputController = TextInputController,
                  inputProps = {},
                  required = false
                }) => (
                  <div className="col-xl-6 form-group row" key={name}>
                    <div className="col-lg-4">
                      <FormInputLabel
                        label={label || convertToTitleCase(name)}
                        inputName={`bookingClassDetails[${index}].${name}`}
                        required={required}
                      />
                    </div>
                    <div className="col-lg-6">
                      <InputController
                        control={control}
                        name={`bookingClassDetails[${index}].${name}`}
                        {...inputProps}
                      />
                    </div>
                  </div>
                )
              )}
              <button
                className="btn btn-danger"
                type="button"
                disabled={bookingClassDetails?.length <= 1}
                onClick={() => remove(index)}>
                <i className="fa fa-trash"></i>
              </button>
            </div>
          </div>
        );
      })}

      <div>
        {formErrors?.bookingClassDetails?.message && (
          <span role="alert" className="d-block text-danger">
            * {formErrors?.bookingClassDetails?.message}
          </span>
        )}
      </div>
    </div>
  );
};

export default CabinClassInformation;
