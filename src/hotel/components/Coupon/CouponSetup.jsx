import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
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
    minimumBasePrice: null,
    defaultPaymentMethod: '',
    paymentOptions: [{}]
  };
  const [currentValue, setCurrentValue] = useState(
    state ? state : defaultValue
  );

  // const [paymentMethods, setPaymentMethods] = useState([]);

  const couponSchema = yup.object({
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
    minimumBasePrice: yup
      .number()
      .required('Minimum Base Price is required')
      .typeError('Minimum Base Price is required')
      .min(1, 'Minimum Base Price must be at least 1')
      .max(999999.99, 'Minimum Base Price must not exceed 999,999.99') // Limits large values
      .test(
        'max-decimals',
        'Minimum Base Price can have at most 2 decimal places',
        (value) => value === undefined || Number.isInteger(value * 100)
      )
      .transform((val, orig) =>
        orig === '' || orig === null ? undefined : val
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
      ),
    paymentOptions: yup.array().of(
      yup.object().shape({
        paymentMethodId: yup
          .number()
          .transform((value) => (isNaN(value) ? undefined : value)),
        bins: yup
          .array()
          .of(
            yup.object().shape({
              id: yup.number().required()
            })
          )
          .when('paymentMethodId', ([paymentMethodId], schema) => {
            const selectedMethod = paymentMethodData.find(
              (method) => method.value === paymentMethodId
            );
            return selectedMethod?.isBank
              ? schema
                  .required('Bank bin is required')
                  .min(1, 'Bank bin is required')
              : schema.notRequired();
          })
      })
    )
  });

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
              inputDisabled: false,
              isBank: paymentMethod?.isBank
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
      if (paymentOption?.paymentMethodId) {
        const binArray = [];
        paymentOption?.bins?.map((bin) => {
          binArray.push(bin?.id);
        });
        const newObject = {
          id: Number.parseInt(paymentOption?.paymentMethodId),
          bins: binArray
        };
        newArray.push(newObject);
      }
    });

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
        : null,
      paymentMethodRequests: newArray
    };

    if (couponId) {
      updateMutate({ id: couponId, ...newData });
    } else {
      createMutate(newData);
    }
  };

  const [
    validFromDate,
    validToDate,
    activationStartDate,
    activationEndDate,
    paymentOptionsValue
  ] = useWatch({
    name: [
      'validFrom',
      'validTo',
      'activationStart',
      'activationEnd',
      'paymentOptions'
    ],
    control: control
  });

  // const previousPaymentOptionsRef = useRef(paymentOptionsValue);

  const handleCheckOptionDisable = (option) => {
    return (
      paymentOptionsValue.findIndex(
        (method) => parseInt(method.paymentMethodId) === option.value
      ) !== -1
    );
  };

  // useEffect(() => {
  //   if (paymentMethodData) {
  //     setPaymentMethods(paymentMethodData);
  //   }
  // }, [paymentMethodData]);

  // useEffect(() => {
  //   if (!paymentOptionsValue || !paymentMethodData)
  //     paymentOptionsValue?.map((item, index) => {
  //       if (
  //         item?.paymentMethodId !==
  //         paymentMethodData?.filter(
  //           (paymentMethod) => paymentMethod.name === 'Debit/Credit'
  //         )[0]?.id
  //       ) {
  //         trigger(`paymentOptions.${index}.bins`);
  //       }
  //     });
  // }, [paymentOptionsValue, paymentMethodData]);

  // TODO: check if need
  // useEffect(() => {
  //   if (Array.isArray(paymentOptionsValue)) {
  //     setPaymentMethods((prev) => {
  //       return prev.map((paymentMethod) => {
  //         const paymentMethodExistsInTheInput =
  //           paymentOptionsValue.findIndex(
  //             (paymentMethodInput) =>
  //               parseInt(paymentMethodInput.paymentMethodId) ===
  //               paymentMethod.value
  //           ) !== -1;
  //         return paymentMethodExistsInTheInput
  //           ? { ...paymentMethod, inputDisabled: true }
  //           : { ...paymentMethod, inputDisabled: false };
  //       });
  //     });
  //   }
  // }, [paymentOptionsValue]);

  const checkIsBank = useCallback(
    (value) => {
      return paymentMethodData?.find((method) => method.value === value)
        ?.isBank;
    },
    [paymentMethodData]
  );

  // const debitCreditMethod = paymentMethodData?.find(
  //   (paymentMethod) => paymentMethod?.isBank
  // )?.value;

  const defaultPaymentOptions = useMemo(() => {
    if (!paymentOptionsValue || !paymentMethodData) return [];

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

  // useEffect(() => {
  //   const previousPaymentOptions = previousPaymentOptionsRef.current;
  //   previousPaymentOptionsRef.current = paymentOptionsValue;
  //
  //   paymentOptionsValue?.forEach((item, index) => {
  //     const isDebitCredit =
  //       parseInt(item?.paymentMethodId) === debitCreditMethod;
  //     const currentBinsValue = item?.bins;
  //
  //     const previousPaymentMethodId =
  //       previousPaymentOptions?.[index]?.paymentMethodId;
  //
  //     if (
  //       parseInt(previousPaymentMethodId) === debitCreditMethod &&
  //       !isDebitCredit &&
  //       currentBinsValue
  //     ) {
  //       setValue(`paymentOptions.${index}.bins`, null);
  //     }
  //   });
  // }, [paymentOptionsValue, debitCreditMethod, setValue]);

  // useEffect(() => {
  //   if (validFromDate && validToDate) {
  //     trigger(['validFrom', 'validTo']);
  //   }
  //   if (activationStartDate && activationEndDate) {
  //     trigger(['activationStart', 'activationEnd']);
  //   }
  // }, [
  //   activationStartDate,
  //   activationEndDate,
  //   validFromDate,
  //   validToDate,
  //   trigger
  // ]);

  // useEffect(() => {
  //   paymentOptionsValue?.forEach((item, index) => {
  //     const selectedMethod = paymentMethods.find(
  //       (method) => method.value === parseInt(item?.paymentMethodId)
  //     );
  //
  //     // clear bins if payment method is not a bank
  //     if (!selectedMethod?.isBank && item?.bins?.length > 0) {
  //       setValue(`paymentOptions.${index}.bins`, null);
  //     }
  //   });
  // }, [paymentOptionsValue, paymentMethods, setValue]);

  useEffect(() => {
    if (!state) return;

    const paymentOptionsWithBins = state.paymentOptions.map((option) => ({
      paymentMethodId: option.paymentMethodId,
      bins: option.bins.map((bin) => ({
        id: bin.id,
        name: bin.name
      }))
    }));

    setValue('paymentOptions', paymentOptionsWithBins);
  }, [state]);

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
                    min={currentValue?.activationStart ? null : new Date()}
                    format="yyyy-MM-dd HH:mm"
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
                    min={currentValue?.validFrom ? null : new Date()}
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
                    min={
                      validFromDate
                        ? moment(validFromDate).toDate()
                        : new Date()
                    }
                  />
                </div>
              </div>

              <div className="row mt-3">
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
                  <div className="row mt-3">
                    <div className="col-lg-12 mt-3">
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
                        inlineLabel
                        isRequired
                      />
                    </div>
                  </div>
                </div>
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
              </div>

              {/* dynamic payment option */}
              <section className="mb-5">
                <hr />
                {paymentOptionFields?.map((item, index) => {
                  const paymentMethodId = parseInt(
                    paymentOptionsValue[index]?.paymentMethodId
                  );

                  const selectedMethod = paymentMethodData?.find(
                    (method) => method?.value === paymentMethodId
                  );
                  const isBank = selectedMethod?.isBank;

                  return (
                    <div key={item?.id}>
                      <div className="row mb-3">
                        <div className="col-lg-6">
                          <CustomSelect
                            name={`paymentOptions.${index}.paymentMethodId`}
                            control={control}
                            options={paymentMethodData}
                            label="Payment Method"
                            isRequired={
                              paymentOptionFields.length === 1 ? true : false
                            }
                            isOptionDisabled={handleCheckOptionDisable}
                            handleChange={(value, handler) => {
                              !checkIsBank(value) &&
                                setValue(`paymentOptions.${index}.bins`, null);
                              handler(value);
                            }}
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
                              isRequired={isBank}
                              isDisabled={!isBank}
                              errorMessage={
                                isBank &&
                                !paymentOptionsValue[index]?.bins?.length
                                  ? 'Bank bin is required'
                                  : undefined
                              }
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
