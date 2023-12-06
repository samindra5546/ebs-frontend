import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import DatePickerController from '../../../flight/components/Common/FormComponents/DatePickerController';
import PhoneNumberInputController from '../../../flight/components/Common/FormComponents/PhoneNumberInputController';
import ReactSelectInputController from '../../../flight/components/Common/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../flight/components/Common/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../flight/components/Common/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { scrollToForm } from '../../../utilities/helperUtils';
import flightAPI from '../../../flight/helpers/flightAPI';
import useGroupFareCreate from '../../hooks/useGroupFareCreate';
import useGroupFareUpdate from '../../hooks/useGroupFareUpdate';
import * as yup from 'yup';
import useValidatedForm from '../../../flight/hooks/useValidatedForm';

const GroupFareInquiryCreation = () => {
  const [inquiryForUpdate, setInquiryForUpdate] = useState(null);

  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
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
      email: yup
        .string()
        .trim()
        .matches(/^[a-zA-Z0-9@.]+$/, 'Invalid email format')
        .required('Email is required'),
      address: yup.string().required('Address is required'),
      originCountryId: yup
        .number('Origin country is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Origin country must be a whole number')
        .required('Origin country is required'),
      destinationCountryId: yup
        .number('Destination country is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Destination country must be a whole number')
        .required('Destination country is required'),
      cabinClassId: yup
        .number('Cabin class is required')
        .transform((p, o) => (o === '' ? null : p))
        .integer('Cabin class must be a whole number')
        .required('Cabin class is required'),
      journeyDate: yup.date().required('Journey date is required'),
      returnDate: yup.date().required('Return date is required'),
      numberOfTravelers: yup
        .number('Number of travellers is required')
        .typeError('Number of travellers must be a number')
        .integer('Number of travellers must be a whole number')
        .min(1, 'Number of travellers must be greater than 0')
        .required('Number of travellers is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    groupFareCreationSchema
  );

  const formInputs = [
    {
      name: 'customerName',
      required: true
    },
    {
      name: 'phone',
      required: true,
      controller: PhoneNumberInputController,
      inputProps: {
        countryCodeKey: 'phoneCountryCode'
      }
    },
    {
      name: 'email',
      required: true,
      inputProps: {
        type: 'email'
      }
    },
    {
      name: 'address',
      required: true
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
      }
    },
    {
      name: 'originCountryId',
      label: 'Origin Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'destinationCountryId',
      label: 'Destination Country',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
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
      required: true,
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

  const requestInfoInputs = [
    {
      name: 'requestCode',
      label: 'Inquiry Id',
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'requestDate',
      label: 'Inquiry Date',
      controller: DatePickerController,
      inputProps: {
        readOnly: true
      }
    }
  ];

  const setFormValues = (data) => {
    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    if (inquiryForUpdate?.id) {
      requestInfoInputs.forEach((el) => {
        setValue(el.name, data[el.name]);
      });
    }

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
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                {!!inquiryForUpdate?.id && (
                  <SimpleFormBuilder
                    control={control}
                    formInputs={requestInfoInputs}
                  />
                )}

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

export default GroupFareInquiryCreation;

