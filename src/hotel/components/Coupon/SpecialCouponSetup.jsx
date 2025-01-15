import moment from 'moment';
import { Fragment, useState } from 'react';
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
      validFrom: yup
        .date()
        .required('Check In from date is required')
        .typeError('Check In from date is required')
        .test(
          'is-before-or-equal',
          'Check in From date can not be greater than check in to date',
          function (validFrom) {
            const { validTo } = this.parent;

            // Ensure both validFrom and validTo are valid dates
            const validFromDate = new Date(validFrom);
            const validToDate = new Date(validTo);

            // Check if validTo is defined and is a valid date
            if (validTo && !isNaN(validToDate.getTime())) {
              return validFromDate <= validToDate;
            }

            // If validTo is not provided or is an invalid date, pass the validation
            return true;
          }
        )
        .test(
          'is-24-hours-before',
          'Check In From date must be at least 24 hours before Check In To date',
          function (validFrom) {
            const { validTo } = this.parent;

            // Ensure both validFrom and validTo are valid dates
            const validFromDate = new Date(validFrom);
            const validToDate = new Date(validTo);

            // Check if validTo is defined and is a valid date
            if (
              validTo &&
              !isNaN(validToDate.getTime()) &&
              !isNaN(validFromDate.getTime())
            ) {
              // Calculate the time difference in hours
              const timeDifferenceInHours =
                (validToDate - validFromDate) / (1000 * 60 * 60);
              return timeDifferenceInHours >= 24;
            }

            // If validTo is not provided or is an invalid date, pass the validation
            return true;
          }
        ),
      validTo: yup
        .date()
        .required('Check In to date is required')
        .typeError('Check In to date is required')
        .test(
          'is-24-hours-difference',
          'Check In To date must be at least 24 hours after Check In From date',
          function (validTo) {
            const { validFrom } = this.parent;

            // Ensure both validFrom and validTo are valid dates
            const validFromDate = new Date(validFrom);
            const validToDate = new Date(validTo);

            // Check if validFrom and validTo are defined and valid dates
            if (
              validFrom &&
              !isNaN(validFromDate.getTime()) &&
              validTo &&
              !isNaN(validToDate.getTime())
            ) {
              // Calculate the time difference in hours
              const timeDifferenceInHours =
                (validToDate - validFromDate) / (1000 * 60 * 60);
              return timeDifferenceInHours >= 24;
            }

            // If one of the dates is invalid, pass the validation
            return true;
          }
        ),
      activationStart: yup
        .date()
        .nullable()
        .test(
          'activationStart-required',
          'Reservation from is required if reservation in to is provided',
          function (activationStart) {
            const { activationEnd } = this.parent;
            if (activationEnd && !activationStart) {
              return false;
            }
            return true;
          }
        )
        .test(
          'activationStart',
          'Reservation from can not be greater than reservation to',
          function (value) {
            const activationEnd = this.resolve(yup.ref('activationEnd'));
            return (
              !activationEnd ||
              !value ||
              moment(value).isSameOrBefore(activationEnd)
            );
          }
        )
        .test(
          'is-24-hours-before',
          'Reservation From must be at least 24 hours before Reservation To',
          function (activationStart) {
            const { activationEnd } = this.parent;

            // Ensure both activationStart and activationEnd are valid dates
            const activationStartDate = new Date(activationStart);
            const activationEndDate = new Date(activationEnd);

            // Check if activationEnd is defined and is a valid date
            if (
              activationEnd &&
              !isNaN(activationEndDate.getTime()) &&
              !isNaN(activationStartDate.getTime())
            ) {
              // Calculate the time difference in hours
              const timeDifferenceInHours =
                (activationEndDate - activationStartDate) / (1000 * 60 * 60);
              return timeDifferenceInHours >= 24;
            }

            // If validTo is not provided or is an invalid date, pass the validation
            return true;
          }
        ),
      activationEnd: yup
        .date()
        .nullable()
        .test(
          'activationEnd-required',
          'Reservation in to is required if reservation from is provided',
          function (activationEnd) {
            const { activationStart } = this.parent;
            if (activationStart && !activationEnd) {
              return false;
            }
            return true;
          }
        )
        .test(
          'is-24-hours-difference',
          'Reservation To must be at least 24 hours after Reservation From',
          function (activationEnd) {
            const { activationStart } = this.parent;

            // Ensure both validFrom and validTo are valid dates
            const activationStartDate = new Date(activationStart);
            const activationEndDate = new Date(activationEnd);

            // Check if validFrom and validTo are defined and valid dates
            if (
              activationStart &&
              !isNaN(activationStartDate.getTime()) &&
              activationEnd &&
              !isNaN(activationEndDate.getTime())
            ) {
              // Calculate the time difference in hours
              const timeDifferenceInHours =
                (activationEndDate - activationStartDate) / (1000 * 60 * 60);
              return timeDifferenceInHours >= 24;
            }

            // If one of the dates is invalid, pass the validation
            return true;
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
      activationStart: data?.activationStart ? data?.activationStart : null,
      activationEnd: data?.activationEnd ? data?.activationEnd : null
    };

    if (couponId) {
      updateMutate({ id: couponId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const [validFromDate, activationStartDate] = useWatch({
    name: ['validFrom', 'activationStart'],
    control: control
  });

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
                    format="dd-MMM-yyyy - HH:mm"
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
                    format="dd-MMM-yyyy - HH:mm"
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
                    showTimeInput
                    min={couponId || isSubmitted ? null : new Date()}
                    format="dd-MMM-yyyy - HH:mm"
                    isOKEnabled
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
                    showTimeInput
                    min={
                      validFromDate
                        ? moment(validFromDate).toDate()
                        : new Date()
                    }
                    format="dd-MMM-yyyy - HH:mm"
                    isOKEnabled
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
                    // inlineLabel
                    isRequired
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
