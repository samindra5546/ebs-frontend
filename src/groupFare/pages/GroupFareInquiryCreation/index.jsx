import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import * as yup from 'yup';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import FormInputLabel from '../../../flight/components/Common/FormComponents/FormInputLabel';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SelectInputController from '../../../flight/components/Common/FormComponents/SelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import flightAPI from '../../../flight/helpers/flightAPI';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';
import {
  getCurrentDate,
  prettyDateTime
} from '../../../utilities/dateFormatter';
import {
  convertToTitleCase,
  scrollToForm
} from '../../../utilities/helperUtils';
import { validateEmail } from '../../../utilities/validationUtils';
import SendInquiryRegistrationEmail from '../../components/Inquiry/Registration/SendInquiryRegistrationEmail';
import AirportSelectInputController from '../../../flight/components/Common/FormComponents/AirportSelectInputController';
import useGroupFareCreate from '../../hooks/useGroupFareCreate';
import useGroupFareUpdate from '../../hooks/useGroupFareUpdate';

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

  const { data: { data: cabinClasses = [] } = {} } = useQuery(
    ['/api/CommonDropdown/DropdownForCabinClasses'],
    async () => {
      const { data } = await flightAPI(
        '/api/CommonDropdown/DropdownForCabinClasses'
      );
      return data;
    }
  );

  const groupFareCreationSchema = yup
    .object({
      customerName: yup.string().required('Customer name is required'),
      phone: yup.string().required('Customer phone number is required'),
      email: validateEmail().required('Email is required'),
      originAirportCode: yup.string().required('Origin airport is required'),
      destinationAirportCode: yup
        .string()
        .required('Destination airport is required'),
      cabinClassId: yup
        .number('Class is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Class must be a whole number')
        .required('Class is required'),
      journeyDate: yup.string().required('Journey date is required'),
      returnDate: yup.string().when('tripType', (value, schema) => {
        return value[0] !== 1
          ? schema.required('Return date is required')
          : schema.notRequired();
      }),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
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
      controller: AirportSelectInputController,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'destinationAirportCode',
      label: 'To',
      required: true,
      controller: AirportSelectInputController,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'journeyDate',
      required: true,
      controller: DatePickerController,
      inputProps: {
        dateOnly: true,
        min: getCurrentDate()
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

export default GroupFareInquiryCreation;

