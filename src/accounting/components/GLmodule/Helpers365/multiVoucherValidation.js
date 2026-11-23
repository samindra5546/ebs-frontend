// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import {
  bankReferenceTest,
  countBatchBankLedgers,
  uniqueBankReferenceTest
} from './bankReference';
import { chequeAllOrNoneTest } from './chequeAllOrNone';
import { ratesSchema } from './ratesValidation';
import { voucherDateAllowed } from './voucherDateAllowed';

// Cheque fields carry no `required()` of their own - whether they are mandatory
// depends on their siblings, which is decided by the per-voucher object-level
// chequeAllOrNoneTest below. See chequeAllOrNone.js.
const chequeField = () => yup.string().nullable();

/**
 * Raise a row-level rule's error on a real FIELD inside the row instead of on
 * the row object itself.
 *
 * An object-level `.test()` with no `path` attaches its error to the row node
 * (`...moduleWiseTransactionDetails[r]`). RHF only ever sets/unsets errors at
 * the exact name it revalidated, and `schemaErrorLookup`'s walk-up stops at the
 * first non-array ancestor registered in `_fields` - which IS the row node - so
 * nothing the user does to a FIELD can clear an error sitting on its parent.
 * It survived until the next full submit. Pathing the error onto the field the
 * user actually fixes lets RHF clear it natively, with no `trigger()` and no
 * dependence on handler ordering.
 *
 * It also stops these rules masking each other: the yup resolver keeps only the
 * FIRST error per path, so five tests all raising at the row node meant only
 * the first failing one was ever visible.
 *
 * Callers must be `function`s, not arrows - `this` is yup's test context.
 * Same approach as SingleVoucherValidation.js's `dr-or-cr` and
 * chequeAllOrNone.js.
 */
const rowFieldError = (ctx, field, message) =>
  ctx.createError({ path: `${ctx.path}.${field}`, message });

/**
 * Key the voucher-wide (array-level) rules are reported under.
 *
 * NOT a form field - nothing registers or submits it. It exists purely so
 * these messages have a path of their own, because the obvious path is
 * actively harmful: an error raised ON the row array node REPLACES that node
 * in the resolver's output, wiping every per-row error underneath it. That is
 * why an unbalanced voucher used to show only "Total Debit and Credit amounts
 * must be equal" and hid which row was actually missing its S/C/E account or
 * amount. A sibling key sits outside the rows' subtree, so both render.
 */
export const VOUCHER_RULE_ERROR_KEY = 'rowsValidation';

/**
 * Report a voucher-wide rule. `this.path` inside these tests is the row ARRAY
 * (`moduleWiseTransactions[i].moduleWiseTransactionDetails`); the error goes to
 * `moduleWiseTransactions[i].rowsValidation` instead.
 *
 * These rules cannot be pathed onto a field the way the per-row ones are: they
 * are invariants over every row at once, and any amount in any row can satisfy
 * them, so there is no single field name for RHF to clear them at. Voucher365
 * re-validates the voucher path to clear them - see the effect there.
 */
const voucherRuleError = (ctx, message) =>
  ctx.createError({
    path: `${ctx.path.replace(/\.moduleWiseTransactionDetails$/, '')}.${VOUCHER_RULE_ERROR_KEY}`,
    message
  });

