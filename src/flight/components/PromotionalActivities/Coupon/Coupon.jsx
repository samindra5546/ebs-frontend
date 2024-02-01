import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { getCurrentDateTime } from '../../../../utilities/dateFormatter';
import { validAndActivationValidationSchemaInject } from '../../../helpers/commonValidationSchemas';
import flightAPI from '../../../helpers/flightAPI';
import mutationToaster from '../../../helpers/mutationToaster';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import CouponTable from './CouponTable';
import PaymentTable from './PaymentTable';

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState('');

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {}
  } = useQuery(
    [
      `/api/Coupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //.........getting single coupon data.........//
  const { data: { data: couponSingleData = {} } = {} } = useQuery(
    [`/api/Coupon/Get/${couponId}`],
    {
      enabled: !!couponId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      }
    }
  );

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  //.........getting fligh types  data.........//
  const { data: { data: flighTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //discountType
  let paymentMethods = paymentMethodOptions?.map((item = {}) => item?.id);
  let flighTypesId = flighTypes?.map((item = {}) => item?.id);

  //coupon create validation schema
  const couponSchema = yup.object({
    code: yup
      .string()
      .trim()
      .required('Coupon code is required')
      .min(6, 'Coupon code can not be less than 6 characters')
      .max(200, 'Coupon code can not be more than 200 characters')
      .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
    description: yup.string().trim().required('Description is required'),
    defaultPaymentMethodId: yup
      .number()
      .typeError('Must be a number type')
      .required('The field cannot be left blank.')
      .oneOf(paymentMethods ?? [], 'Must choose one option'),
    flightType: yup
      .number()
      .typeError('Must be a number type')
      .required('The field cannot be left blank.')
      .oneOf(flighTypesId ?? [], 'Must choose one option'),
    discountRate: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(1, 'Must be greater than zero.')
      .max(50, 'Must be lower than or equal 50 percent.')
      .test({
        name: 'is-decimal',
        message: 'Should have at most two decimal places',
        test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
      }),
    maximumDiscountAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(1, 'Must be greater than zero.')
      .max(20000, 'Must be lower than or equal 20000')
      .test({
        name: 'is-decimal',
        message: 'Should have at most two decimal places',
        test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
      }),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: yup.number().required(),
          isBank: yup.bool().notRequired(),
          couponBankBinInfos: yup
            .array()
            .when('isBank', ([isBank], schema) => {
              return isBank
                ? schema.min(1, ' Please select at least one bin to proceed')
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: yup.number()
              })
            )
        })
      )
      .test(
        'defaultRequired',
        'At least one method should match the Default Payment Method',
        (value = [], schema) => {
          return value.some(
            (e) => e?.paymentMethodId === schema?.parent?.defaultPaymentMethodId
          );
        }
      )
  });

  const couponSchemaWithDate = validAndActivationValidationSchemaInject(
    couponSchema,
    couponSingleData
  );

  const defaultValues = {
    validFrom: null,
    validTo: null,
    activationStart: null,
    activationEnd: null,
    couponPaymentMethods: [{}],
    maximumDiscountAmount: null,
    discountRate: null,
    flightType: null,
    defaultPaymentMethodId: null,
    description: '',
    code: '',
    isActive: true
  };

  // coupon submit form
  const {
    register,
    handleSubmit,
    watch,
    setFocus,
    control,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(couponSchemaWithDate),
    defaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    if (!couponId) {
      couponCreateMutate(data);
    } else {
      data['id'] = couponId;
      updateCouponMutation(data);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useMutation(
      (payload) => mutationToaster(flightAPI.post('/api/Coupon/Add', payload)),
      {
        onSuccess: () => {
          refetch();
          reset(defaultValues);
        }
      }
    );

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put('/api/Coupon/Update', payload)),
      {
        onSuccess: () => {
          refetch();
          reset(defaultValues);
          setCouponId('');
        }
      }
    );

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

  const setFormValues = (data) => {
    reset(defaultValues);

    const payload = {
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      activationStart: data?.activationStart,
      activationEnd: data?.activationEnd,
      maximumDiscountAmount: data?.maximumDiscountAmount ?? '',
      discountRate: data?.discountRate || '',
      flightType: data?.flightType,
      defaultPaymentMethodId: `${data?.defaultPaymentMethodId || ''}`,
      description: data?.description,
      code: data?.code,
      isActive: data?.isActive,
      couponPaymentMethods: data?.couponPaymentMethods?.map((method) => {
        return {
          paymentMethodId: method?.paymentMethodId || '',
          couponBankBinInfos: method?.couponBankBinInfos?.map((bin) => {
            return paymentMethodBankInfo.find(
              (item) => item.id === bin?.bankBinInfoId
            );
          })
        };
      })
    };

    reset(payload);

    setFocus('code');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Coupon" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {couponId ? 'Update' : 'Create'} Coupon
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* Code input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-code">
                          Code
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="text"
                            className="form-control"
                            id="val-code"
                            name="val-code"
                            placeholder="Enter coupon code"
                            {...register('code')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.code?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Discount type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-discountRate">
                          Discount Rate (%)
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="any"
                            className="form-control"
                            id="val-discountRate"
                            name="discountRate"
                            placeholder="Enter discount rate"
                            {...register('discountRate')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.discountRate?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Discount amount input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-maximumDiscountAmount">
                          Max Discount Amount
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            step="any"
                            className="form-control"
                            id="val-maximumDiscountAmount"
                            name="maximumDiscountAmount"
                            placeholder="Enter maximum discount amount"
                            {...register('maximumDiscountAmount')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.maximumDiscountAmount?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* payment method type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-defaultPaymentMethodId-id">
                          Default Payment Method
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-defaultPaymentMethodId-id"
                            name="defaultPaymentMethodId"
                            {...register('defaultPaymentMethodId')}>
                            <option value={0} hidden>
                              Select one
                            </option>
                            {paymentMethodOptions?.map(
                              ({ name = '', id = 0 }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.discountType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Flight type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-flightType-id">
                          Flight type
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-flightType-id"
                            name="flightType"
                            {...register('flightType')}>
                            <option value={0} hidden>
                              Select one
                            </option>
                            {flighTypes?.map(({ name = '', id = 0 }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.flightType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* isActrive input */}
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
                      {/* valid from input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-validFrom">
                          Valid From
                          <small className="fs-12"> (Flight Date)</small>
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <DatePickerController
                            id="val-validFrom"
                            name={'validFrom'}
                            control={control}
                            readOnly={moment(
                              couponSingleData?.validFrom
                            ).isBefore(moment())}
                            min={getCurrentDateTime()}
                          />
                        </div>
                      </div>
                      {/* Valid to date input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-validTo">
                          Valid To
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <DatePickerController
                            id="val-validTo"
                            name={'validTo'}
                            control={control}
                            readOnly={moment(
                              couponSingleData?.validTo
                            ).isBefore(moment())}
                            min={watch('validFrom') || getCurrentDateTime()}
                          />
                        </div>
                      </div>
                      {/* Activation start date input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-activationStart">
                          Activation Start
                          <small className="fs-12"> (Search Date)</small>
                        </label>
                        <div className="col-lg-6">
                          <DatePickerController
                            id="val-activationStart"
                            name={'activationStart'}
                            control={control}
                            readOnly={moment(
                              couponSingleData?.activationStart ??
                                couponSingleData?.validFrom
                            ).isBefore(moment())}
                            min={getCurrentDateTime()}
                            max={watch('validFrom')}
                          />
                        </div>
                      </div>
                      {/* Activation end date input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-activationEnd">
                          Activation End
                        </label>
                        <div className="col-lg-6">
                          <DatePickerController
                            id="val-activationEnd"
                            name={'activationEnd'}
                            control={control}
                            readOnly={moment(
                              couponSingleData?.activationEnd ??
                                couponSingleData?.validTo
                            ).isBefore(moment())}
                            min={
                              watch('activationStart') || getCurrentDateTime()
                            }
                            max={watch('validTo')}
                          />
                        </div>
                      </div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description">
                          Description
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-control"
                            id="val-description"
                            name="val-description"
                            placeholder="Enter coupon description"
                            {...register('description')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <hr />
                    </div>
                    <div>
                      <PaymentTable
                        paymentMethodTypeData={paymentMethodOptions}
                        control={control}
                      />
                      {!!errors?.couponPaymentMethods?.root && (
                        <p className="text-danger mb-4 mx-2">
                          {errors?.couponPaymentMethods?.root?.message}
                        </p>
                      )}
                    </div>

                    <div className="col-xl-12">
                      <div className="form-group mb-3  gap-2">
                        <div className="ms-auto d-flex gap-1">
                          {!couponId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponCreateLoading}>
                              {couponCreateLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updateCouponLoading}>
                              {updateCouponLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}

                          {couponId && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(couponSingleData);
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset(defaultValues);
                              setCouponId('');
                            }}
                            className="btn btn-danger">
                            {couponId ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Coupons List</h4>
              <TableSearchBar placeholderText="Enter Coupon Code" />
            </div>
            <div className="card-body">
              <CouponTable
                data={allCouponsData}
                dataLoading={allCouponsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                couponId={couponId}
                setCouponId={setCouponId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Coupon;
