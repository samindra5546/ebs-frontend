import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../flight/components/Common/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import {
  getCurrentDate,
  prettyDateTime
} from '../../../utilities/dateFormatter';
import { validateEmail } from '../../../utilities/validationUtils';
import SendInquiryRegistrationEmail from '../../components/Inquiry/Registration/SendInquiryRegistrationEmail';
import useGreetingsCreate from '../../hooks/useGreetingsCreate';
import useGreetingsUpdate from '../../hooks/useGreetingsUpdate';

const GreetingsInquiryRegistration = () => {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/DropdownForAirports'
  ]);

  const inquiryCreationSchema = yup
    .object({
      customerName: yup.string().required('Customer name is required'),
      flightNumber: yup.string().required('Flight number is required'),
      phone: yup.string().required('Customer phone number is required'),
      email: validateEmail().required('Customer email is required'),
      airportCode: yup.string().required('The field cannot be left blank.'),
      flightDate: yup.string().required('Flight date is required'),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .max(999, 'Number of travellers must not more than 3 digits')
        .required('Number of travellers is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    inquiryCreationSchema
  );

  const formInputs = [
    {
      name: 'customerName',
      required: true
    },
    {
      name: 'phone',
      label: 'Customer Phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      label: 'Customer Email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'flightDate',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: getCurrentDate()
      }
    },
    {
      name: 'flightNumber',
      required: true
    },
    {
      name: 'airportCode',
      label: 'Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports,
        valueKey: 'code'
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

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
  };

  const { mutate: inquiryCreateMutation, isLoading: inquiryCreateLoading } =
    useGreetingsCreate({
      endpoint: '/api/Inquiry/GreetingInquiryRegistrationAdd',
      onSuccess: ({ data }) => {
        console.log(data);
        setInquiryForUpdate(data?.data);
        setFormValues(data?.data);
      }
    });

  const { mutate: inquiryUpdateMutation, isLoading: inquiryUpdateLoading } =
    useGreetingsUpdate({
      endpoint: '/api/Inquiry/GreetingInquiryRegistrationUpdate',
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
        activeMenu="Inquiry Registration"
        motherMenu="Inquiry & Bookings"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Inquiry Registration</h4>

              {!!inquiryForUpdate?.id && (
                <button
                  className="btn btn-primary"
                  onClick={() => setShowEmailModal(true)}>
                  Send Email
                </button>
              )}
            </div>
            <div className="card-body">
              <div className={`row ${inquiryForUpdate?.id ? '' : 'd-none'}`}>
                <div className="col-xl-6 form-group mb-3 row">
                  <div className="col-lg-4">
                    <FormInputLabel
                      required
                      inputName="requestCode"
                      label="Request ID"
                    />
                  </div>
                  <div className="col-lg-6">
                    <div readOnly className="form-control m-0 pt-0">
                      {inquiryForUpdate?.requestCode}
                    </div>
                  </div>
                </div>

                <div className="col-xl-6 form-group mb-3 row">
                  <div className="col-lg-4">
                    <FormInputLabel
                      required
                      inputName="requestDate"
                      label="Request Date"
                    />
                  </div>
                  <div className="col-lg-6">
                    <p readOnly className="form-control m-0 pt-0">
                      {prettyDateTime(inquiryForUpdate?.requestDate, true)}
                    </p>
                  </div>
                </div>
              </div>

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

      {!!showEmailModal && (
        <SendInquiryRegistrationEmail
          open={true}
          handleClose={() => setShowEmailModal(false)}
          inquiryId={inquiryForUpdate?.id}
        />
      )}
    </div>
  );
};

export default GreetingsInquiryRegistration;

