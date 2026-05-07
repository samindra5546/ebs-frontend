import * as yup from 'yup';
import { postingKeyTypes } from '../../../utils/constants';

export const singleVoucherValidation = yup
  .object({
    usdToBDTRate: yup
      .number()
      .typeError('Rate must be a number')
      .moreThan(0, 'Rate must be greater than 0')
      .required('Rate is required'),

    usdToTargetRate: yup
      .number()
      .typeError('Rate must be a number')
      .moreThan(0, 'Rate must be greater than 0')
      .required('Rate is required'),

    transDate: yup
      .date()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Voucher Date is required'),

    rateType: yup.string().required('Rate type is required'),
    voucherCategoryId: yup.string().required('Voucher type is required'),

    profitCenterId: yup.string().nullable(),
    financialCenterId: yup.string().nullable(),
    businessCenterId: yup.string().nullable(),
    departmentSetupId: yup.string().nullable(),

    genParticular: yup.string().required('Narration is required'),

    bankId: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    bankBranchId: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    bankAccountNo: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    party: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    chequeNo: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    chequeType: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    passDate: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    expireDate: yup
      .string()
      .nullable()
      .when('checkDetailsForm', {
        is: (val) => !!val,
        then: (schema) => schema.required('Required Field'),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    paymentMode: yup.string().nullable(),
    referenceCode: yup.string().nullable(),

    transactionDetailsGlobals: yup.array().of(
      yup
        .object()
        .shape({
          // airportId: yup.string().required('Required Field'),
          // posId: yup.string().required('Required Field'),

          accountNo: yup.string().required('Required Field'),
          accName: yup.string().required('Valid Account Required'),
          chartofAccountId: yup
            .string()
            .nullable()
            .when('type', {
              is: (val) => parseInt(val) !== postingKeyTypes?.GL,
              then: (schema) => schema.required('Required Field'),
              otherwise: (schema) => schema.notRequired().nullable()
            }),
          scbId: yup
            .string()
            .nullable()
            .when('isReconGL', {
              is: (isReconGL) => Boolean(isReconGL),
              then: (schema) => schema.required('Required field'),
              otherwise: (schema) => schema.notRequired().nullable()
            }),
          drAmount: yup.string().nullable(),
          crAmount: yup.string().nullable()
        })
        .test('dr-or-cr', function (row) {
          const drFilled = !!(row.drAmount && row.drAmount.trim() !== '');
          const crFilled = !!(row.crAmount && row.crAmount.trim() !== '');

          if (!drFilled && !crFilled) {
            return new yup.ValidationError(
              [
                this.createError({
                  path: `${this.path}.drAmount`,
                  message: 'One of Dr or Cr amount is required'
                }),
                this.createError({
                  path: `${this.path}.crAmount`,
                  message: '\u200B'
                })
              ],
              null,
              this.path
            );
          }
          return true;
        })
    )
  })
  .required();

