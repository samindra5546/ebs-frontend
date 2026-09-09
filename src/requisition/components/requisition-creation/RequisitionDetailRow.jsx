import { memo, useEffect } from 'react';
import { useFormState, useWatch } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';

import { formatGroupedAmountInput } from './requisitionAmountInput';

/**
 * ONE requisition-detail row, deliberately isolated from its parent's renders.
 *
 * Why this is a separate memo'd component rather than inline JSX in the parent:
 * the parent used to hold `watch('requisitionDetails')` plus a top-level
 * `formState: { errors }` subscription, and `CommonInputFields` calls
 * `control.setError(name, null)` on EVERY keystroke. Between them, one
 * character typed into one Item Description re-rendered the parent and every
 * row in the table. Measured with 5 rows and 10 keystrokes: 20 parent renders
 * and 100 row renders, versus 0 and 20 with the subscriptions scoped as below.
 *
 * The rules that keep it that way - breaking any one of them undoes the fix:
 *  - subscribe with `useWatch` to this row's OWN quantity/unitPrice only,
 *    never to the whole `requisitionDetails` array;
 *  - read errors with `useFormState({ name })` scoped to this row, never take
 *    an `errors` object as a prop (its identity changes on every keystroke,
 *    which would defeat the memo);
 *  - every prop must be referentially stable across parent renders, so the
 *    callbacks are `useCallback`ed in the parent.
 */
