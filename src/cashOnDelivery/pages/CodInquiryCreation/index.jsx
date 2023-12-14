import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../flight/components/Common/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { validateEmail } from '../../../utilities/validationUtils';
import SendInquiryRegistrationEmail from '../../components/Inquiry/Registration/SendInquiryRegistrationEmail';
import useCodCreate from '../../hooks/useCodCreate';
import useCodUpdate from '../../hooks/useCodUpdate';

const CodInquiryCreation = () => {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);

  const inquiryCreationSchema = yup
    .object({
      customerName: yup.string().required('Customer name is required'),
      phone: yup.string().required('Phone is required'),
      email: validateEmail().required('Email is required'),
      deliveryAddress: yup.string().required('Delivery address is required'),
      flightType: yup
        .number()
        .typeError('Flight type is required')
        .required('Flight type is required'),
      cabinClassId: yup
        .number()
        .typeError('Cabin class is required')
        .required('Cabin class is required'),
      originAirportCode: yup.string().required('From airport is required'),
      destinationAirportCode: yup.string().required('To airport is required'),
      journeyDate: yup.string().required('Journey date is required'),
      returnDate: yup.string().required('Journey date is required'),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    inquiryCreationSchema
  );

  const { data: { data: airportOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForAirportsWithCode'
  ]);

  const { data: { data: cabinClassOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const { data: { data: flightTypeOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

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
      name: 'deliveryAddress',
      required: true
    },
    {
      name: 'flightType',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: flightTypeOptions
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: cabinClassOptions
      }
    },
    {
      name: 'originAirportCode',
      label: 'From',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'To',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airportOptions,
        valueKey: 'code'
      }
    },
    {
      name: 'journeyDate',
      required: true,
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
    useCodCreate({
      endpoint: '/api/CashOnDeliveryInquiry/InquiryRegistrationAdd',
      onSuccess: ({ data }) => {
        setInquiryForUpdate(data?.data);
        setFormValues(data?.data);
      }
    });

  const { mutate: inquiryUpdateMutation, isLoading: inquiryUpdateLoading } =
    useCodUpdate({
      endpoint: '/api/Inquiry/CodInquiryRegistraionUpdate',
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

export default CodInquiryCreation;
