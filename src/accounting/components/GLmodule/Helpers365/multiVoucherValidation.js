import * as yup from 'yup';
import { chequeAllOrNoneTest } from './chequeAllOrNone';
import { ratesSchema } from './ratesValidation';
import { voucherDateAllowed } from './voucherDateAllowed';

// Cheque fields carry no `required()` of their own - whether they are mandatory
// depends on their siblings, which is decided by the per-voucher object-level
// chequeAllOrNoneTest below. See chequeAllOrNone.js.
const chequeField = () => yup.string().nullable();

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
                  offset_reconAccountName: yup.string().nullable()
                })
                // Custom rule: at least one of Dr/Cr > 0
                .test('dr-or-cr', 'Dr or Cr amount is required', (row) => {
                  const dr = parseFloat(row?.drAmount) || 0;
                  const cr = parseFloat(row?.crAmount) || 0;
                  return dr > 0 || cr > 0;
                })

                // the reverse checks
                .test(
                  'chart-dr-link',
                  'Dr Amount required for selected COA',
                  (row) => {
                    if (row?.chartofAccountId && !parseFloat(row?.drAmount))
                      return false;
                    return true;
                  }
                )
                .test(
                  'offset-cr-link',
                  'Cr Amount required for selected COA',
                  (row) => {
                    if (
                      row?.offset_chartofAccountId &&
                      !parseFloat(row?.crAmount)
                    )
                      return false;
                    return true;
                  }
                )

                // Custom rule: if recon types exist, corresponding names required
                .test('recon-field', 'S / C / E account is required', (row) => {
                  const reconType = parseInt(row?.reconGLType) || null;
                  if (reconType > 0 && !row?.reconAccountName?.trim())
                    return false;
                  return true;
                })
                .test(
                  'offset-recon-field',
                  'S / C / E account is required',
                  (row) => {
                    const offsetReconType =
                      parseInt(row?.offset_reconGLType) || null;
                    if (
                      offsetReconType > 0 &&
                      !row?.offset_reconAccountName?.trim()
                    )
                      return false;
                    return true;
                  }
                )
            )

            // Only the first row may carry both Dr and Cr (the "single
            // voucher" case) - every row after it is Dr-XOR-Cr.
            .test(
              'single-row-side-exclusive',
              'Only Dr or Cr amount is allowed on this row',
              (rows = []) =>
                rows.every((row, idx) => {
                  if (idx === 0) return true;
                  const dr = parseFloat(row?.drAmount) || 0;
                  const cr = parseFloat(row?.crAmount) || 0;
                  return !(dr > 0 && cr > 0);
                })
            )

            // If the first row is filled on both sides it is already a
            // complete, balanced 2-leg voucher - no further rows are needed.
            .test(
              'no-extra-rows-when-single-voucher',
              'Remove the extra rows - the first row already forms a complete voucher',
              (rows = []) => {
                const firstDr = parseFloat(rows?.[0]?.drAmount) || 0;
                const firstCr = parseFloat(rows?.[0]?.crAmount) || 0;
                if (firstDr > 0 && firstCr > 0) return rows.length === 1;
                return true;
              }
            )

            // Voucher-level Dr/Cr total balance check
            .test(
              'balanced-entry',
              'Total Debit and Credit amounts must be equal',
              (rows = []) => {
                const totalDr = rows.reduce(
                  (sum, r) => sum + (parseFloat(r.drAmount) || 0),
                  0
                );
                const totalCr = rows.reduce(
                  (sum, r) => sum + (parseFloat(r.crAmount) || 0),
                  0
                );
                return (
                  parseFloat(totalDr.toFixed(2)) ===
                  parseFloat(totalCr.toFixed(2))
                );
              }
            )

            // Calculate excluded Dr and Cr totals
            .test(
              'balanced-excluded-entry',
              'Excluded Debit and Credit amounts must be equal',
              (rows = []) => {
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

                return (
                  parseFloat(exTotalDr.toFixed(2)) ===
                  parseFloat(exTotalCr.toFixed(2))
                );
              }
            )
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
