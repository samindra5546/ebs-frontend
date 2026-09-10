import { memo, useMemo } from 'react';
import { useWatch } from 'react-hook-form';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import amountFormatter from '@accounting/utils/other-text';

import { sumDetailAmounts } from './requisitionAmountInput';

/**
 * `totalAmount` has no validation rule (it is not in RequisitionSchema) and the
 * input is disabled, so there is no error to display - a stable empty object
 * keeps this component off the formState subscription entirely.
 */
const EMPTY_ERRORS = {};

/**
 * The Grand Total row, isolated so that recomputing the total re-renders ONLY
 * this row instead of the whole form.
 *
 * It is the one place that legitimately needs the whole array, so it is also
 * the only remaining `useWatch` on `requisitionDetails`. The parent used to
 * hold that subscription via `watch('requisitionDetails')`, which is what made
 * every keystroke in every row re-render the entire form.
 */
const RequisitionDetailsTotalRow = memo(function RequisitionDetailsTotalRow({
  control,
  rowCount,
  branchCurrencyCode
}) {
  /**
   * Watch the `amount` FIELDS, not the whole `requisitionDetails` array.
   *
   * Watching the array meant every keystroke in any row's Item Description
   * (or Unit, or anything else) re-rendered this row too, since the array
   * object changed. Naming just the amounts means it only recomputes when a
   * total actually can change. `rowCount` comes from the parent's
   * `fields.length`, which updates on add/remove, so the name list stays in
   * step with the rows on screen.
   */
  const amountNames = useMemo(
    () =>
      Array.from(
        { length: rowCount ?? 0 },
        (_, i) => `requisitionDetails.${i}.amount`
      ),
    [rowCount]
  );

  // `useWatch` with an empty name list would fall back to the whole form, so
  // short-circuit instead of handing it [].
  const amounts = useWatch({
    control,
    name: amountNames.length ? amountNames : 'requisitionDetails'
  });

  const total = amountNames.length
    ? sumDetailAmounts((amounts ?? []).map((amount) => ({ amount })))
    : 0;

  return (
      <tr className="item-center">
        {/*
          Column bookkeeping. The header declares 7 columns (SL, Item
          Description, Quantity, Unit, Unit Price, Total Price, Currency) while
          every body row renders 8 cells - the 8th is the unheadered +/- action
          cell. This row has to account for 8 as well:
            span 5 (SL..Unit Price) + amount (Total Price) + currency + spacer
          The leading span was 4, one short, so the amount rendered in the Unit
          Price column and the currency under Total Price - the whole row sat
          one column left of its headings. Pre-existing; carried over verbatim
          when this row was extracted out of RequisitionCreateOrUpdate.
        */}
        {/* total amount title */}
        <td colSpan={5} className="text-end">
          <p className="fs-4 fw-medium p-1">Grand Total:</p>
        </td>

        {/* total amount */}
        <td>
          <CommonInputFields
            errors={EMPTY_ERRORS}
            // 'text', NOT 'number': amountFormatter emits locale
            // group separators and a native number input silently
            // rejects "1,234.56" - it renders blank (verified in
            // Chromium). Same reason EntryRow/Voucher365 pair their
            // grouped amounts with type 'text'.
            type={'text'}
            name={`totalAmount`}
            control={control}
            disabled={true}
            // The 'text' branch of CommonInputFields sets its own
            // style BEFORE spreading consumer props, so this
            // replaces it outright - minHeight has to be restated
            // or the field shrinks, and 'number' was what used to
            // supply the right-alignment.
            style={{ textAlign: 'right', minHeight: '2.7rem' }}
            value={amountFormatter(total)}
          />
        </td>

        {/* total amount currency */}
        <td>
          <input
            className="form-control"
            type="text"
            disabled
            value={branchCurrencyCode}
            style={{
              transform: 'translateY(-8px)'
            }}
          />
        </td>

        {/* action column - unheadered in the thead, but present on every body
            row, so the total row needs it to stay in step. */}
        <td style={{ width: '100px' }} />
      </tr>
  );
});

export default RequisitionDetailsTotalRow;
