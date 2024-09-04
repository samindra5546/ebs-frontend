import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../common/components/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { validateDate, validateEmail } from '../../utilities/validationUtils';
import SendInquiryRegistrationEmail from '../components/Inquiry/Registration/SendInquiryRegistrationEmail';
import useCodCreate from '../hooks/useCodCreate';
import useCodUpdate from '../hooks/useCodUpdate';

const CodInquiryCreation = () => {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);

  const inquiryCreationSchema = yup
    .object()
    .shape({
      customerName: yup
        .string()
        .required('Customer name is required')
        .max(200, 'Customer name should be less than 200 characters'),
      phone: yup.string().required('Phone is required'),
      email: validateEmail()
        .required('Email is required')
        .max(200, 'Email should be less than 200 characters'),
      deliveryAddress: yup
        .string()
        .required('Delivery address is required')
        .max(500, 'Delivery address should be less than 500 characters'),
      flightType: yup
        .number()
        .typeError('Flight type is required')
        .required('Flight type is required'),
      cabinClassId: yup
        .number()
        .typeError('Cabin class is required')
        .required('Cabin class is required'),
      originAirportCode: yup
        .string()
        .required('From airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.destinationAirportCode !== value;
          }
        ),
      destinationAirportCode: yup
        .string()
        .required('To airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.originAirportCode !== value;
          }
        ),
      journeyDate: validateDate().required('Journey date is required'),
      returnDate: validateDate(),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers is required')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset, watch } =
    useValidatedForm(inquiryCreationSchema);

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
        dateOnly: true,
        min: new Date()
      }
    },
    {
      name: 'returnDate',
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: watch('journeyDate')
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
      endpoint: '/api/CashOnDeliveryInquiry/InquiryRegistrationUpdate',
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
      <PageTitle activeMenu="Inquiry Creation" motherMenu="Cash on Delivery" />
      <PermissionWrapper componentCode={FlightComponentCode?.View}>
      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!inquiryForUpdate?.id}>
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
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />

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
      </FormPermissionWrapper>
      </PermissionWrapper>

      {!!showEmailModal && (
        <PermissionWrapper componentCode={FlightComponentCode?.SendEmail}>
          <SendInquiryRegistrationEmail
            open={true}
            handleClose={() => setShowEmailModal(false)}
            inquiryId={inquiryForUpdate?.id}
          />
        </PermissionWrapper>
      )}
    </div>
  );
};

export default CodInquiryCreation;
