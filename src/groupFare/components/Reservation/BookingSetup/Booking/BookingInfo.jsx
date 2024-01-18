import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useWatch } from 'react-hook-form';
import DatePickerController from '../../../../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../../../../common/components/FormComponents/FormInputLabel';
import ReactSelectInputController from '../../../../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../../../common/components/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../../../../common/components/FormComponents/TextAreaInputController';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import flightAPI from '../../../../../flight/helpers/flightAPI';
import { getCurrentDate } from '../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../utilities/helperUtils';

const BookingInfo = ({ control }) => {
  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/DropdownForAirports'
  ]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const { data: { data: tripTypes = [] } = {} } = useQuery([
    '/api/Inquiry/GetDropdownForTripType'
  ]);

  const tripTypesData = tripTypes.map((type) => {
    return {
      id: type.id,
      name: convertToTitleCase(type.name)
    };
  });

  const { data: { data: supplierOptions = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForGroupFareSuppliers'
  ]);

  const journeyDate = useWatch({ control, name: 'journeyDate', exact: true });
  const tripType = useWatch({ control, name: 'tripType', exact: true });

  const formInputs = [
    {
      name: 'requestDate',
      controller: DatePickerController,
      inputProps: {
        readOnly: true,
        dateOnly: true
      }
    },
    {
      name: 'tripType',
      label: 'Travel Type',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: tripTypesData
      }
    },
    {
      name: 'journeyDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        dateOnly: true,
        min: getCurrentDate()
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      required: `${tripType}` !== '1',
      inputProps: {
        dateOnly: true,
        min: journeyDate,
        readOnly: `${tripType}` === '1'
      }
    },
    {
      name: 'originAirportCode',
      label: 'From',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'To',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
      }
    },
    {
      name: 'cabinClassId',
      label: 'Class',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'supplierId',
      label: 'Supplier',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: supplierOptions
      }
    },
    {
      name: 'numberOfTravelers',
      required: true,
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
