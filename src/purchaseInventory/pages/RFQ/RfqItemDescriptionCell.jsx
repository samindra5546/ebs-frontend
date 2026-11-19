// --- third-party packages ---
import { useCallback } from 'react';
import { useWatch } from 'react-hook-form';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- other modules ---
import useProductSearch from '@requisition/hooks/useProductSearch';

const itemName = (index, field) => `items.${index}.${field}`;

/**
 * Item Description = the product picker, the same control and search as the
 * requisition-creation table: `autocomplete` fed by `api/Product/Search`
 * (useProductSearch). The box shows `productLabel`, "Name (sku)"; a pick writes
 * the bare product name to `description` and the product `id` to `productId`,
 * which are what the RFQ payload sends.
 *
 * What is on screen and what is sent always agree: typing clears `productId`
 * at once, so text typed but never picked fails validation, and emptying the
 * box empties `description` too.
 */
const RfqItemDescriptionCell = ({
  control,
  index,
  errors,
  setValue,
  disabled
}) => {
  const [productId, productSearch] = useWatch({
    control,
    name: [itemName(index, 'productId'), itemName(index, 'productSearch')]
  });
  const { options, isSearching } = useProductSearch(productSearch);

  const rowErrors = errors?.items?.[index];
  const hasPickError = Boolean(rowErrors?.productId);

  const handleSearchTermChange = useCallback(
    (term) => {
      setValue(itemName(index, 'productSearch'), term);
      if (productId || hasPickError) {
        setValue(itemName(index, 'productId'), '', {
          shouldValidate: hasPickError
        });
      }
      if (!term?.trim()) {
        setValue(itemName(index, 'description'), '');
        setValue(itemName(index, 'productLabel'), '');
      }
    },
    [index, productId, hasPickError, setValue]
  );

  const handleSelect = useCallback(
    (product) => {
      setValue(itemName(index, 'productSearch'), '');
      setValue(itemName(index, 'description'), product?.productName ?? '');
      // Specification comes from the product's own `description`.
      setValue(itemName(index, 'specification'), product?.description ?? '');
      setValue(itemName(index, 'productId'), product?.id ?? '', {
        shouldValidate: hasPickError
      });
    },
    [index, hasPickError, setValue]
  );

  const message = rowErrors?.productId?.message;

  return (
    <>
      <CommonInputFields
        control={control}
        type="autocomplete"
        name={itemName(index, 'productLabel')}
        errors={{}}
        options={options}
        dataLabel="displayName"
        dataValue="displayName"
        placeholder="Search product"
        getSelectedValue={handleSelect}
        onSearchTermChange={handleSearchTermChange}
        isSearchingOptions={isSearching}
        selectSingleOptionOnEnter
        disabled={disabled}
        noBottomMargin
      />
      {message ? <div className="text-danger">{message}</div> : null}
    </>
  );
};

export default RfqItemDescriptionCell;
