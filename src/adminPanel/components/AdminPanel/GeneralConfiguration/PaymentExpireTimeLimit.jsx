import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const PaymentExpireTimeLimit = () => {
  
  // schema
  
  const paymentExpireTimeLimitSchema = yup
    .number()
    .typeError('Payment Expire Time Limit is required')
    .min(1, 'Enter a number between 1 and 720, with up to 2 decimal places')
    .max(720, 'Enter a number between 1 and 720, with up to 2 decimal places')
    .test(
      'valid-range',
      'Enter a number between 1 and 720, with up to 2 decimal places',
      (value) => {
        if (value === undefined || value === null) return false;
        const numericValue = parseFloat(value);
        const isValidDecimalPlaces = /^-?\d+(\.\d{1,2})?$/.test(
          value.toString()
        );
        return isValidDecimalPlaces && numericValue >= 1 && numericValue <= 720;
      }
    );

  const general_configuration_schema = yup
    .object()
    .shape({
      flightPaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      flightInvoicePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      groupFarePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      greetingExpireTimeLimit: paymentExpireTimeLimitSchema,
      insurancePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      tourPaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      visaPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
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
  } = useAdminPanelCreate({
    endpoint: '/api/GeneralConfiguration/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();

    inputFields?.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
  };

  // submit form
  const onSubmit = (data) => {
    generalConfigurationMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(general_configuration_schema)
  });

  const inputFields = [
    {
      name: 'flightPaymentExpireTimeLimit',
      label: (
        <>
          Flight <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'flightInvoicePaymentExpireTimeLimit',
      label: (
        <>
          Flight Invoice <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'groupFarePaymentExpireTimeLimit',
      label: (
        <>
          Group Fare <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'greetingExpireTimeLimit',
      label: (
        <>
          Greeting <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'tourPaymentExpireTimeLimit',
      label: (
        <>
          Tour <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'visaPaymentExpireTimeLimit',
      label: (
        <>
          Visa <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'insurancePaymentExpireTimeLimit',
      label: (
        <>
          Insurance <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    }
  ];
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Payment Expire Time Limit</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate>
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
    </div>
  );
};

export default PaymentExpireTimeLimit;
