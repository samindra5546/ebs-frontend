import { useQuery } from '@tanstack/react-query';
import React from 'react';
import DatePickerController from '../../../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../flight/components/Common/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../../flight/components/Common/FormComponents/TextAreaInputController';
import TextInputController from '../../../../../flight/components/Common/FormComponents/TextInputController';
import flightAPI from '../../../../../flight/helpers/flightAPI';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const BookingInfo = ({ control }) => {
  const { data: { data: countryOptions = [] } = {} } = useQuery(
    ['/api/Country/DropdownForCountries'],
    async () => {
      const { data } = await flightAPI('/api/Country/DropdownForCountries');
      return data;
    }
  );

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForGroupFareSuppliers'
  ]);

  const formInputs = [
    {
      name: 'requestCode',
      label: 'Request Id',
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'requestDate',
      controller: DatePickerController,
      inputProps: {
        readOnly: true,
        dateOnly: true
      }
    },
    {
      name: 'journeyDate',
      controller: DatePickerController,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      inputProps: {
        dateOnly: true
      }
    },
    {
      name: 'commonSupplierId',
      label: 'Supplier',
      controller: SelectInputController,
      inputProps: {
        options: supplierOptions
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'originCountryId',
      label: 'Origin Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'destinationCountryId',
      label: 'Destination Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'numberOfTravelers',
      inputProps: {
        type: 'number'
      }
    }
  ];

  const formInputsSingle = [
    {
      name: 'serviceDescription',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'termsAndConditions',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'remarks'
    }
  ];

  return (
    <div className={'form-group row'}>
      <h4>Booking Info</h4>

      <SimpleFormBuilder control={control} formInputs={formInputs} />

      <div className={`form-group row `}>
        {formInputsSingle?.map(
          ({
            name = '',
            label = '',
            required = false,
            controller: InputController = TextInputController,
            inputProps = {}
          }) => (
            <div className={`col-xl-12 form-group mb-3 row`} key={name}>
              <div className="col-lg-2">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-lg-9">
                <InputController
                  control={control}
                  name={name}
                  {...inputProps}
                />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default BookingInfo;


