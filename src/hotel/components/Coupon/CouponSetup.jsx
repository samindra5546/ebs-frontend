import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import useHookForm from '../../../shared/hooks/useHookForm';

import moment from 'moment';
import { useFieldArray, useWatch } from 'react-hook-form';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomCheck,
  CustomDatePicker,
  CustomInput,
  CustomSelect,
  CustomSubmit
} from '../../../shared/hook-form-components';

const CouponSetup = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [couponId, setCouponId] = useState(state?.id);
  const defaultValue = {
    code: '',
    validFrom: '',
    validTo: '',
    description: '',
    isActive: true,
    discountRate: '',
    maximumDiscountAmount: '',
    defaultPaymentMethod: '',
    paymentOptions: [{}]
  };
  const [currentValue, setCurrentValue] = useState(
    state ? state : defaultValue
  );

  const [paymentMethods, setPaymentMethods] = useState([]);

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
          'maximumDiscountAmount',
          'Total digits must not exceed 6',
          (value) => {
            if (!value) {
              return true;
            }
            const stringValue = value.toString();
            return /^(?:\d{1,6}|\d{1,5}\.\d{1}|\d{1,4}\.\d{1,2}|\d{1,3}\.\d{1,3}|\d{1,2}\.\d{1,4}|\d{1}\.\d{1,5})$/.test(
              stringValue
            );
          }
        ),
      description: yup
        .string()
        .max(200, "Description shouldn't be larger than 200 characters")
        .required('Description is required'),
      defaultPaymentMethod: yup
        .number()
        .required('Default payment method is required')
        .typeError('Default payment method is required'),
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
        ),
      paymentOptions: yup.array().of(
        yup.object().shape({
          paymentMethodId: yup
            .number()
            .transform((value) => (isNaN(value) ? undefined : value))
            .required('Payment method is required'),
          bins: yup
            .array()
            .when('paymentMethodId', ([paymentMethodId], schema) => {
              const debitCreditId = paymentMethods?.find(
                (method) => method.label === 'Debit/Credit'
              )?.value;
              return paymentMethodId === debitCreditId
                ? schema
                    .required('Bank bin is required')
                    .min(1, 'Bank bin is required')
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: yup.number().required()
              })
            )
        })
      )
    })
    .required();

  // hook form
  const { handleSubmit, reset, control, getValues, setValue, trigger } =
    useHookForm({
      schema: couponSchema,
      defaultValues: currentValue
    });

  //payment method data
  const { data: paymentMethodData } = useGetQuery(
    ['payment-methods'],
    '/coupons/paymentMethods',
    {
      select: (res) =>
        Array.isArray(res)
          ? res.map((paymentMethod) => ({
              label: paymentMethod?.name,
              value: paymentMethod?.id,
              inputDisabled: false
            }))
          : []
    }
  );

  //bank bin data
  const { data: bankbinData } = useGetQuery(
    ['bank-bins-list'],
    '/coupons/bankBinDropdown'
  );

  // use field array for payment option
  const {
    fields: paymentOptionFields,
    append: paymentOptionAppend,
    remove: paymentOptionRemove
  } = useFieldArray({
    control,
    name: 'paymentOptions'
  });

  // coupon create mutation
  const { mutate: createMutate, isLoading: couponSaveLoading } =
    usePostMutation(`/coupons`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data?.id);
        setCurrentValue(getValues());
      }
    });

  // coupon update mutation
  const { mutate: updateMutate, isLoading: couponUpdateLoading } =
    usePutMutation(`/coupons`, {
      onSuccess: (response) => {
        setCouponId(response?.data?.data?.id);
        setCurrentValue(getValues());
      }
    });

  const handleFormSubmit = (data) => {
    const { paymentOptions, id, modifiedDate, ...rest } = data;
    const newArray = [];
    paymentOptions?.map((paymentOption) => {
      const binArray = [];
      paymentOption?.bins?.map((bin) => {
        binArray.push(bin?.id);
      });
      const newObject = {
        id: Number.parseInt(paymentOption?.paymentMethodId),
        bins: binArray
      };
      newArray.push(newObject);
    });
    const newData = {
      ...rest,
      activationStart: data?.activationStart ? data?.activationStart : null,
      activationEnd: data?.activationEnd ? data?.activationEnd : null,
      paymentMethodRequests: newArray
    };

    if (couponId) {
      updateMutate({ id: couponId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const [validFromDate, activationStartDate, paymentOptionsValue] = useWatch({
    name: ['validFrom', 'activationStart', 'paymentOptions'],
    control: control
  });

  const previousPaymentOptionsRef = useRef(paymentOptionsValue);

  useEffect(() => {
    if (paymentMethodData) {
      setPaymentMethods(paymentMethodData);
    }
  }, [paymentMethodData]);

  useEffect(() => {
    paymentOptionsValue?.map((item, index) => {
      if (
        item?.paymentMethodId !==
        paymentMethods?.filter(
          (paymentMethod) => paymentMethod.name === 'Debit/Credit'
        )[0]?.id
      ) {
        trigger(`paymentOptions.${index}.bins`);
      }
    });
  }, [paymentOptionsValue]);

  useEffect(() => {
    if (Array.isArray(paymentOptionsValue)) {
      setPaymentMethods((prev) => {
        return prev.map((paymentMethod) => {
          const paymentMethodExistsInTheInput =
            paymentOptionsValue.findIndex(
              (paymentMethodInput) =>
                parseInt(paymentMethodInput.paymentMethodId) ===
                paymentMethod.value
            ) !== -1;
          return paymentMethodExistsInTheInput
            ? { ...paymentMethod, inputDisabled: true }
            : { ...paymentMethod, inputDisabled: false };
        });
      });
    }
  }, [paymentOptionsValue]);

  const debitCreditMethod = paymentMethods.find(
    (paymentMethod) => paymentMethod.label === 'Debit/Credit'
  )?.value;

  const defaultPaymentOptions = useMemo(() => {
    if (!paymentOptionsValue || !paymentMethodData) return null;

    return paymentOptionsValue
      .map((option) => {
        const matchingMethod = paymentMethodData.find(
          (method) => method.value === parseInt(option.paymentMethodId)
        );
        return matchingMethod
          ? { name: matchingMethod.label, value: matchingMethod.value }
          : null;
      })
      .filter(Boolean);
  }, [paymentOptionsValue, paymentMethodData]);

  useEffect(() => {
    const previousPaymentOptions = previousPaymentOptionsRef.current;
    previousPaymentOptionsRef.current = paymentOptionsValue;

    paymentOptionsValue?.forEach((item, index) => {
      const isDebitCredit =
        parseInt(item?.paymentMethodId) === debitCreditMethod;
      const currentBinsValue = item?.bins;

      const previousPaymentMethodId =
        previousPaymentOptions?.[index]?.paymentMethodId;

      if (
        parseInt(previousPaymentMethodId) === debitCreditMethod &&
        !isDebitCredit &&
        currentBinsValue
      ) {
        setValue(`paymentOptions.${index}.bins`, null);
      }
    });
  }, [paymentOptionsValue, debitCreditMethod, setValue]);

  return (
    <Fragment>
      <PageTitle activeMenu={'Coupon Setup'} motherMenu="Coupon" />
      <CreateOrBackToList path="/hotel-coupon" type={'list'} />

      <form className="form-valide" onSubmit={handleSubmit(handleFormSubmit)}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Coupon Setup</h4>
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
                    min={currentValue?.activationStart || new Date()}
                    format="dd-MMM-yyyy - HH:mm"
                    isOKEnabled
                    isClearable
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
                    min={currentValue?.validFrom || new Date()}
                    format="dd-MMM-yyyy - HH:mm"
                    isOKEnabled
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-lg-6 mb-3">
                  <CustomSelect
                    name="defaultPaymentMethod"
                    control={control}
                    options={defaultPaymentOptions}
                    label="Default Payment Method"
                    isRequired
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

              <div className="row mt-3">
                <div className="col-lg-6 mb-3">
                  <CustomInput
                    name="description"
                    label="Description"
                    placeholder="Enter coupon description"
                    control={control}
                    isRequired
                    isMultiline
                  />
                </div>
                <div className="col-lg-5 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Status"
                    name="isActive"
                    control={control}
                    options={[
                      { label: 'Active', value: true },
                      { label: 'Inactive', value: false }
                    ]}
                    isSwitchSingleItem
                    // inlineLabel
                    isRequired
                  />
                </div>
              </div>

              {/* dynamic payment option */}
              <section className="mb-5">
                <hr />
                {paymentOptionFields?.map((item, index) => {
                  const paymentMethodId = parseInt(
                    paymentOptionsValue[index]?.paymentMethodId
                  );
                  const isDebitCredit = paymentMethodId === debitCreditMethod;

                  return (
                    <div key={item?.id}>
                      <div className="row mb-3">
                        <div className="col-lg-6">
                          <CustomSelect
                            name={`paymentOptions.${index}.paymentMethodId`}
                            control={control}
                            options={paymentMethods}
                            label="Payment Method"
                            isRequired
                            isOptionDisabled={(item) => item?.inputDisabled}
                          />
                        </div>

                        <div className="col-lg-6 d-flex justify-content-between align-items-end gap-3">
                          <div className="flex-grow-1">
                            <CustomAdvanceSelect
                              name={`paymentOptions.${index}.bins`}
                              control={control}
                              label="Bank Bin's"
                              options={bankbinData}
                              isMultiSelect
                              isRequired={isDebitCredit}
                              isDisabled={!isDebitCredit}
                            />
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => paymentOptionRemove(index)}
                              disabled={paymentOptionFields.length === 1}
                              className="btn btn-danger px-3">
                              <i className="fa-solid fa-trash-can"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="d-flex justify-content-end my-2">
                  <button
                    className="btn btn-primary"
                    type="button"
                    onClick={() => paymentOptionAppend({})}>
                    Add New
                  </button>
                </div>
              </section>

              <div className="">
                <CustomSubmit
                  isUpdateMood={!!couponId}
                  isLoading={couponUpdateLoading || couponSaveLoading}
                  onReset={() => {
                    reset(currentValue);
                  }}
                  onUpdate={() => {
                    navigate('/hotel-coupon');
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

export default CouponSetup;