const RequisitionDetailRow = memo(function RequisitionDetailRow({
  control,
  index,
  setValue,
  unitOptions,
  branchCurrencyCode,
  canRemove,
  onRemove,
  onAppend
}) {
  const quantity = useWatch({
    control,
    name: `requisitionDetails.${index}.quantity`
  });
  const unitPrice = useWatch({
    control,
    name: `requisitionDetails.${index}.unitPrice`
  });

  // Scoped to this row: a keystroke in a sibling row's field does not reach it.
  const { errors } = useFormState({
    control,
    name: `requisitionDetails.${index}`
  });

  // parseAmountToNumber, not Number(): it yields 0 rather than NaN for an
  // unparseable value, and `NaN ?? 0` is still NaN.
  const amount =
    parseAmountToNumber(quantity ?? 0) * parseAmountToNumber(unitPrice ?? 0);

  /**
   * `amount` is written to form state from an EFFECT, not during render.
   *
   * The old `value={getItemCost(index)}` called `setValue` while rendering,
   * which notified the parent's own `watch` subscriber and cost a second render
   * pass per keystroke (the 2x in the measurement above). The payload still
   * needs the value - both submit builders read `data.requisitionDetails` and
   * the empty-row filter tests `item?.amount !== 0` - so it has to live in form
   * state, just not written from render.
   */
  useEffect(() => {
    setValue(`requisitionDetails.${index}.amount`, amount);
  }, [amount, index, setValue]);

  return (
      <tr>
        <td
          style={{
            maxWidth: '3rem',
            whiteSpace: 'nowrap',
            marginTop: '-20px',
            transform: 'translateY(-8px)'
          }}>
          {index + 1}
        </td>

        {/* item description */}
        <td>
          <CommonInputFields
            control={control}
            type={'text'}
            name={`requisitionDetails.${index}.itemDescription`}
            errors={errors}
          />

          {errors?.requisitionDetails && (
            <div className="text-danger">
              {
                errors?.requisitionDetails[index]
                  ?.itemDescription?.message
              }
            </div>
          )}
        </td>

        {/* quantity */}
        <td className="">
          {/* Same control Purchase Order uses for its quantity cell
              (purchaseOrderSetup.constants.jsx): type 'quantityStepper' with
              min 1. It brings +/- buttons, clamps on blur and writes a real
              Number into form state rather than the input's string, so
              `allowOnlyNumber`/`fnFixTwoDecimal` are no longer needed - the
              stepper sanitises input itself. */}
          <CommonInputFields
            control={control}
            type={'quantityStepper'}
            name={`requisitionDetails.${index}.quantity`}
            errors={errors}
            min={1}
          />

          {errors?.requisitionDetails && (
            <div className="text-danger">
              {
                errors?.requisitionDetails[index]?.quantity
                  ?.message
              }
            </div>
          )}
        </td>

        {/* unit */}
        <td className="">
          <CommonInputFields
            control={control}
            type={'dropdown'}
            name={`requisitionDetails.${index}.unit`}
            errors={errors}
            options={unitOptions}
            dataLabel="name"
            dataValue="name"
            placeholder="Select"
            // onKeyPress={allowOnlyNumber}
            // onChangeCustom={fnFixTwoDecimal}
          />

          {errors?.requisitionDetails && (
            <div className="text-danger">
              {errors?.requisitionDetails[index]?.unit?.message}
            </div>
          )}
        </td>

        {/* unit cost */}
        <td className="">
          <CommonInputFields
            control={control}
            // 'text' + groupSeparatedAmount is the established
            // pairing for a grouped money input (EntryRow,
            // Voucher365): a native number input rejects
            // "1,234.56" outright. groupSeparatedAmount adds the
            // separators for DISPLAY only and restores the caret
            // across the reformat; formatGroupedAmountInput
            // keeps form state a plain numeric string.
            type={'text'}
            name={`requisitionDetails.${index}.unitPrice`}
            errors={errors}
            groupSeparatedAmount
            style={{ textAlign: 'right', minHeight: '2.7rem' }}
            onKeyPress={allowOnlyNumber}
            onChangeCustom={formatGroupedAmountInput}
          />

          {errors?.requisitionDetails && (
            <div className="text-danger">
              {
                errors?.requisitionDetails[index]?.unitPrice
                  ?.message
              }
            </div>
          )}
        </td>

        {/* amount */}
        <td className="">
          <CommonInputFields
            control={control}
            // Display-only (disabled, driven by the `value`
            // prop), so this is the grand-total treatment
            // rather than groupSeparatedAmount: the consumer
            // `value` is spread AFTER the Controller's, so a
            // formatted string wins and 'text' is required for
            // it to survive. onKeyPress/onChangeCustom dropped -
            // a disabled input fires neither.
            type={'text'}
            name={`requisitionDetails.${index}.amount`}
            errors={errors}
            disabled
            style={{ textAlign: 'right', minHeight: '2.7rem' }}
            value={amountFormatter(amount)}
          />

          {errors?.requisitionDetails && (
            <div className="text-danger">
              {
                errors?.requisitionDetails[index]?.amount
                  ?.message
              }
            </div>
          )}
        </td>

        {/* currency - read-only, always the active branch's */}
        <td style={{ width: '200px' }}>
          <input
            className="form-control"
            type="text"
            disabled
            value={branchCurrencyCode}
            style={{
              transform: 'translateY(-8px)'
            }}
          />
          {/* The hidden currencyInformationId input that used
              to sit here was never registered with RHF (no
              register()/Controller), so it fed nothing. The id
              travels in form state via buildEmptyDetailRow() /
              append() instead, which is what already reached
              the payload. */}
        </td>

        <td style={{ width: '100px' }}>
          <div
            className={
              'd-flex justify-content-center align-items-center gap-2'
            }
            style={{
              transform: 'translateY(-10px)'
            }}>
            <button
              type="button"
              className="bg-white"
              disabled={!canRemove}
              onClick={() => onRemove(index)}>
              <MdRemoveCircle
                style={{
                  fontSize: '30px',
                  color: canRemove ? 'red' : 'gray'
                }}
              />
            </button>

            <button
              type="button"
              className="bg-white"
              onClick={() => {
                onAppend();
              }}>
              <MdAddCircle
                style={{
                  width: '30px',
                  height: '30px',
                  color: 'green'
                }}
              />
            </button>
          </div>
        </td>
      </tr>
  );
});

export default RequisitionDetailRow;
