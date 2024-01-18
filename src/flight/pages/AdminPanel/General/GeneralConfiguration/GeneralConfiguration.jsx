import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { notifyError } from '../../../../components/SharedLayouts/Toaster';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import useFlightCreate from '../../../../hooks/useFlightCreate';
import SimpleFormBuilder from '../../../../../common/components/FormComponents/SimpleFormBuilder';
import SimpleFormActions from '../../../../../common/components/FormComponents/SimpleFormActions';

const GeneralConfiguration = () => {
  // schema
  const general_configuration_schema = yup
    .object({
      flightPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      flightInvoicePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      groupFarePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      greetingExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      insurancePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      tourPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required'),
      visaPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720',
          'Enter number must be between 0 to 720',
          (value) => {
            if (value) {
              return value.match(/^(?:[0-9]|[1-9][0-9]|[1-6][0-9]{2}|720)$/);
            }
            return true;
          }
        )
        .required('This is Required')
    })
    .required();

  const {
    data: { data: generalConfigurationData = {} } = {},
    refetch: dataRefetch
  } = useQuery([`/api/GeneralConfiguration/GetCurrentGeneralConfiguration`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    }
  });

  // ADD mutation
  const {
    mutate: generalConfigurationMutate,
    isLoading: generalConfigurationLoading
  } = useFlightCreate({
    endpoint: '/api/GeneralConfiguration/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue(
      'flightPaymentExpireTimeLimit',
      `${data.flightPaymentExpireTimeLimit}`
    );
    setValue(
      'flightInvoicePaymentExpireTimeLimit',
      data.flightInvoicePaymentExpireTimeLimit
    );
    setValue(
      'groupFarePaymentExpireTimeLimit',
      `${data.groupFarePaymentExpireTimeLimit}`
    );
    setValue('greetingExpireTimeLimit', `${data.greetingExpireTimeLimit}`);
    setValue(
      'insurancePaymentExpireTimeLimit',
      `${data.insurancePaymentExpireTimeLimit}`
    );
    setValue(
      'tourPaymentExpireTimeLimit',
      `${data.tourPaymentExpireTimeLimit}`
    );
    setValue(
      'visaPaymentExpireTimeLimit',
      `${data.visaPaymentExpireTimeLimit}`
    );
  };

  // submit form
  const onSubmit = (data) => {
    generalConfigurationMutate(data);
  };

  // markup submit form
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(general_configuration_schema)
  });

  const inputFields = [
    {
      name: 'flightPaymentExpireTimeLimit',
      label: 'Flight'
    },
    {
      name: 'flightInvoicePaymentExpireTimeLimit',
      label: 'Flight Invoice'
    },
    {
      name: 'groupFarePaymentExpireTimeLimit',
      label: 'Group Fare'
    },
    {
      name: 'greetingExpireTimeLimit',
      label: ' Greeting'
    },
    {
      name: 'tourPaymentExpireTimeLimit',
      label: ' Tour'
    },
    {
      name: 'visaPaymentExpireTimeLimit',
      label: ' Visa'
    },
    { name: 'insurancePaymentExpireTimeLimit', label: 'Insurance' }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Payment Expire Time Limit</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    formInputs={inputFields}
                    control={control}
                  />

                  <SimpleFormActions
                    saveText={'Save Changes'}
                    isLoading={generalConfigurationLoading}
                    onFormReset={() => setFormValues(generalConfigurationData)}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GeneralConfiguration;
