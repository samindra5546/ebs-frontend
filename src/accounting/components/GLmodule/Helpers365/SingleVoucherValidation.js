import * as yup from 'yup';
import { postingKeyTypes } from '../../../utils/constants';
import { chequeAllOrNoneTest } from './chequeAllOrNone';
import { ratesSchema } from './ratesValidation';
import { voucherDateAllowed } from './voucherDateAllowed';
import { VALIDATION_MESSAGES as M } from '../Journals/logic/validationMessages';

// Cheque fields carry no `required()` of their own - whether they are mandatory
// depends on their siblings, which is decided by the object-level
// chequeAllOrNoneTest at the bottom of this schema. See chequeAllOrNone.js.
const chequeField = () => yup.string().nullable();

export const singleVoucherValidation = yup
  .object({
    // One entry per reporting currency, keyed by currency id - replaces the
    // old fixed usdToTargetRate/usdToBDTRate pair. See ratesValidation.js.
    rates: ratesSchema(),

    // voucherDateAllowed also rejects blocked weekends/holidays and dates
    // outside the period - the picker can be TYPED into, so the calendar's own
    // greying-out is not enough. See voucherDateAllowed.js.
    transDate: voucherDateAllowed(
      yup
        .date()
        .transform((value) => (isNaN(value) ? undefined : value))
        .required(M.transDate)
    ),

    rateType: yup.string().required(M.rateType),
    voucherCategoryId: yup.string().required(M.voucherCategory),

    genParticular: yup.string().required(M.narration),

    bankId: chequeField(),
    bankBranchId: chequeField(),
    bankAccountNo: chequeField(),
    party: chequeField(),
    chequeNo: chequeField(),
    chequeType: chequeField(),
    passDate: chequeField(),
    expireDate: chequeField(),
    paymentMode: yup.string().nullable(),
    referenceCode: yup.string().nullable(),

    transactionDetailsGlobals: yup.array().of(
      yup
        .object()
        .shape({
          // airportId: yup.string().required('Required Field'),
          // posId: yup.string().required('Required Field'),

          accountNo: yup.string().required(M.accountNo),
          accName: yup.string().required(M.validAccount),
          chartofAccountId: yup
            .string()
            .nullable()
            .when('type', {
              is: (val) => parseInt(val) !== postingKeyTypes?.GL,
              then: (schema) => schema.required(M.requiredField),
              otherwise: (schema) => schema.notRequired().nullable()
            }),
          scbId: yup
            .string()
            .nullable()
            .when('isReconGL', {
              is: (isReconGL) => Boolean(isReconGL),
              then: (schema) => schema.required(M.requiredFieldLower),
              otherwise: (schema) => schema.notRequired().nullable()
            }),
          drAmount: yup.string().nullable(),
          crAmount: yup.string().nullable(),
          reference: yup.string().nullable()
        })
        .test('dr-or-cr', function (row) {
          const drFilled = !!(row.drAmount && row.drAmount.trim() !== '');
          const crFilled = !!(row.crAmount && row.crAmount.trim() !== '');

          if (!drFilled && !crFilled) {
            return new yup.ValidationError(
              [
                this.createError({
                  path: `${this.path}.drAmount`,
                  message: M.drOrCrRequired
                }),
                this.createError({
                  path: `${this.path}.crAmount`,
                  message: M.zeroWidth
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
  .test(chequeAllOrNoneTest(M.requiredField))
  .required();
