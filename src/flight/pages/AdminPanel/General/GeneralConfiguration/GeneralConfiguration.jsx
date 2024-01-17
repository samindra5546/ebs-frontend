import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { notifyError } from '../../../../components/SharedLayouts/Toaster';
import PageTitle from '../../../../components/SharedLayouts/PageTitle';
import useFlightCreate from '../../../../hooks/useFlightCreate';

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
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(general_configuration_schema)
  });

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
              <h4 className="card-title">General Configuration</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Flight Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-flightPaymentExpireTimeLimit">
                          Flight Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-flightPaymentExpireTimeLimit"
                            name="val-flightPaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('flightPaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.flightPaymentExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Flight Invoice Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-flightInvoicePaymentExpireTimeLimit">
                          Flight Invoice Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-flightInvoicePaymentExpireTimeLimit"
                            name="val-flightInvoicePaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('flightInvoicePaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {
                                errors?.flightInvoicePaymentExpireTimeLimit
                                  ?.message
                              }
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Group Fare Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-groupFarePaymentExpireTimeLimit">
                          Group Fare Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-groupFarePaymentExpireTimeLimit"
                            name="val-groupFarePaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('groupFarePaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.groupFarePaymentExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Greeting Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-greetingExpireTimeLimit">
                          Greeting Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-greetingExpireTimeLimit"
                            name="val-greetingExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('greetingExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.greetingExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* Insurance Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-insurancePaymentExpireTimeLimit">
                          Insurance Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-insurancePaymentExpireTimeLimit"
                            name="val-insurancePaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('insurancePaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.insurancePaymentExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Tour Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-tourPaymentExpireTimeLimit">
                          Tour Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-tourPaymentExpireTimeLimit"
                            name="val-tourPaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('tourPaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.tourPaymentExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Visa Payment Expire Time Limit */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-visaPaymentExpireTimeLimit">
                          Visa Payment Expire Time Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-visaPaymentExpireTimeLimit"
                            name="val-visaPaymentExpireTimeLimit"
                            placeholder="Enter your value"
                            {...register('visaPaymentExpireTimeLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.visaPaymentExpireTimeLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={generalConfigurationLoading}>
                            {generalConfigurationLoading
                              ? 'Save Changing...'
                              : 'Save Changes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormValues(generalConfigurationData);
                            }}
                            className="btn btn-danger">
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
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
