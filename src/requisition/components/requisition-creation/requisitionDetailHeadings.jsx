// --- third-party packages ---
import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { useFormState, useWatch } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- @requisition module ---
import useProductSearch from '@requisition/hooks/useProductSearch';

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

/**
 * Item Description = the product picker: the same `autocomplete` control the
 * GL account fields use, fed by `api/Product/Search` on the accounting
 * service (useProductSearch). The control shows and stores `productLabel`,
 * "Name (sku)", so the sku stays visible after a pick; the pick itself writes
 * the bare `productName` to `itemDescription` and the `id` to `productId`,
 * which are what is sent. Field roles: @requisition/utils/requisitionProduct.
 *
 * Enter never submits the form from here: with one result on offer it picks
 * it, even when pressed before the results have arrived.
 *
 * What is on screen and what is sent always agree:
 *  - typing clears `productId` at once, so an id never outlives the text it
 *    was picked with, and text typed but never picked fails the schema
 *    ("Select a product from the list");
 *  - emptying the box empties `itemDescription` too, so "Item Description is
 *    required" applies.
 * A saved row without a product (older requisitions) stays valid until its
 * text is changed.
 */
const ItemDescriptionCell = memo(function ItemDescriptionCell({
  control,
  index,
  setValue
}) {
  const errors = useRowErrors(control, index);
  const [productId, productSearch] = useWatch({
    control,
    name: [detailName(index, 'productId'), detailName(index, 'productSearch')]
  });
  const { options, isSearching } = useProductSearch(productSearch);

  // Every write below is a bare setValue, which does not re-validate, so each
  // re-validates only to CLEAR a message already on screen; before the first
  // submit nothing is validated on change, and that stays so.
  const rowErrors = errors?.requisitionDetails?.[index];
  const hasPickError = Boolean(rowErrors?.productId);
  const hasDescriptionError = Boolean(rowErrors?.itemDescription);

  const handleSearchTermChange = useCallback(
    (term) => {
      setValue(detailName(index, 'productSearch'), term);
      if (productId || hasPickError) {
        setValue(detailName(index, 'productId'), null, {
          shouldValidate: hasPickError
        });
      }
      // Emptied: no item left. No-op on the input itself - the control
      // re-syncs only when its value differs from what is typed, and both
      // are empty by now.
      if (!term?.trim()) {
        setValue(detailName(index, 'itemDescription'), '');
        setValue(detailName(index, 'productLabel'), '');
      }
    },
    [index, productId, hasPickError, setValue]
  );

  // `productSearch` is cleared first, so the validations that follow see the
  // finished pick. `product` is the picked option from toProductOptions.
  const handleSelect = useCallback(
    (product) => {
      setValue(detailName(index, 'productSearch'), '');
      setValue(
        detailName(index, 'itemDescription'),
        product?.productName ?? '',
        {
          shouldValidate: hasDescriptionError
        }
      );
      setValue(detailName(index, 'productId'), product?.id ?? null, {
        shouldValidate: hasPickError
      });
    },
    [index, hasDescriptionError, hasPickError, setValue]
  );

  // One message at a time: typed-but-not-picked text would otherwise also
  // read as "required".
  const message =
    rowErrors?.productId?.message ?? rowErrors?.itemDescription?.message;

  return (
    <>
      <CommonInputFields
        control={control}
        type={'autocomplete'}
        name={detailName(index, 'productLabel')}
        errors={errors}
        options={options}
        dataLabel="displayName"
        dataValue="displayName"
        placeholder="Search product"
        getSelectedValue={handleSelect}
        onSearchTermChange={handleSearchTermChange}
        isSearchingOptions={isSearching}
        selectSingleOptionOnEnter
        noBottomMargin
      />
      {message ? <div className="text-danger">{message}</div> : null}
    </>
  );
});

// Form field `specification`; RequisitionCreateOrUpdate sends it in the payload
// under the same name.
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

/**
 * Options are purchase inventory's UoM list; the row stores the unit NAME.
 * A saved row whose unit is not in that list (units chosen from the
 * requisition service's old DropdownForUnit) gets it appended as an extra
 * option: otherwise the control shows "Select" while that unit is still in
 * the form and goes out on Update.
 */
