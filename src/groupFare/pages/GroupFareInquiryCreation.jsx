import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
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
import { GroupFareComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase, scrollToForm } from '../../utilities/helperUtils';
import { validateDate, validateEmail } from '../../utilities/validationUtils';
import SendInquiryRegistrationEmail from '../components/Inquiry/Registration/SendInquiryRegistrationEmail';
import useGroupFareCreate from '../hooks/useGroupFareCreate';
import useGroupFareUpdate from '../hooks/useGroupFareUpdate';

const GroupFareInquiryCreation = () => {
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);

  const { data: { data: tripTypes = [] } = {} } = useQuery([
    '/api/Inquiry/GetDropdownForTripType'
  ]);

  const tripTypesData = tripTypes.map((type) => {
    return {
      id: type.id,
      name: convertToTitleCase(type.name)
    };
  });

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/Common/DropdownForAirports'
  ]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery([
    '/api/Common/DropdownForCabinClasses'
  ]);

  const groupFareCreationSchema = yup
    .object()
    .shape({
      customerName: yup.string().trim().required('Customer name is required'),
      phone: yup.string().trim().required('Customer phone number is required'),
      email: validateEmail().required('Email is required'),
      originAirportCode: yup
        .string()
        .trim()
        .required('Origin airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.destinationAirportCode !== value;
          }
        ),
      destinationAirportCode: yup
        .string()
        .trim()
        .required('Destination airport is required')
        .test(
          'notSame',
          'Origin and Destination can not be same',
          (value, context) => {
            return context?.parent?.originAirportCode !== value;
          }
        ),
      cabinClassId: yup
        .number('Class is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Class must be a whole number')
        .required('Class is required'),
      journeyDate: validateDate().required('The field cannot be left blank.'),
      returnDate: validateDate().when('tripType', (value, schema) => {
        return value[0] !== 1
          ? schema
              .required('Return date is required')
              .min(yup.ref('journeyDate'), 'Must be greater than journey date')
          : schema.notRequired();
      }),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .max(999, 'Number of travellers must not more than 3 digits')
        .required('Number of travellers is required'),
      tripType: yup
        .number('Trip type is required')
        .transform((p, o) => (o === '' ? null : p))
        .required('Trip Type is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset, watch } =
    useValidatedForm(groupFareCreationSchema);

  const tripType = watch('tripType');

  useEffect(() => {
    if (`${tripType}` === '1') {
      setValue('returnDate', null);
    }
  }, [tripType]);

  const formInputs = [
    {
      name: 'customerName',
      required: true
    },
    {
      name: 'phone',
      label: 'Phone Number',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      label: 'Email Address',
      required: true,
      inputProps: {
        type: 'email'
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
      required: Boolean(`${tripType}` !== '1'),
      inputProps: {
        dateOnly: true,
        min: watch('journeyDate'),
        readOnly: `${tripType}` === '1'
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
    scrollToForm();
  };

  const { mutate: inquiryCreateMutation, isLoading: inquiryCreateLoading } =
    useGroupFareCreate({
      endpoint: '/api/Inquiry/Add',
      onSuccess: ({ data }) => {
        setInquiryForUpdate(data?.data);
        setFormValues(data?.data);
      }
    });

  const { mutate: inquiryUpdateMutation, isLoading: inquiryUpdateLoading } =
    useGroupFareUpdate({
      endpoint: '/api/Inquiry/UpdateGroupFareInquiryData',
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
              <PermissionWrapper
                componentCode={GroupFareComponentCode.SendInquiryEmail}>
                {!!inquiryForUpdate?.id && (
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowEmailModal(true)}>
                    Send Email
                  </button>
                )}
              </PermissionWrapper>
            </div>
            <FormPermissionWrapper
              addComponentCode={GroupFareComponentCode.Add}
              updateComponentCode={GroupFareComponentCode.Update}
              isUpdating={!!inquiryForUpdate?.id}>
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
            </FormPermissionWrapper>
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

export default GroupFareInquiryCreation;
