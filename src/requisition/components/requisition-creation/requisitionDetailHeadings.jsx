// --- third-party packages ---
import { memo, useEffect } from 'react';
import { useFormState, useWatch } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber } from '@accounting/utils/commonFunc';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';

// --- local ---
import { formatGroupedAmountInput } from './requisitionAmountInput';

/**
 * Column definitions for the Requisition Details table, in the same
 * `CommonTable` headings shape Purchase Order uses (`getItemHeadings` in
 * purchaseOrderSetup.constants.jsx).
 *
 * Every cell is its OWN memo'd component rather than inline JSX in `render`.
 * That is what keeps typing cheap: `CommonInputFields` calls
 * `control.setError(name, null)` on every keystroke and RHF broadcasts that to
 * every `formState.errors` reader, and the old per-row component existed to
 * stop one character in one Item Description re-rendering the whole form. The
 * rules that keep it that way still apply, now per cell:
 *  - subscribe with `useWatch` to the cell's OWN fields only, never to the whole
 *    `requisitionDetails` array;
 *  - read errors with `useFormState({ name })` scoped to this row, never take an
 *    `errors` object as a prop (its identity changes every keystroke, which
 *    would defeat the memo);
 *  - every prop must be referentially stable across parent renders, so the
 *    callbacks are `useCallback`ed in the parent.
 */

const detailName = (index, field) => `requisitionDetails.${index}.${field}`;

// Scoped to this row: a keystroke in a sibling row's field does not reach it.
const useRowErrors = (control, index) =>
  useFormState({ control, name: `requisitionDetails.${index}` }).errors;

// `CommonInputFields` does a flat `errors?.[name]` lookup, which a dotted
// array path never matches, so the message is read out of the nested tree here.
function RowError({ errors, index, field }) {
  const message = errors?.requisitionDetails?.[index]?.[field]?.message;
  return message ? <div className="text-danger">{message}</div> : null;
}

const ItemDescriptionCell = memo(function ItemDescriptionCell({
  control,
  index
}) {
  const errors = useRowErrors(control, index);

  return (
    <>
      <CommonInputFields
        control={control}
        type={'text'}
        name={detailName(index, 'itemDescription')}
        errors={errors}
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="itemDescription" />
    </>
  );
});

// Form field `specification`; RequisitionCreateOrUpdate sends it in the payload
// as `itemSpecification`.
const SpecificationCell = memo(function SpecificationCell({ control, index }) {
  const errors = useRowErrors(control, index);

  return (
    <CommonInputFields
      control={control}
      type={'text'}
      name={detailName(index, 'specification')}
      errors={errors}
      noBottomMargin
    />
  );
});

const QuantityCell = memo(function QuantityCell({ control, index }) {
  const errors = useRowErrors(control, index);

  return (
    <>
      {/* Same control Purchase Order uses for its quantity cell: type
          'quantityStepper' with min 1. It brings +/- buttons, clamps on blur
          and writes a real Number into form state rather than the input's
          string, so the stepper sanitises input itself. */}
      <CommonInputFields
        control={control}
        type={'quantityStepper'}
        name={detailName(index, 'quantity')}
        errors={errors}
        min={1}
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="quantity" />
    </>
  );
});

const UnitCell = memo(function UnitCell({ control, index, unitOptions }) {
  const errors = useRowErrors(control, index);

  return (
    <>
      <CommonInputFields
        control={control}
        type={'dropdown'}
        name={detailName(index, 'unit')}
        errors={errors}
        options={unitOptions}
        dataLabel="name"
        dataValue="name"
        placeholder="Select"
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="unit" />
    </>
  );
});

const UnitPriceCell = memo(function UnitPriceCell({ control, index }) {
  const errors = useRowErrors(control, index);

  return (
    <>
      <CommonInputFields
        control={control}
        // 'text' + groupSeparatedAmount is the established pairing for a grouped
        // money input (EntryRow, Voucher365): a native number input rejects
        // "1,234.56" outright. groupSeparatedAmount adds the separators for
        // DISPLAY only and restores the caret across the reformat;
        // formatGroupedAmountInput keeps form state a plain numeric string.
        type={'text'}
        name={detailName(index, 'unitPrice')}
        errors={errors}
        groupSeparatedAmount
        style={{ textAlign: 'right', minHeight: '2.7rem' }}
        onKeyPress={allowOnlyNumber}
        onChangeCustom={formatGroupedAmountInput}
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="unitPrice" />
    </>
  );
});

