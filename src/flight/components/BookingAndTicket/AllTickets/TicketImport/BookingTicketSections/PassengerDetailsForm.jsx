import React from 'react';
import { useFieldArray } from 'react-hook-form';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../../../../../common/components/FormComponents/PhoneNumberInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

const PassengerDetailsForm = ({ control = {} }) => {
  const { fields: passengerDetails = [] } = useFieldArray({
    control,
    name: 'passengerDetails',
    exact: true
  });

  const formInputs = [
    {
      name: 'passengerName',
      props: {
        readOnly: true
      }
    },
    {
      name: 'passengerType',
      props: {
        readOnly: true
      }
    },
    {
      name: 'email',
      isRequired: (pax) => !!pax?.isLeadPax
    },
    {
      name: 'phoneNumber',
      isRequired: (pax) => !!pax?.isLeadPax,
      controller: PhoneNumberInputController
    },
    {
      name: 'eTicketNumber'
    },
    {
      name: 'importBasePurchasePrice',
      label: 'Base Fare',
      props: {
        type: 'number'
      }
    },
    {
      name: 'importTaxPurchasePrice',
      label: 'Tax Fare',
      props: {
        type: 'number'
      }
    }
  ];

  return (
    <div>
      {passengerDetails?.map((passenger, index) => (
        <div key={passenger?.bookingPassengerId} className="row">
          {index !== 0 && <hr className="mt-3" />}

          <div className="col-xl-12">
            <h5>
              <u>Passenger {index + 1}:</u>
            </h5>
          </div>

          {!!passenger?.remarks && (
            <div
              className="alert alert-warning text-dark px-3 py-2 fs-14"
              role="alert">
              {passenger?.remarks}
            </div>
          )}

          {formInputs?.map(
            ({
              name,
              label,
              isRequired = () => true,
              controller: InputController = TextInputController,
              props = {}
            }) => (
              <div className="col-xl-6 form-group mb-2 row " key={name}>
                <div className="col-lg-4">
                  <FormInputLabel
                    required={isRequired(passenger)}
                    label={label || convertToTitleCase(name)}
                    inputName={`passengerDetails[${index}].${name}`}
                  />
                </div>
                <div className="col-lg-6">
                  <InputController
                    control={control}
                    name={`passengerDetails[${index}].${name}`}
                    placeholder={`Enter ${label || convertToTitleCase(name)}`}
                    {...props}
                  />
                </div>
              </div>
            )
          )}
        </div>
      ))}
    </div>
  );
};

export default PassengerDetailsForm;
