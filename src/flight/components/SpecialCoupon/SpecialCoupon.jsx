import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { getCurrentDateTime } from '../../../utilities/dateFormatter';
import { validAndActivationValidationSchemaInject } from '../../helpers/commonValidationSchemas';
import flightAPI from '../../helpers/flightAPI';
import mutationToaster from '../../helpers/mutationToaster';
import TableSearchBar from '../Common/TableComponents/TableSearchBar';
import PageTitle from '../SharedLayouts/PageTitle';
import SpecialCouponTable from './SpecialCouponTable';

const SpecialCoupon = () => {
  const [specialCouponId, setSpecialCouponId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all coupons data
  const {
    data: allCoupons,
    isLoading: allCouponsLoading,
    refetch
  } = useQuery(
    [
      `/api/SpecialCoupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: couponForUpdate } = {} } = useQuery(
    [`/api/SpecialCoupon/Get/${specialCouponId}`],
    {
      enabled: !!specialCouponId,
      onSuccess: ({ data }) => setFormValues(data)
    }
  );

  //coupon create validation schema
  const couponSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required('Coupon code is required')
        .min(6, 'Coupon code can not be less than 6 characters')
        .max(200, 'Coupon code can not be more than 200 characters')
        .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
      discountRate: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .min(1, 'Must be greater than zero.')
        .max(10, 'Must be lower than or equal 10 percent.')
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
        .max(10000, 'Must be lower than or equal 10000')
        .test({
          name: 'is-decimal',
          message: 'Should have at most two decimal places',
          test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
        }),
      maximumUseLimit: yup
        .string()
        .required('Maximum use limit is required')
        .matches(/^(?!0)[1-9][0-9]{0,8}$/, 'Must be min 1 digit, max 9 digits')
    })
    .required();

  // coupon create mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useMutation(
    (payload) =>
      mutationToaster(flightAPI.post('/api/SpecialCoupon/Add', payload)),
    {
      onSuccess: () => {
        reset();
        refetch();
      }
    }
  );

  // coupon update mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useMutation(
      (payload) =>
        mutationToaster(flightAPI.put('/api/SpecialCoupon/Update', payload)),
      {
        onSuccess: () => {
          refetch();
          reset();
          setSpecialCouponId('');
        }
      }
    );

  const couponUpdateSchema = validAndActivationValidationSchemaInject(
    couponSchema,
    couponForUpdate
  );

  // coupon submit form
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(couponUpdateSchema),
    defaultValues: {
      isAllowWithCoupon: true
    }
  });

  const onSubmit = (data) => {
    if (specialCouponId) {
      data['id'] = specialCouponId;
      couponUpdateMutate(data);
    } else {
      couponAddMutate(data);
    }
  };
  // coupon update handler
  const couponUpdateHandler = (id) => {
    setSpecialCouponId(id);
  };

  const setFormValues = (data) => {
    reset();
    setValue('code', data?.code);
    setValue('discountRate', `${data?.discountRate}`);
    setValue('maximumDiscountAmount', parseFloat(data?.maximumDiscountAmount));
    setValue('validFrom', data?.validFrom);
    setValue('validTo', data?.validTo);
    setValue('activationStart', data?.activationStart);
    setValue('activationEnd', data?.activationEnd);
    setValue('maximumUseLimit', data?.maximumUseLimit);
    setValue('isAllowWithCoupon', data?.isAllowWithCoupon);
    setFocus('code');

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Special Coupon" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {couponForUpdate?.id ? 'Update' : 'Create'} Special Coupon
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
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-max-limit">
                          Maximum Use Limit
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            ref={inputFormRef}
                            type="number"
                            className="form-control"
                            id="val-max-limit"
                            name="val-max-limit"
                            placeholder="Enter maximum use limit"
                            {...register('maximumUseLimit')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.maximumUseLimit?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* specialCoupon Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive">
                          Offer Allow
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isAllowWithCoupon"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isAllowWithCoupon')}
                            />
                            <label
                              htmlFor="isAllowWithCoupon"
                              className="form-check-label">
                              Yes
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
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
                              couponForUpdate?.validFrom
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
                            readOnly={moment(couponForUpdate?.validTo).isBefore(
                              moment()
                            )}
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
                              couponForUpdate?.activationStart ??
                                couponForUpdate?.validFrom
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
                              couponForUpdate?.activationEnd ??
                                couponForUpdate?.validTo
                            ).isBefore(moment())}
                            min={
                              watch('activationStart') || getCurrentDateTime()
                            }
                            max={watch('validTo')}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!couponForUpdate?.id ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponLoading}>
                              {couponLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={couponUpdateLoading}>
                              {couponUpdateLoading ? 'Updating...' : 'Update'}
                            </button>
                          )}
                          {!!couponForUpdate?.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setFormValues(couponForUpdate);
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setSpecialCouponId('');
                            }}
                            className="btn btn-danger">
                            {couponForUpdate?.id ? 'Cancel' : 'Reset'}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Special Coupons List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialCouponTable
                allCoupons={allCoupons}
                allCouponsLoading={allCouponsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                couponUpdateHandler={couponUpdateHandler}
                refetch={refetch}
                reset={reset}
                specialCouponId={specialCouponId}
                setSpecialCouponId={setSpecialCouponId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialCoupon;
