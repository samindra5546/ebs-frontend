import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import TextInputController from '../../../flight/components/Common/FormComponents/TextInputController';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const InquiryListFilters = ({ setFilters = () => {} }) => {
  const { control, reset, handleSubmit } = useForm();

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const searchFields = [
    {
      name: 'CustomerName'
    },
    {
      name: 'PhoneNumber'
    },
    {
      name: 'NumberOfTravelers',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'DestinationCountryId',
      label: 'Destination Country',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'JourneyFromDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    },
    {
      name: 'JourneyToDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    },
    {
      name: 'ReturnFromDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    },
    {
      name: 'ReturnToDate',
      controller: DatePickerController,
      inputProps: {
        isQueryField: true
      }
    }
  ];

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (searchQuery) {
      setFilters(searchQuery);
    }
  };

  const onFormReset = () => {
    reset();
    setFilters('');
  };

  return (
    <div>
      <div className="form-validation">
        <form className="form-valide" onSubmit={handleSubmit(onFormSubmit)}>
          <div className="form-group row">
            {searchFields?.map(
              ({
                name = '',
                label = '',
                controller: InputController = TextInputController,
                inputProps = {}
              }) => (
                <div className={'form-group mb-3 col-xl-3'} key={name}>
                  <div>
                    <label className="fs-5" htmlFor={`input-${name}`}>
                      {`${label || convertToTitleCase(name)}:`}
                    </label>
                  </div>
                  <div>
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

          <div className="form-group my-2">
            <button
              type="submit"
              className="btn btn-primary"
              //   disabled={isLoading}
            >
              Filter
            </button>
            <button
              type="button"
              onClick={onFormReset}
              className="btn btn-danger ms-2">
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InquiryListFilters;
