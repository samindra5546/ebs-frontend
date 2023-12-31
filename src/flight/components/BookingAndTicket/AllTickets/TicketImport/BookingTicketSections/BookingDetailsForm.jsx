import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import SelectInputController from '../../../../../../common/components/FormComponents/SelectInputController';
import TextInputController from '../../../../../../common/components/FormComponents/TextInputController';
import { getCurrentDateTime } from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';

const BookingDetailsForm = ({ control = {} }) => {
  const { data: { data: tripTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  const formInputs = [
    {
      name: 'bookingCode',
      props: {
        readOnly: true
      }
    },
    {
      name: 'ticketStatus',
      props: {
        readOnly: true
      }
    },
    {
      name: 'ticketIssueDate',
      controller: DatePickerController,
      props: {
        max: getCurrentDateTime()
      }
    },
    {
      name: 'supplierPNR'
    },
    {
      name: 'airlinePNR'
    },
    {
      name: 'tripTypeId',
      label: 'Journey Type',
      controller: SelectInputController,
      props: {
        options: tripTypeOptions
      }
    }
  ];

  return (
    <div>
      <div className="row">
        {formInputs?.map(
          ({
            name,
            label,
            controller: InputController = TextInputController,
            props = {}
          }) => (
            <div className="col-xl-6 form-group mb-2 row " key={name}>
              <div className="col-lg-4">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required
                />
              </div>
              <div className="col-lg-6">
                <InputController control={control} name={name} {...props} />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default BookingDetailsForm;