const UnitCell = memo(function UnitCell({ control, index, unitOptions }) {
  const errors = useRowErrors(control, index);
  const unit = useWatch({ control, name: detailName(index, 'unit') });

  const options = useMemo(() => {
    const list = unitOptions ?? [];
    if (!unit || list.some((option) => option?.name === unit)) return list;
    return [...list, { id: unit, name: unit }];
  }, [unitOptions, unit]);

  return (
    <>
      <CommonInputFields
        control={control}
        type={'dropdown'}
        name={detailName(index, 'unit')}
        errors={errors}
        options={options}
        dataLabel="name"
        dataValue="name"
        placeholder="Select"
        noBottomMargin
      />
      <RowError errors={errors} index={index} field="unit" />
    </>
  );
});

/**
 * `isRequired` is false on a Stock requisition. Switching the type changes the
 * rule but re-validates nothing by itself (only the type field is), so a
 * "Unit Price is required" left from a failed save would outlive it. When the
 * rule flips and THIS cell shows a message, it is re-checked - which clears
 * it when it no longer applies. Never re-checked without a message on screen,
 * so switching back to a priced type does not raise a new one before Save.
 */
const UnitPriceCell = memo(function UnitPriceCell({
  control,
  index,
  isRequired,
  trigger
}) {
  const errors = useRowErrors(control, index);
  const hasError = Boolean(errors?.requisitionDetails?.[index]?.unitPrice);

  const lastIsRequired = useRef(isRequired);
  useEffect(() => {
    if (lastIsRequired.current === isRequired) return;
    lastIsRequired.current = isRequired;
    if (hasError) trigger(detailName(index, 'unitPrice'));
  }, [isRequired, hasError, index, trigger]);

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

/**
 * `-` on every row, `+` on the LAST row only - the voucher entry table's
 * design (EntryRow.jsx), copied rather than shared because that cell is wired
 * into the voucher's own row component.
 */
const ActionCell = memo(function ActionCell({
  canRemove,
  isLastRow,
  index,
  onRemove,
  onAppend
}) {
  return (
    <div
      className="text-center d-flex align-items-center justify-content-center"
      style={{ minWidth: '4.5rem' }}>
      {/* aria-disabled, not `disabled`: a truly disabled button drops out of
          the tab order, so WHERE Tab lands would change with row count. */}
      <Button
        type="button"
        className="p-0 m-0"
        variant="none"
        aria-disabled={!canRemove}
        aria-label="Remove row"
        title="Remove row"
        onClick={() => canRemove && onRemove(index)}>
        <MdRemoveCircle
          style={{
            fontSize: '25px',
            color: canRemove ? 'red' : 'gray',
            cursor: canRemove ? 'pointer' : 'not-allowed'
          }}
        />
      </Button>

      {/* Other rows get a same-width spacer so `-` stays aligned down the
          column; an aria-hidden span adds no tab stop. */}
      {isLastRow ? (
        <Button
          type="button"
          className="p-0 m-0 ms-1"
          variant="none"
          aria-label="Add row"
          title="Add row"
          onClick={() => onAppend()}>
          <MdAddCircle
            style={{ fontSize: '25px', color: 'green', cursor: 'pointer' }}
          />
        </Button>
      ) : (
        <span
          aria-hidden="true"
          style={{ display: 'inline-block', width: '25px' }}
          className="ms-1"
        />
      )}
    </div>
  );
});

export const getRequisitionDetailHeadings = ({
  control,
  setValue,
  trigger,
  // false on a Stock requisition - see isStockRequisitionType.
  isUnitPriceRequired,
  unitOptions,
  getRowIndex,
  rowCount,
  canRemove,
  onRemove,
  onAppend
}) => [
  {
    label: 'Item Description *',
    key: 'itemDescription',
    style: { minWidth: '240px' },
    render: (_value, row) => (
      <ItemDescriptionCell
        control={control}
        index={getRowIndex(row)}
        setValue={setValue}
      />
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
    label: isUnitPriceRequired ? 'Unit Price *' : 'Unit Price',
    key: 'unitPrice',
    style: { minWidth: '180px', maxWidth: '180px' },
    render: (_value, row) => (
      <UnitPriceCell
        control={control}
        index={getRowIndex(row)}
        isRequired={isUnitPriceRequired}
        trigger={trigger}
      />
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
    render: (_value, row) => {
      const index = getRowIndex(row);
      return (
        <ActionCell
          canRemove={canRemove}
          isLastRow={index === rowCount - 1}
          index={index}
          onRemove={onRemove}
          onAppend={onAppend}
        />
      );
    }
  }
];
