import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { isBeforeCurrentDateTime } from '../../utilities/dateFormatter';
import {
  greaterThanZeroRegExp,
  validateNumber
} from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponTable from '../components/Flight/Coupon/CouponTable';
import PaymentFormTable from '../components/Flight/Coupon/PaymentFormTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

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
  const { data: { data: couponForUpdate = {} } = {} } = useQuery(
    [`/api/Coupon/Get/${couponId}`],
    {
      enabled: !!couponId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCouponId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentMethods'
  ]);

  //.........getting fligh types  data.........//
  const { data: { data: flighTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  const { data: { data: couponTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCouponTypes'
  ]);

  const { data: { data: targetedUsers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTargetedUserTypes'
  ]);

  const { data: { data: mobileOperators = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForMobileOperatorTypes'
  ]);

  const { data: { data: platformTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
  ]);

  const { data: { data: otherPlatformTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForOtherPlatformTypes'
  ]);

  const { data: { data: discountTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForDiscountTypes'
  ]);

  const { data: { data: spenderCategories = [] } = {} } = useQuery([
    '/api/SpenderCategory/DropdownForSpenderCategory'
  ]);

  const { data: { data: loyaltyCategories = [] } = {} } = useQuery([
    '/api/LoyaltyCategory/DropdownForLoyaltyCategory'
  ]);

  let flighTypesId = flighTypes?.map((item = {}) => item?.id);

  //coupon create validation schema
  const couponSchema = yup.object().shape({
    code: yup
      .string()
      .trim()
      .required('Coupon code is required')
      .min(6, 'Coupon code can not be less than 6 characters')
      .max(10, 'Coupon code can not be more than 10 characters')
      .matches(/^[a-zA-Z0-9-]*$/, 'Coupon code must be alphanumeric'),
    promotionTitle: yup
      .string()
      .trim()
      .required('Promotional Title is required')
      .max(100, 'Promotional Title should be less than 100 characters'),
    couponType: validateNumber().required('Coupon Type is required'),
    targetedUser: validateNumber().required('Targeted User is required'),
    displaySequencePriority: validateNumber()
      .required('Sequence Priority is required')
      .min(1, 'Sequence Priority must be greater than or equal to 1')
      .max(100000, 'Max sequence should be less than 100000'),
    discountType: yup
      .string()
      .trim()
      .when('isDynamicConfigurationEnabled', (value, schema) =>
        !value[0]
          ? schema.required('Discount Type is required')
          : schema.notRequired()
      ),
    discountValue: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .test('isValue', 'Please type discount type', (_, context) => {
        return !!context.parent.discountType;
      })
      .when('isDynamicConfigurationEnabled', (_, schema, context) => {
        if (context.parent.discountType === 'P') {
          return schema
            .required('The field cannot be left blank.')
            .test(
              'greaterThanZero',
              'Discount Rate must be greater than 0 and less than or equal to 50',
              (value) => {
                return !!(parseFloat(value) > 0 && parseFloat(value) <= 50);
              }
            );
        } else if (context.parent.discountType === 'F') {
          return schema
            .required('The field cannot be left blank.')
            .test(
              'greaterThanZeroLessThan100000',
              'Dicount Value must be greater than 0 and less than or equal to 100000, with up to 2 decimal places',
              (value) => {
                return !!(
                  parseFloat(value) > 0 &&
                  parseFloat(value) <= 100000 &&
                  greaterThanZeroRegExp?.exec(value)
                );
              }
            );
        } else {
          return schema.notRequired();
        }
      }),
    description: yup
      .string()
      .trim()
      .required('Description is required')
      .max(500, 'Description should be less than 500 characters'),
    flightType: yup
      .number()
      .typeError('Must be a number type')
      .required('The field cannot be left blank.')
      .oneOf(flighTypesId ?? [], 'Must choose one option'),

    maximumDiscountAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .test(
        'greaterThanZero',
        'Value must be greater than 0 and less than or equal to 20000, with up to 2 decimal places',
        (value) => {
          return !!(
            parseFloat(value) > 0 &&
            parseFloat(value) <= 20000 &&
            greaterThanZeroRegExp?.exec(value)
          );
        }
      ),
    minimumSalesAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(0, 'Minimum Base Price must be greater than or equal to Zero(0).'),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: validateNumber().required(
            'Must select a payment method'
          ),
          isBank: yup
            .bool()
            .transform((_, o) => Boolean(o))
            .notRequired(),
          couponBankBinInfos: yup
            .array()
            .when('isBank', ([isBank], schema) => {
              return isBank
                ? schema.min(1, ' Please select at least one bin to proceed')
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: validateNumber()
              })
            )
        })
      )
      .test(
        'noDuplicatePaymentMethods',
        'Cannot add duplicate payment methods',
        (value = []) => {
          const paymentMethodIds = value.map((e) => e?.paymentMethodId);
          return paymentMethodIds.length === new Set(paymentMethodIds).size;
        }
      ),
    // .test(
    //   'defaultRequired',
    //   'At least one method should match the Default Payment Method',
    //   (value, schema) => {
    //     return value?.some(
    //       (e) => e?.paymentMethodId === schema?.parent?.defaultPaymentMethodId
    //     );
    //   }
    // ),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired(),
    perUserUsageLimit: validateNumber()
      .notRequired()
      .max(99, 'Maximum length not more than 99'),
    totalUsageLimit: validateNumber()
      .notRequired()
      .max(1000000, 'Maximum length not more than 1000000')
  });

  const couponSchemaWithDate = validAndActivationValidationSchemaInject(
    couponSchema,
    couponForUpdate
  );

  const defaultValues = {
    code: 'FT-',
    promotionTitle: '',
    couponType: null,
    targetedUser: null,
    couponSpenderCategories: [],
    couponLoyaltyCategories: [],
    flightType: null,
    displaySequencePriority: null,
    discountType: null,
    discountValue: '',
    maximumDiscountAmount: '',
    minimumSalesAmount: '',
    activationStart: null,
    activationEnd: null,
    validFrom: null,
    validTo: null,
    perUserUsageLimit: null,
    totalUsageLimit: null,
    resourcePath: '',
    externalLink: '',
    isDynamicConfigurationEnabled: false,
    isPushNotificationSent: false,
    isActive: true,
    description: '',
    couponPlatforms: [],
    couponOtherPlatforms: [],
    couponMobileOperators: [],
    couponPaymentMethods: [{}] // Assuming at least one default empty object
  };

  // coupon submit form
  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(couponSchemaWithDate),
    defaultValues
  });

  useEffect(() => {
    if (watch('isDynamicConfigurationEnabled')) {
      clearErrors('discountValue');
      clearErrors('discountType');
      setValue('discountType', null);
      setValue('discountValue', '');
    }
  }, [watch('isDynamicConfigurationEnabled')]);

  // form submit handler
  const onSubmit = (data) => {
    const payload = {
      ...data,
      discountRate: watch('isDynamicConfigurationEnabled')
        ? 0
        : data?.discountRate
    };

    if (!couponId) {
      couponCreateMutate(payload);
    } else {
      payload['id'] = couponId;
      updateCouponMutation(payload);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Coupon/Add',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
      }
    });

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useFlightUpdate({
      endpoint: '/api/Coupon/Update',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
        setCouponId(null);
      }
    });

  useEffect(() => {
    watch('couponType') === 1 && setValue('targetedUser', 1);
  }, [watch('couponType')]);

  const formInputs = [
    {
      name: 'code',
      required: true
    },
    {
      name: 'promotionTitle',
      required: true
    },
    {
      name: 'couponType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: couponTypes
      }
    },
    {
      name: 'targetedUser',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: targetedUsers,
        readOnly: watch('couponType') === 1
      }
    },
    {
      name: 'couponSpenderCategories',
      label: 'Spender Categories',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: spenderCategories
      }
    },
    {
      name: 'couponLoyaltyCategories',
      label: 'Loyalty Categories',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: loyaltyCategories
      }
    },
    {
      name: 'flightType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: flighTypes,
        readOnly: !!couponId
      }
    },
    {
      name: 'displaySequencePriority',
      required: true
    },
    {
      name: 'discountType',
      label: 'Discount Type',
      controller: ReactSelectInputController,
      required: !watch('isDynamicConfigurationEnabled'),
      inputProps: {
        options: discountTypes,
        readOnly: !!watch('isDynamicConfigurationEnabled')
      }
    },
    {
      name: 'discountValue',
      label: `Discount ${watch('discountType') === 'P' ? 'Rate' : 'Value'}`,
      required: !watch('isDynamicConfigurationEnabled'),
      inputProps: {
        type: 'number',
        placeholder: `Enter discount ${watch('discountType') === 'P' ? 'rate' : 'value'}`,
        readOnly: !!watch('isDynamicConfigurationEnabled')
      }
    },
    {
      name: 'maximumDiscountAmount',
      label: 'Max Discount Amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'minimumSalesAmount',
      label: 'Min Base Price',
      required: true,
      inputProps: {
        type: 'number',
        placeholder: 'Enter Minimum Base Price'
      }
    },
    {
      name: 'activationStart',
      label: (
        <>
          Activation Start <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationStart ?? couponForUpdate?.validFrom
        ),
        min: new Date(),
        max: watch('validFrom')
      }
    },
    {
      name: 'activationEnd',
      label: (
        <>
          Activation End <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationEnd ?? couponForUpdate?.validTo
        ),
        min: watch('activationStart') || new Date(),
        max: watch('validTo')
      }
    },
    {
      name: 'validFrom',
      label: (
        <>
          Valid From <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validFrom),
        min: new Date()
      }
    },
    {
      name: 'validTo',
      label: (
        <>
          Valid To <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validTo),
        min: watch('validFrom') || new Date()
      }
    },
    {
      name: 'perUserUsageLimit'
    },
    {
      name: 'totalUsageLimit'
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path'
    },
    {
      name: 'externalLink'
    },
    {
      name: 'isDynamicConfigurationEnabled',
      label: 'Dynamic Configuration',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enable',
        inactiveText: 'Disable'
      }
    },
    {
      name: 'isPushNotificationSent',
      label: 'Push Notification',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'couponPlatforms',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: platformTypes
      }
    },
    {
      name: 'couponOtherPlatforms',
      label: 'Other Platforms',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: otherPlatformTypes
      }
    },
    {
      name: 'couponMobileOperators',
      label: 'Mobile Operators',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: mobileOperators
      }
    },
    {
      name: 'description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

  const setFormValues = (data) => {
    reset(defaultValues);

    const mapCouponBankBinInfos = (bin, paymentMethodBankInfo) => {
      return paymentMethodBankInfo.find(
        (item) => item.id === bin?.bankBinInfoId
      );
    };

    const mapCouponPaymentMethods = (method, paymentMethodBankInfo) => {
      return {
        paymentMethodId: method?.paymentMethodId || '',
        couponBankBinInfos: method?.couponBankBinInfos?.map((bin) =>
          mapCouponBankBinInfos(bin, paymentMethodBankInfo)
        )
      };
    };

    const payload = {
      code: data?.code,
      promotionTitle: data?.promotionTitle,
      couponType: data?.couponType,
      targetedUser: data?.targetedUser,
      couponSpenderCategories: data?.couponSpenderCategories,
      couponLoyaltyCategories: data?.couponLoyaltyCategories,
      flightType: data?.flightType,
      displaySequencePriority: data?.displaySequencePriority,
      discountType: data?.discountType,
      discountValue: data?.discountValue || '',
      maximumDiscountAmount: data?.maximumDiscountAmount ?? '',
      minimumSalesAmount: data?.minimumSalesAmount ?? '',
      activationStart: data?.activationStart,
      activationEnd: data?.activationEnd,
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      perUserUsageLimit: data?.perUserUsageLimit,
      totalUsageLimit: data?.totalUsageLimit,
      resourcePath: data?.resourcePath,
      externalLink: data?.externalLink,
      isDynamicConfigurationEnabled: data?.isDynamicConfigurationEnabled,
      isPushNotificationSent: data?.isPushNotificationSent,
      isActive: data?.isActive,
      description: data?.description,
      couponPlatforms: data?.couponPlatforms,
      couponOtherPlatforms: data?.couponOtherPlatforms,
      couponMobileOperators: data?.couponMobileOperators,
      couponPaymentMethods: data?.couponPaymentMethods?.map((method) =>
        mapCouponPaymentMethods(method, paymentMethodBankInfo)
      )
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
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!couponId}>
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
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="row">
                      <div>
                        <hr />
                      </div>
                      <div>
                        <PaymentFormTable
                          control={control}
                          watch={watch}
                          paymentMethodTypeData={paymentMethodOptions}
                          paymentMethodBankBinInfo={paymentMethodBankInfo}
                          setValue={setValue}
                        />
                        {!!errors?.couponPaymentMethods?.root && (
                          <p className="text-danger mb-4 mx-2">
                            {errors?.couponPaymentMethods?.root?.message}
                          </p>
                        )}
                      </div>

                      <div className="col-xl-12">
                        <div className="form-group ps-2  gap-2">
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
                                  setFormValues(couponForUpdate);
                                }}
                                className="btn btn-info">
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset(defaultValues);
                                setCouponId(null);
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
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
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
                  size={size}
                  refetch={refetch}
                  couponId={couponId}
                  setCouponId={setCouponId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Coupon;