const AmountCell = memo(function AmountCell({ control, index, setValue }) {
  const quantity = useWatch({ control, name: detailName(index, 'quantity') });
  const unitPrice = useWatch({ control, name: detailName(index, 'unitPrice') });
  const errors = useRowErrors(control, index);

  // parseAmountToNumber, not Number(): it yields 0 rather than NaN for an
  // unparseable value, and `NaN ?? 0` is still NaN.
  const amount =
    parseAmountToNumber(quantity ?? 0) * parseAmountToNumber(unitPrice ?? 0);

  /**
   * `amount` is written to form state from an EFFECT, not during render.
   *
   * Calling `setValue` while rendering notified the parent's own subscriber and
   * cost a second render pass per keystroke. The payload still needs the value
   * - both submit builders read `data.requisitionDetails` and the empty-row
   * filter tests `item?.amount !== 0` - so it has to live in form state, just
   * not written from render. Every row renders this cell, so the effect runs
   * for every row.
   */
  useEffect(() => {
    setValue(detailName(index, 'amount'), amount);
  }, [amount, index, setValue]);

  return (
    <>
      <CommonInputFields
        control={control}
        // Display-only (disabled, driven by the `value` prop), so this is the
        // grand-total treatment rather than groupSeparatedAmount: the consumer
        // `value` is spread AFTER the Controller's, so a formatted string wins
        // and 'text' is required for it to survive.
        type={'text'}
        name={detailName(index, 'amount')}
        errors={errors}
        disabled
        style={{ textAlign: 'right', minHeight: '2.7rem' }}
        value={amountFormatter(amount)}
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="amount" />
    </>
  );
});

const ActionCell = memo(function ActionCell({
  canRemove,
  index,
  onRemove,
  onAppend
}) {
  return (
    <div className="d-flex justify-content-center align-items-center gap-2">
      <button
        type="button"
        className="bg-white p-0"
        title="Remove"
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
        className="bg-white p-0"
        title="Add"
        onClick={() => onAppend()}>
        <MdAddCircle
          style={{
            width: '30px',
            height: '30px',
            color: 'green'
          }}
        />
      </button>
    </div>
  );
});

export const getRequisitionDetailHeadings = ({
  control,
  setValue,
  unitOptions,
  getRowIndex,
  canRemove,
  onRemove,
  onAppend
}) => [
  {
    label: 'Item Description *',
    key: 'itemDescription',
    style: { minWidth: '200px' },
    render: (_value, row) => (
      <ItemDescriptionCell control={control} index={getRowIndex(row)} />
    )
  },
  {
    label: 'Specification',
    key: 'specification',
    style: { minWidth: '140px' },
    render: (_value, row) => (
      <SpecificationCell control={control} index={getRowIndex(row)} />
    )
  },
  {
    label: 'Quantity *',
    key: 'quantity',
    style: { minWidth: '150px', maxWidth: '150px' },
    render: (_value, row) => (
      <QuantityCell control={control} index={getRowIndex(row)} />
    )
  },
  {
    label: 'Unit *',
    key: 'unit',
    style: { minWidth: '120px', maxWidth: '120px' },
    render: (_value, row) => (
      <UnitCell
        control={control}
        index={getRowIndex(row)}
        unitOptions={unitOptions}
      />
    )
  },
  {
    label: 'Unit Price *',
    key: 'unitPrice',
    style: { minWidth: '180px', maxWidth: '180px' },
    render: (_value, row) => (
      <UnitPriceCell control={control} index={getRowIndex(row)} />
    )
  },
  {
    label: 'Total Price',
    key: 'amount',
    style: { minWidth: '200px', maxWidth: '200px' },
    render: (_value, row) => (
      <AmountCell
        control={control}
        index={getRowIndex(row)}
        setValue={setValue}
      />
    )
  },
  {
    label: '',
    key: 'action',
    style: { width: '100px' },
    render: (_value, row) => (
      <ActionCell
        canRemove={canRemove}
        index={getRowIndex(row)}
        onRemove={onRemove}
        onAppend={onAppend}
      />
    )
  }
];
