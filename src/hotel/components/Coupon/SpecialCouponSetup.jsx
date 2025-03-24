import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { usePostMutation, usePutMutation } from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomCheck,
  CustomDatePicker,
  CustomInput,
  CustomSubmit
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import { configs } from '../../configs/config';

const SpecialCouponSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [couponId, setCouponId] = useState(state?.id);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const defaultValue = {
    code: '',
    validFrom: '',
    validTo: '',
    maximumUseLimit: '',
    minimumBasePrice: null,
    isAllowWithCoupon: true,
    discountRate: '',
    maximumDiscountAmount: ''
  };
  const [currentValue, setCurrentValue] = useState(
    state ? state : defaultValue
  );

  const couponSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required('Coupon code is required')
        .min(6, 'Coupon code can not be less than 6 characters')
        .max(10, 'Coupon code can not be more than 10 characters')
        .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
      discountRate: yup
        .number()
        .required('Discount rate is required')
        .typeError('Discount rate is required')
        .max(100, 'Discount rate should be max 100')
        .min(0, 'Discount rate must be positive'),
      maximumDiscountAmount: yup
        .number()
        .required('Maximum discount amount is required')
        .typeError('Maximum discount amount is required')
        .min(0, 'Maximum discount amount must be positive')
        .transform((val, orig) => (orig === '' ? undefined : val))
        .test(
          'maxDigits',
          'Total digits must not exceed 6',
          (value) =>
            value !== undefined && value.toString().replace('.', '').length <= 6
        ),
      maximumUseLimit: yup
        .number()
        .required('Maximum use limit is required')
        .typeError('Maximum use limit is required')
        .min(0, 'Maximum use limit must be positive')
        .transform((val, orig) => (orig === '' ? undefined : val))
        .test(
          'maxDigits',
          'Total digits must not exceed 6',
          (value) =>
            value !== undefined && value.toString().replace('.', '').length <= 6
        ),
      minimumBasePrice: yup
        .number()
        .required('Minimum Base Price is required')
        .typeError('Minimum Base Price is required')
        .min(1, 'Minimum Base Price must be at least 1')
        .max(
          configs.MAX_INPUT_DIGIT,
          `Minimum Base Price must not exceed ${configs.MAX_INPUT_DIGIT}`
        )
        .test(
          'max-decimals',
          'Minimum Base Price can have at most 2 decimal places',
          (value) => value === undefined || Number.isInteger(value * 100)
        )
        .transform((val, orig) =>
          orig === '' || orig === null ? undefined : val
        ),
      validFrom: yup
        .date()
        .required('Please select check in from date')
        .typeError('Please select check in from date'),
      validTo: yup
        .date()
        .required('Please select check in to date')
        .typeError('Please select check in to date')
        .test(
          'is-after-validFrom',
          'Check in to date should be at least one day after check in from date',
          function (validTo) {
            const { validFrom } = this.parent;
            if (!validFrom || !validTo || !moment(validFrom).isValid())
              return true;
            return moment(validTo)
              .startOf('day')
              .isAfter(moment(validFrom).startOf('day'));
          }
        ),
      activationStart: yup
        .date()
        .nullable()
        .test(
          'is-before-or-equal-activationStart',
          'Reservation to date should be after reservation from date',
          function (activationStart) {
            const { activationEnd } = this.parent;

            if (!activationStart || !activationEnd) return true;
            return moment(activationEnd).isAfter(activationStart, 'minute');
          }
        ),
      activationEnd: yup
        .date()
        .nullable()
        .test(
          'is-after-or-equal-activationEnd',
          'Reservation from date should be before reservation to date',
          function (activationEnd) {
            const { activationStart } = this.parent;
            if (!activationStart || !activationEnd) return true;
            return moment(activationEnd).isAfter(activationStart, 'minute');
          }
        )
    })
    .required();

  // hook form
  const { handleSubmit, reset, control, getValues, trigger } = useHookForm({
    schema: couponSchema,
    defaultValues: currentValue
  });

  // coupon create mutation
  const { mutate: createMutate, isLoading: couponSaveLoading } =
    usePostMutation(`/specialCoupon`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data);
        setCurrentValue(getValues());
      }
    });

  // coupon update mutation
  const { mutate: updateMutate, isLoading: couponUpdateLoading } =
    usePutMutation(`/specialCoupon`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data);
        setCurrentValue(getValues());
      }
    });

  const handleFormSubmit = (data) => {
    setIsSubmitted(true);
    const { ...rest } = data;
    const newData = {
      ...rest,
      minimumBasePrice: data?.minimumBasePrice
        ? Number(data.minimumBasePrice)
        : null,
      validTo: data?.validTo
        ? moment(data?.validTo).format('YYYY-MM-DD')
        : null,
      validFrom: data?.validFrom
        ? moment(data?.validFrom).format('YYYY-MM-DD')
        : null,
      activationStart: data?.activationStart
        ? moment(data.activationStart).format('YYYY-MM-DDTHH:mm')
        : null,
      activationEnd: data?.activationEnd
        ? moment(data.activationEnd).format('YYYY-MM-DDTHH:mm')
        : null
    };

    if (couponId) {
      updateMutate({ id: couponId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const [validFromDate, validToDate, activationStartDate, activationEndDate] =
    useWatch({
      name: ['validFrom', 'validTo', 'activationStart', 'activationEnd'],
      control: control
    });

  useEffect(() => {
    if (validFromDate && validToDate) {
      trigger(['validFrom', 'validTo']);
    }
    if (activationStartDate && activationEndDate) {
      trigger(['activationStart', 'activationEnd']);
    }
  }, [
    activationStartDate,
    activationEndDate,
    validFromDate,
    validToDate,
    trigger
  ]);

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Special Coupon Setup'}
        motherMenu="Special Coupon"
      />
      <CreateOrBackToList path="/hotel-special-coupon" type={'list'} />

      <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Special Coupon Setup</h4>
          </div>

          <div className="card-body">
            <div className="form-validation">
              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    isRequired
                    name="code"
                    label="Code"
                    placeholder="Enter coupon code"
                    control={control}
                  />
                </div>
                <div className="col-lg-6 mb-3">
                  <CustomDatePicker
                    name="activationStart"
                    label="Reservation From"
                    control={control}
                    showTimeInput
                    min={couponId || isSubmitted ? null : new Date()}
                    format="yyyy-MM-dd HH:mm"
                    isClearable
                    isOKEnabled
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    name="discountRate"
                    label="Discount Rate (%)"
                    placeholder="Enter discount rate"
                    isRequired
                    control={control}
                    type="number"
                    isNumberLeftAlign
                  />
                </div>
                <div className="col-lg-6 mb-3">
                  <CustomDatePicker
                    name="activationEnd"
                    label="Reservation To"
                    control={control}
                    showTimeInput
                    min={
                      activationStartDate
                        ? moment(activationStartDate).toDate()
                        : new Date()
                    }
                    format="yyyy-MM-dd HH:mm"
                    isClearable
                    isOKEnabled
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    name="maximumDiscountAmount"
                    label="Max Discount Amount"
                    placeholder="Enter maximum discount amount"
                    isRequired
                    control={control}
                    type="number"
                    isNumberLeftAlign
                  />
                </div>
                <div className="col-lg-6 mb-3">
                  <CustomDatePicker
                    name="validFrom"
                    label="Check In From"
                    isRequired
                    control={control}
                    min={couponId || isSubmitted ? null : new Date()}
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    name="maximumUseLimit"
                    label="Max Use Limit"
                    placeholder="Enter maximum use limit"
                    isRequired
                    control={control}
                    type="number"
                    isNumberLeftAlign
                  />
                </div>
                <div className="col-lg-6 mb-3">
                  <CustomDatePicker
                    name="validTo"
                    label="Check In To"
                    isRequired
                    control={control}
                    min={
                      validFromDate
                        ? moment(validFromDate).toDate()
                        : new Date()
                    }
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Coupon Allowed"
                    name="isAllowWithCoupon"
                    control={control}
                    options={[
                      { label: 'True', value: true },
                      { label: 'False', value: false }
                    ]}
                    isSwitchSingleItem
                    inlineLabel
                    isRequired
                  />
                </div>
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    name="minimumBasePrice"
                    label="Minimum Base Price"
                    placeholder="Enter minimum base price"
                    isRequired
                    control={control}
                    type="number"
                    isNumberLeftAlign
                  />
                </div>
              </div>

              <div className="">
                <CustomSubmit
                  onUpdate={() => navigate(`/hotel-special-coupon`)}
                  path="/hotel-special-coupon"
                  isUpdateMood={!!couponId}
                  isLoading={couponUpdateLoading || couponSaveLoading}
                  onReset={() => {
                    reset(currentValue);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </Fragment>
  );
};

export default SpecialCouponSetup;
