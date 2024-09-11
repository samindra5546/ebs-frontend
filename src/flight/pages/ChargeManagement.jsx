import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import useFlightCreate from '../hooks/useFlightCreate';

const ChargeManagement = () => {
  //.........getting Type data.........//
  const { data: { data: feesType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  const decimalNumberRegExp = /^\d+(?:\.\d{1,2})?$/;
  const decimalNumberRequiredRegExp = /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/;

  let feesTypeData = feesType?.map((item = {}) => `${item?.id}`);

  // schema
  const charge_management_schema = yup
    .object()
    .shape({
      convenienceFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], 'Fee Type is required')
        .required(),
      convenienceFees: yup
        .string()
        .trim()
        .test('isValue', 'Value type is not selected', (value, context) => {
          return !!context.parent.convenienceFeesType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 100, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.convenienceFeesType === 'P') {
              return !!(
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                decimalNumberRegExp?.exec(value)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.convenienceFeesType === 'F') {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        ),

      reissuePenalty: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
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
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Re Issue Service Charge is Required'),

      refundPenalty: yup
        .string()
        .trim()
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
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
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value) => {
            if (value) {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
        .required('Refund Service Charge is Required'),

      aitFeesType: yup
        .mixed()
        .oneOf(feesTypeData ?? [], 'Fee Type is required')
        .required(),
      aitFees: yup
        .string()
        .trim()
        .test('isValue', 'Value type is not selected', (value, context) => {
          return !!context.parent.aitFeesType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === 'P') {
              return !!(
                parseFloat(value) > 0 &&
                parseFloat(value) <= 100 &&
                decimalNumberRegExp?.exec(value)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on type
            if (context.parent.aitFeesType === 'F') {
              return !!decimalNumberRequiredRegExp?.exec(value);
            }
            return true;
          }
        )
    })
    .required();

  const {
    data: { data: chargeManagementData = {} } = {},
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
    mutate: chargeManagamentAddUpdateMutatae,
    isLoading: chargeManagementAddUpdateLoading
  } = useFlightCreate({
    endpoint: '/api/ChargeManagement/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue('convenienceFeesType', `${data.convenienceFeesType}`);
    setValue('convenienceFees', data.convenienceFees);
    setValue('reissuePenalty', `${data.reissuePenalty}`);
    setValue('reissueServiceCharge', `${data.reissueServiceCharge}`);
    setValue('refundPenalty', `${data.refundPenalty}`);
    setValue('refundServiceCharge', `${data.refundServiceCharge}`);
    setValue('aitFeesType', `${data.aitFeesType}`);
    setValue('aitFees', data.aitFees);
  };

  // submit form
  const onSubmit = (data) => {
    data['id'] = chargeManagementData?.id;
    chargeManagamentAddUpdateMutatae(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(charge_management_schema)
  });

  const formInputs = [
    {
      name: 'convenienceFeesType',
      label: 'Convenience Fee Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: feesType
      }
    },
    {
      name: 'reissuePenalty',
      label: 'Re-Issue Penalty',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'convenienceFees',
      label: 'Convenience Fee',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'reissueServiceCharge',
      label: 'Re-Issue Service Charge',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitFeesType',
      label: 'AIT Fee Type',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: feesType
      }
    },
    {
      name: 'refundPenalty',
      label: 'Refund Penalty',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'aitFees',
      label: 'AIT Fee',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'refundServiceCharge',
      label: 'Refund Service Charge',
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
                      <SimpleFormBuilder
                        control={control}
                        formInputs={formInputs}
                      />

                      <SimpleFormActions
                        onFormReset={() => setFormValues(chargeManagementData)}
                        onUpdateReset={() =>
                          setFormValues(chargeManagementData)
                        }
                        isLoading={chargeManagementAddUpdateLoading}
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

export default ChargeManagement;
