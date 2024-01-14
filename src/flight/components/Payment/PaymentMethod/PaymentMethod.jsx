import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { useConfigurationContext } from '../../../context/ConfigurationProvider';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import ImageDropzone from '../../Common/ImageDropzone';
import PageTitle from '../../SharedLayouts/PageTitle';
import PaymentMethodTable from './PaymentMethodTable';

const PaymentMethod = () => {
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const { page, size, setPage, setSize } = useUrlPagination();
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const PaymentMethodImageUrlWidth =
    ImageConfiguration?.PaymentMethodImageUrlWidth;
  const PaymentMethodImageUrlHeight =
    ImageConfiguration?.PaymentMethodImageUrlHeight;

  const {
    data: allPaymentMethods = {},
    isLoading: allPaymentMethodLoading,
    refetch
  } = useQuery(['/api/PaymentMethod/GetAll'], {
    onSuccess: ({ data = {} }) => {
      // Go one page back
      if (page > 1 && page * size - size >= data?.totalRecords) {
        setPage((page) => page - 1);
      }
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message);
    }
  });

  const { data: { data: paymentMethodForUpdate } = {} } = useQuery(
    [`/api/PaymentMethod/Get/${paymentMethodId}`],
    {
      enabled: !!paymentMethodId,
      onSuccess: ({ data }) => setFormValues(data)
    }
  );

  //payment method create schema

  const paymentMethodCreateSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Payment method name is required')
        .max(200, 'Payment method name can not be more than 200 characters'),
      paymentGatewayChannel: yup
        .string()
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        })
        .required('Payment Gatway Channel is required'),
      paymentGatewayCardType: yup
        .string()
        .required('Payment method card type is required')
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        }),
      gatewayChargeRate: yup
        .string()
        .test(
          'chargeRate',
          'Gateway charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Gateway charge rate is required'),
      isCash: yup.string().trim().required('Is Card is required'),
      isBank: yup.string().trim().required('Is Bank is required'),
      logo: yup
        .mixed()
        .test('fileSize', 'Maximum file size 3MB', (value) => {
          return value?.size <= 3000000;
        })
        .required('Logo is required')
    })
    .required();

  const paymentMethodUpdateSchema = yup
    .object({
      name: yup
        .string()
        .trim()
        .required('Payment method name is required')
        .max(200, 'Payment method name can not be more than 200 characters'),
      paymentGatewayChannel: yup
        .string()
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return parseInt(value) > 0;
        })
        .matches(
          /^(?!0\d)\d{1,3}$/,
          'Maximum number limit 3 digit and no decimal number'
        )
        .required('Channel number required'),
      paymentGatewayCardType: yup
        .string()
        .required('Payment method card type is required')
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        }),
      gatewayChargeRate: yup
        .string()
        .test(
          'chargeRate',
          'Gateway charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Gateway charge rate is required'),
      isCash: yup.string().trim().required('Is Card is required'),
      isApplicableForB2CUser: yup
        .string()
        .trim()
        .required('Is Applicable For B2C User is required'),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 3MB', (value) => {
              return value?.size <= 3000000;
            })
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // payment method  create mutation
  const {
    mutate: paymentMethodAddMutate,
    isLoading: paymentMethodCreationLoading
  } = useFlightCreate({
    endpoint: '/api/PaymentMethod/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  // payment method update mutation
  const {
    mutate: paymentMethodUpdateMutate,
    isLoading: paymentMethodUpdateLoading
  } = useFlightUpdate({
    isMultiPart: true,
    endpoint: '/api/PaymentMethod/Update',
    onSuccess: () => {
      refetch();
      reset();
      setPaymentMethodId('');
    }
  });

  // payment method submit form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    setFocus,
    control,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(
      paymentMethodId ? paymentMethodUpdateSchema : paymentMethodCreateSchema
    ),
    defaultValues: {
      logo: undefined
    }
  });

  const onSubmit = (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('paymentGatewayChannel', data.paymentGatewayChannel);
    formData.append('paymentGatewayCardType', data.paymentGatewayCardType);
    formData.append('gatewayChargeRate', data.gatewayChargeRate);
    formData.append('isApplicableForB2CUser', data.isApplicableForB2CUser);
    formData.append('isCash', data.isCash);
    formData.append('isActive', data.isActive);
    formData.append('isBank', data.isBank);
    if (typeof data.logo === 'object') {
      formData.append('logo', data.logo);
    } else {
      formData.append('logo', null);
    }

    if (paymentMethodId) {
      formData.append('id', paymentMethodId);
      paymentMethodUpdateMutate(formData);
    } else {
      paymentMethodAddMutate(formData);
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('name', data.name);
    setValue('logo', data.logoUrl);
    setValue('paymentGatewayChannel', `${data.paymentGatewayChannel}`);
    setValue('paymentGatewayCardType', `${data.paymentGatewayCardType}`);
    setValue('gatewayChargeRate', `${data.gatewayChargeRate}`);
    setValue('isApplicableForB2CUser', data.isApplicableForB2CUser);
    setValue('isCash', data.isCash);
    setValue('isActive', data.isActive);
    setValue('isBank', data.isBank);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Payment Method"
        motherMenu="Configuration"
        pageContent="Payment Method"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {paymentMethodId ? 'Update' : 'Create'} Payment Method
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-payment-method">
                          Method Name
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-payment-method"
                            name="val-payment-method"
                            placeholder="Enter payment method name"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-channel">
                          Gatway Channel
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-channel"
                            name="val-channel"
                            placeholder="Enter payment gateway channel"
                            {...register('paymentGatewayChannel')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentGatewayChannel?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-card-channel">
                          Gatway Card Type
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-card-channel"
                            name="val-card-channel"
                            placeholder="Enter payment gateway card type"
                            {...register('paymentGatewayCardType')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentGatewayCardType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-gatewayChargeRate">
                          Gateway Charge Rate(%)
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step={'any'}
                            className="form-control"
                            id="val-gatewayChargeRate"
                            name="val-gatewayChargeRate"
                            placeholder="Enter payment gateway charge rate"
                            {...register('gatewayChargeRate')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.gatewayChargeRate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isApplicableForB2CUser">
                          Applicable For B2C
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isApplicableForB2CUser"
                              {...register('isApplicableForB2CUser')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isApplicableForB2CUser">
                              Yes
                            </label>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.isApplicableForB2CUser?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isActive"
                              {...register('isActive')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isActive">
                              Active
                            </label>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.isActive?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label className="col-lg-4 col-form-label">
                          Logo
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${PaymentMethodImageUrlWidth}px X Height: ${PaymentMethodImageUrlHeight}px)`}
                            aspectRatioInfo={6 / 2}
                            registerName={'logo'}
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isCash">
                          Is Cash
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isCash"
                              {...register('isCash')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isCash">
                              Yes
                            </label>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.isCash?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="isBank">
                          Is Bank
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="isBank"
                              {...register('isBank')}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="isBank">
                              Yes
                            </label>
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.isBank?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!paymentMethodId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodCreationLoading}>
                              {paymentMethodCreationLoading
                                ? `Saving...`
                                : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodUpdateLoading}>
                              {paymentMethodUpdateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {paymentMethodId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(paymentMethodForUpdate);
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setPaymentMethodId('');
                            }}
                            className="btn btn-danger">
                            {paymentMethodId ? 'Cancel' : 'Reset'}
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
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Payment Method List</h4>
              {/* <TableSearchBar /> */}
            </div>
            <div className="card-body">
              <PaymentMethodTable
                allPaymentMethods={allPaymentMethods}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                allPaymentMethodLoading={allPaymentMethodLoading}
                refetch={refetch}
                reset={reset}
                setPaymentMethodId={setPaymentMethodId}
                paymentMethodId={paymentMethodId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethod;
