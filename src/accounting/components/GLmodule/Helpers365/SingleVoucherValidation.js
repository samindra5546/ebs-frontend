// --- third-party packages ---
import * as yup from 'yup';

// --- @accounting module ---
import { postingKeyTypes } from '@accounting/utils/constants';

// --- local ---
import {
  bankReferenceTest,
  countSingleBankLedgers,
  uniqueBankReferenceTest
} from './bankReference';
import { chequeAllOrNoneTest } from './chequeAllOrNone';
import { ratesSchema } from './ratesValidation';
import { voucherDateAllowed } from './voucherDateAllowed';
import { VALIDATION_MESSAGES as M } from '../Journals/logic/validationMessages';

// Cheque fields carry no `required()` of their own - whether they are mandatory
// depends on their siblings, which is decided by the object-level
// chequeAllOrNoneTest at the bottom of this schema. See chequeAllOrNone.js.
const chequeField = () => yup.string().nullable();

/**
 * Key the voucher-wide (array-level) rules are reported under - the single
 * voucher twin of multiVoucherValidation.js's VOUCHER_RULE_ERROR_KEY.
 *
 * NOT a form field; nothing registers or submits it. An error raised ON the row
 * array REPLACES that node in the resolver's output, wiping every per-row error
 * underneath it, so these need a path of their own.
 */
export const VOUCHER_RULE_ERROR_KEY = 'rowsValidation';

/**
 * `this.path` inside these tests is the row array
 * (`transactionDetailsGlobals`); the error goes to `rowsValidation` instead.
 */
const voucherRuleError = (ctx, message) =>
  ctx.createError({
    path: `${ctx.path.replace(/transactionDetailsGlobals$/, VOUCHER_RULE_ERROR_KEY)}`,
    message
  });

const sumRows = (rows, key) =>
  (rows ?? []).reduce((sum, row) => sum + (parseFloat(row?.[key]) || 0), 0);

const equal = (a, b) => parseFloat(a.toFixed(2)) === parseFloat(b.toFixed(2));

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
        // A bank account row needs a reference - see bankReference.js.
        .test(bankReferenceTest(countSingleBankLedgers))
    )
    // Balance was enforced only by toasts in useVoucherSubmit.js, i.e. after
    // pressing Submit/Update, while batch voucher showed it inline on the
    // totals row. These three make single voucher behave the same way; the
    // toasts they replace have been removed from the submit hook.
    .test('total-positive', function (rows = []) {
      if (sumRows(rows, 'drAmount') > 0 && sumRows(rows, 'crAmount') > 0)
        return true;
      return voucherRuleError(this, M.totalMustBePositive);
    })
    .test('balanced-entry', function (rows = []) {
      if (equal(sumRows(rows, 'drAmount'), sumRows(rows, 'crAmount')))
        return true;
      return voucherRuleError(this, M.drCrMustBeEqual);
    })
    .test('balanced-excluded-entry', function (rows = []) {
      const excluded = (rows ?? []).filter((row) => row?.isIgnore);
      if (!excluded.length) return true;
      if (equal(sumRows(excluded, 'drAmount'), sumRows(excluded, 'crAmount')))
        return true;
      return voucherRuleError(this, M.excludedDrCrMustBeEqual);
    })
    // No two bank rows share a reference - reported on each row's own
    // `reference`, not on this array (see bankReference.js).
    .test(uniqueBankReferenceTest(countSingleBankLedgers))
  })
  .test(chequeAllOrNoneTest(M.requiredField))
  .required();