export const multiVoucherValidation = yup.object({
  // batchDate: yup
  //   .date()
  //   .transform((value) => (isNaN(value) ? undefined : value))
  //   .required('Batch date is required'),

  moduleWiseTransactions: yup
    .array()
    .of(
      yup
        .object({
          // One entry per reporting currency, keyed by currency id - replaces
          // the old fixed usdToTargetRate/usdToBDTRate pair. See
          // ratesValidation.js.
          rates: ratesSchema(),

          genParticular: yup.string().trim().required('Particular is required'),

          // See voucherDateAllowed.js - also rejects blocked weekends/
          // holidays and out-of-period dates, which a TYPED entry can slip past
          // the calendar with.
          transDate: voucherDateAllowed(
            yup
              .date()
              .transform((value) => (isNaN(value) ? undefined : value))
              .required('Voucher Date is required')
          ),

          voucherCategoryId: yup.mixed().required('Voucher Type is required'),
          rateType: yup.mixed().required('Rate type is required'),

          bankId: chequeField(),
          bankBranchId: chequeField(),
          bankAccountNo: chequeField(),
          party: chequeField(),
          chequeNo: chequeField(),
          chequeType: chequeField(),
          passDate: chequeField(),
          expireDate: chequeField(),

          // totalDrAmount: yup
          //   .number()
          //   .typeError('Invalid total amount')
          //   .required('Total amount required')
          //   .min(0, 'Cannot be negative'),

          // totalCrAmount: yup
          //   .string()
          //   .typeError('Invalid total amount')
          //   .required('Total amount required')
          //   .min(0, 'Cannot be negative'),

          moduleWiseTransactionDetails: yup
            .array()
            .of(
              yup
                .object({
                  crAmount: yup
                    .number()
                    .transform((value, originalValue) =>
                      originalValue === '' || originalValue == null ? 0 : value
                    )
                    .min(0, 'Cannot be negative')
                    .typeError('Invalid number')
                    .default(0),

                  drAmount: yup
                    .number()
                    .transform((value, originalValue) =>
                      originalValue === '' || originalValue == null ? 0 : value
                    )
                    .min(0, 'Cannot be negative')
                    .typeError('Invalid number')
                    .default(0),

                  chartofAccountId: yup
                    .string()
                    .nullable()
                    .when('drAmount', {
                      is: (val) => parseFloat(val) > 0,
                      then: (schema) =>
                        schema.required('Chart of Account is required'),
                      otherwise: (schema) => schema.nullable().notRequired()
                    }),

                  offset_chartofAccountId: yup
                    .string()
                    .nullable()
                    .when('crAmount', {
                      is: (val) => parseFloat(val) > 0,
                      then: (schema) =>
                        schema.required('Chart of Account is required'),
                      otherwise: (schema) => schema.nullable().notRequired()
                    }),

                  reconGLType: yup.number().nullable(),
                  offset_reconGLType: yup.number().nullable(),
                  reconAccountName: yup.string().nullable(),
                  offset_reconAccountName: yup.string().nullable(),

                  // The S/C/E party id. This - NOT reconAccountName - is what
                  // the recon rules below key off. AccReactSelectInputController
                  // commits the id through RHF's own onChange BEFORE calling
                  // onChangeHandler, so scbId is in form state by the time the
                  // resolver snapshots values, while reconAccountName (written
                  // afterwards by searchableDropdownHandler, via a bare
                  // setValue that revalidates nothing) is always one tick
                  // behind and would re-raise the error it just cleared.
                  // Deliberately string().nullable() - a number() cast that
                  // returns undefined makes yup drop the key entirely.
                  scbId: yup.string().nullable(),
                  offset_scbId: yup.string().nullable()
                })
                // Custom rule: at least one of Dr/Cr > 0.
                // Reported on drAmount - see rowFieldError.
                .test('dr-or-cr', function (row) {
                  const dr = parseFloat(row?.drAmount) || 0;
                  const cr = parseFloat(row?.crAmount) || 0;
                  if (dr > 0 || cr > 0) return true;
                  return rowFieldError(
                    this,
                    'drAmount',
                    'Dr or Cr amount is required'
                  );
                })

                // the reverse checks
                .test('chart-dr-link', function (row) {
                  if (row?.chartofAccountId && !parseFloat(row?.drAmount))
                    return rowFieldError(
                      this,
                      'drAmount',
                      'Dr Amount required for selected COA'
                    );
                  return true;
                })
                .test('offset-cr-link', function (row) {
                  if (row?.offset_chartofAccountId && !parseFloat(row?.crAmount))
                    return rowFieldError(
                      this,
                      'crAmount',
                      'Cr Amount required for selected COA'
                    );
                  return true;
                })

                // Custom rule: a recon-linked account needs an S/C/E party.
                // Keyed on scbId, not reconAccountName - see the scbId comment
                // in the field declarations above.
                .test('recon-field', function (row) {
                  const reconType = parseInt(row?.reconGLType) || null;
                  if (reconType > 0 && !row?.scbId)
                    return rowFieldError(
                      this,
                      'scbId',
                      // 'S / C / E account is required'
                      'Sub Ledger account is required'
                    );
                  return true;
                })
                .test('offset-recon-field', function (row) {
                  const offsetReconType =
                    parseInt(row?.offset_reconGLType) || null;
                  if (offsetReconType > 0 && !row?.offset_scbId)
                    return rowFieldError(
                      this,
                      'offset_scbId',
                      // 'S / C / E account is required'
                      'Sub Ledger account is required'
                    );
                  return true;
                })

                // A bank account needs a reference, and a row may hold only
                // one bank account (its Dr and Cr legs share one Reference) -
                // see bankReference.js. Reported on `reference`.
                .test(bankReferenceTest(countBatchBankLedgers))
            )

            // Only the first row may carry both Dr and Cr (the "single
            // voucher" case) - every row after it is Dr-XOR-Cr.
            .test('single-row-side-exclusive', function (rows = []) {
              const ok = rows.every((row, idx) => {
                if (idx === 0) return true;
                const dr = parseFloat(row?.drAmount) || 0;
                const cr = parseFloat(row?.crAmount) || 0;
                return !(dr > 0 && cr > 0);
              });
              if (ok) return true;
              return voucherRuleError(
                this,
                'Only Dr or Cr amount is allowed on this row'
              );
            })

            // If the first row is filled on both sides it is already a
            // complete, balanced 2-leg voucher - no further rows are needed.
            .test('no-extra-rows-when-single-voucher', function (rows = []) {
              const firstDr = parseFloat(rows?.[0]?.drAmount) || 0;
              const firstCr = parseFloat(rows?.[0]?.crAmount) || 0;
              if (firstDr > 0 && firstCr > 0 && rows.length !== 1)
                return voucherRuleError(
                  this,
                  'Remove the extra rows - the first row already forms a complete voucher'
                );
              return true;
            })

            // Voucher-level Dr/Cr total balance check
            .test('balanced-entry', function (rows = []) {
              const totalDr = rows.reduce(
                (sum, r) => sum + (parseFloat(r.drAmount) || 0),
                0
              );
              const totalCr = rows.reduce(
                (sum, r) => sum + (parseFloat(r.crAmount) || 0),
                0
              );
              if (
                parseFloat(totalDr.toFixed(2)) ===
                parseFloat(totalCr.toFixed(2))
              )
                return true;
              return voucherRuleError(
                this,
                'Total Debit and Credit amounts must be equal'
              );
            })

            // Calculate excluded Dr and Cr totals
            .test('balanced-excluded-entry', function (rows = []) {
              const excludedRows = rows.filter((row) => row?.isIgnore);
              if (excludedRows.length === 0) return true;

              const exTotalDr = excludedRows.reduce(
                (sum, r) => sum + (parseFloat(r?.drAmount) || 0),
                0
              );
              const exTotalCr = excludedRows.reduce(
                (sum, r) => sum + (parseFloat(r?.crAmount) || 0),
                0
              );

              if (
                parseFloat(exTotalDr.toFixed(2)) ===
                parseFloat(exTotalCr.toFixed(2))
              )
                return true;
              return voucherRuleError(
                this,
                'Excluded Debit and Credit amounts must be equal'
              );
            })

            // No two bank rows share a reference - reported on each row's own
            // `reference`, not on this array (see bankReference.js).
            .test(uniqueBankReferenceTest(countBatchBankLedgers))
        })
        .test(
          'balanced-voucher',
          'Total Debit and Credit amounts must be equal',
          (voucher) => {
            const dr = parseFloat(voucher?.totalDrAmount) || 0;
            const cr = parseFloat(voucher?.totalCrAmount) || 0;
            return parseFloat(dr.toFixed(2)) === parseFloat(cr.toFixed(2));
          }
        )
        .test(chequeAllOrNoneTest('Required Field'))
    )
    .required('At least one voucher is required')
});
