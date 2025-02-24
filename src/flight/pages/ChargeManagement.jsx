import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../utilities/helperUtils';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import useFlightCreate from '../hooks/useFlightCreate';

const ChargeManagement = () => {
  const decimalNumberRegExp = /^\d+(?:\.\d{1,4})?$/;
  const decimalNumberRequiredRegExp = /^(?=.*\d)\d{1,16}(\.\d{1,4})?$/;

  // schema
  function commonNumberCheckingSchema() {
    return yup
      .number()
      .min(0, "Value can't be negative")
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('This field is required');
  }

  const charge_management_schema = yup
    .object()
    .shape({
      reissuePenalty: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Re Issue Penalty is Required'),

      reissueServiceCharge: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Re Issue Service Charge is Required'),

      reissueConvenienceRate: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Re Issue Convenience Rate is Required'),

      refundPenalty: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Refund Penalty is Required'),

      refundServiceCharge: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Refund Service Charge is Required'),

      refundConvenienceRate: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 4 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Refund Convenience Rate is Required'),
      aitFees: yup
        .string()
        .trim()
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 4 digits.',
          (value) => {
            return !!(
              parseFloat(value) > 0 &&
              parseFloat(value) < 100 &&
              decimalNumberRegExp?.exec(value)
            );
          }
        ),
      reissueChargeDomesticAdult: commonNumberCheckingSchema(),
      reissueChargeDomesticChild: commonNumberCheckingSchema(),
      reissueChargeDomesticInfant: commonNumberCheckingSchema(),
      reissueChargeInternationalAdult: commonNumberCheckingSchema(),
      reissueChargeInternationalChild: commonNumberCheckingSchema(),
      reissueChargeInternationalInfant: commonNumberCheckingSchema(),
      refundChargeDomesticAdult: commonNumberCheckingSchema(),
      refundChargeDomesticChild: commonNumberCheckingSchema(),
      refundChargeDomesticInfant: commonNumberCheckingSchema(),
      refundChargeInternationalAdult: commonNumberCheckingSchema(),
      refundChargeInternationalChild: commonNumberCheckingSchema(),
      refundChargeInternationalInfant: commonNumberCheckingSchema()
    })
    .required();

  const {
    data: { data: chargeManagementData = {} } = {},
    isLoading,
    refetch: dataRefetch
  } = useQuery([`/api/ChargeManagement/GetCurrentItem`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    }
  });

  // charge management create and update mutation
  const {
    mutate: chargeManagementAddUpdateMutate,
    isLoading: chargeManagementAddUpdateLoading
  } = useFlightCreate({
    endpoint: '/api/ChargeManagement/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue('reissuePenalty', 0);
    setValue('reissueServiceCharge', 0);
    setValue('reissueConvenienceRate', `${data.reissueConvenienceRate}`);
    setValue('refundPenalty', 0);
    setValue('refundServiceCharge', 0);
    setValue('refundConvenienceRate', `${data.refundConvenienceRate}`);
    setValue('aitFees', data.aitFees);
    setValue('reissueChargeDomesticAdult', data.reissueChargeDomesticAdult);
    setValue('reissueChargeDomesticChild', data.reissueChargeDomesticChild);
    setValue('reissueChargeDomesticInfant', data.reissueChargeDomesticInfant);
    setValue(
      'reissueChargeInternationalAdult',
      data.reissueChargeInternationalAdult
    );
    setValue(
      'reissueChargeInternationalChild',
      data.reissueChargeInternationalChild
    );
    setValue(
      'reissueChargeInternationalInfant',
      data.reissueChargeInternationalInfant
    );
    setValue('refundChargeDomesticAdult', data.refundChargeDomesticAdult);
    setValue('refundChargeDomesticChild', data.refundChargeDomesticChild);
    setValue('refundChargeDomesticInfant', data.refundChargeDomesticInfant);
    setValue(
      'refundChargeInternationalAdult',
      data.refundChargeInternationalAdult
    );
    setValue(
      'refundChargeInternationalChild',
      data.refundChargeInternationalChild
    );
    setValue(
      'refundChargeInternationalInfant',
      data.refundChargeInternationalInfant
    );
  };

  // submit form
  const onSubmit = (data) => {
    data['id'] = chargeManagementData?.id;
    chargeManagementAddUpdateMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(charge_management_schema),
    defaultValues: {
      reissuePenalty: 0,
      reissueServiceCharge: 0,
      refundPenalty: 0,
      refundServiceCharge: 0,
      reissueChargeDomesticAdult: 0,
      reissueChargeDomesticChild: 0,
      reissueChargeDomesticInfant: 0,
      reissueChargeInternationalAdult: 0,
      reissueChargeInternationalChild: 0,
      reissueChargeInternationalInfant: 0,
      refundChargeDomesticAdult: 0,
      refundChargeDomesticChild: 0,
      refundChargeDomesticInfant: 0,
      refundChargeInternationalAdult: 0,
      refundChargeInternationalChild: 0,
      refundChargeInternationalInfant: 0,
    },
    values: {
      reissuePenalty: 0,
      reissueServiceCharge: 0,
      refundPenalty: 0,
      refundServiceCharge: 0,
      reissueChargeDomesticAdult: 0,
      reissueChargeDomesticChild: 0,
      reissueChargeDomesticInfant: 0,
      reissueChargeInternationalAdult: 0,
      reissueChargeInternationalChild: 0,
      reissueChargeInternationalInfant: 0,
      refundChargeDomesticAdult: 0,
      refundChargeDomesticChild: 0,
      refundChargeDomesticInfant: 0,
      refundChargeInternationalAdult: 0,
      refundChargeInternationalChild: 0,
      refundChargeInternationalInfant: 0,
    }
  });

  // common form inputs
  const formInputs = [
    {
      name: 'reissueConvenienceRate',
      label: 'Re-Issue Convenience Rate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundConvenienceRate',
      label: 'Refund Convenience Rate',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitFees',
      label: 'AIT Rate',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  // domestic reissue charge inputs
  const domesticReIssueChargeFormInputs = [
    {
      name: 'reissueChargeDomesticAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeDomesticChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeDomesticInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  // international reissue charge inputs
  const InternationalReIssueChargeFormInputs = [
    {
      name: 'reissueChargeInternationalAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeInternationalChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueChargeInternationalInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];
  // domestic refund charge inputs
  const domesticRefundChargeFormInputs = [
    {
      name: 'refundChargeDomesticAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeDomesticChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeDomesticInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  // international refund charge inputs
  const InternationalRefundChargeFormInputs = [
    {
      name: 'refundChargeInternationalAdult',
      label: 'Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeInternationalChild',
      label: 'Child',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundChargeInternationalInfant',
      label: 'Infant',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Charge Management" motherMenu="Configuration" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}>
          <div className="row">
            <div className="col-lg-12">
              <div className="card">
                <div className="card-header">
                  <h4 className="card-title">Charge Management</h4>
                </div>
                <div className="card-body">
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div className="card">
                        <div className="card-body border rounded">
                          <SimpleFormBuilder
                            control={control}
                            formInputs={formInputs}
                          />
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-12 col-lg-6">
                          <h4 className="ps-4">Re-Issue Charge</h4>
                        </div>

                        <div className="col-12 col-lg-6">
                          <h4>Refund Charge</h4>
                        </div>
                      </div>

                      <div className="card">
                        <div className="card-body border rounded">
                          <div className="row">
                            <div className="col-12 col-lg-6">
                              <h5>Domestic</h5>
                              <ChargeManagementCustomFormBuilder
                                control={control}
                                formInputs={domesticReIssueChargeFormInputs}
                              />
                            </div>

                            <div className="col-12 col-lg-6">
                              <h5>Domestic</h5>
                              <ChargeManagementCustomFormBuilder
                                control={control}
                                formInputs={domesticRefundChargeFormInputs}
                              />
                            </div>

                            <div className="col-12 col-lg-6">
                              <h5>International</h5>
                              <ChargeManagementCustomFormBuilder
                                control={control}
                                formInputs={
                                  InternationalReIssueChargeFormInputs
                                }
                              />
                            </div>

                            <div className="col-12 col-lg-6">
                              <h5 className="">International</h5>
                              <ChargeManagementCustomFormBuilder
                                control={control}
                                formInputs={InternationalRefundChargeFormInputs}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <SimpleFormActions
                        onFormReset={() => setFormValues(chargeManagementData)}
                        onUpdateReset={() =>
                          setFormValues(chargeManagementData)
                        }
                        isLoading={chargeManagementAddUpdateLoading}
                        disableActions={isLoading}
                      />
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
      </PermissionWrapper>
    </Fragment>
  );
};

function ChargeManagementCustomFormBuilder({ control = {}, formInputs = [] }) {
  return (
    <div className={`form-group row}`}>
      {formInputs?.map(
        ({
          name = '',
          label = '',
          required = false,
          controller: InputController = TextInputController,
          inputProps = {}
        }) => {
          return (
            <div className={`col-xl-8 form-group mb-3 row`} key={name}>
              <div className="col-12 col-lg-4">
                <FormInputLabel
                  label={label || convertToTitleCase(name)}
                  inputName={name}
                  required={required}
                />
              </div>
              <div className="col-12 col-lg-8">
                <InputController
                  control={control}
                  name={name}
                  {...inputProps}
                />
              </div>
            </div>
          );
        }
      )}
    </div>
  );
}

export default ChargeManagement;
