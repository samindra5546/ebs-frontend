import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../../flight/helpers/flightAPI';
import { scrollToForm } from '../../../utilities/helperUtils';
import useInsuranceCreate from '../../hooks/useInsuranceCreate';
import useInsuranceUpdate from '../../hooks/useInsuranceUpdate';

const InsuranceInquiryCreation = () => {
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);
  const { control, handleSubmit, setValue, setFocus, reset } = useForm();

  const { data: { data: countryOptions = [] } = {} } = useQuery(
    ['/api/Country/DropdownForCountries'],
    async () => {
      const { data } = await flightAPI('/api/Country/DropdownForCountries');
      return data;
    }
  );

  const formInputs = [
    {
      name: 'customerName'
    },
    {
      name: 'phone',
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      inputProps: {
        type: 'email'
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
      name: 'journeyDate',
      controller: DatePickerController
    },
    {
      name: 'returnDate',
      controller: DatePickerController
    },
    {
      name: 'numberOfTravelers',
      inputProps: {
        type: 'number'
      }
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const { mutate: inquiryCreateMutation, isLoading: inquiryCreateLoading } =
    useInsuranceCreate({
      endpoint: '/api/Inquiry/InsuranceInquiryRegistraionAdd',
      onSuccess: ({ data }) => {
        setInquiryForUpdate(data?.data);
        setFormValues(data?.data);
      }
    });

  const { mutate: inquiryUpdateMutation, isLoading: inquiryUpdateLoading } =
    useInsuranceUpdate({
      endpoint: '/api/Inquiry/InsuranceInquiryRegistraionUpdate',
      onSuccess: ({ data }) => {
        setInquiryForUpdate(data?.data);
        setFormValues(data?.data);
      }
    });

  const handleFormSubmit = (data) => {
    if (inquiryForUpdate?.id) {
      data['id'] = inquiryForUpdate.id;
      inquiryUpdateMutation(data);
    } else {
      inquiryCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setInquiryForUpdate(null);
    reset();
  };

  return (
    <div>
      <PageTitle
        activeMenu="Inquiry Creation"
        motherMenu="Inquiry & Bookings"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Inquiry Creation</h4>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <SimpleFormBuilder control={control} formInputs={formInputs} />

                <SimpleFormActions
                  onFormReset={handleFormReset}
                  onUpdateReset={() => setFormValues(inquiryForUpdate)}
                  isUpdating={!!inquiryForUpdate?.id}
                  isLoading={inquiryCreateLoading || inquiryUpdateLoading}
                />
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsuranceInquiryCreation;
