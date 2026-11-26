// --- third-party packages ---
import { useCallback } from 'react';
import { useWatch } from 'react-hook-form';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useProductSearch from '@requisition/hooks/useProductSearch';

const itemName = (index, field) => `items.${index}.${field}`;

/**
 * Product picker of a stock issue row: `autocomplete` fed by
 * `api/Product/Search` (useProductSearch), like the RFQ items table.
 *
 * A pick writes the product `id` to `productId`, the SKU to `itemCode` and the
 * product name to `description`. The search result carries no unit, so the UOM
 * comes from the page's product dropdown (`productOptions`, which has
 * `uomId` / `uomName`), matched on the picked id.
 *
 * Typing clears `productId` at once, so text typed but never picked fails the
 * "Product is required" rule instead of submitting a stale product.
 */
const StockIssueProductCell = ({
  control,
  index,
  errors,
  setValue,
  productOptions = [],
  disabled
}) => {
  const [productId, productSearch] = useWatch({
    control,
    name: [itemName(index, 'productId'), itemName(index, 'productSearch')]
  });
  const fromWarehouseId = useWatch({ control, name: 'fromWarehouseId' });
  const { options, isSearching } = useProductSearch(
    productSearch,
    fromWarehouseId
  );

  const rowErrors = errors?.items?.[index];
  const hasPickError = Boolean(rowErrors?.productId);

  const clearRowProduct = useCallback(() => {
    setValue(itemName(index, 'itemCode'), '');
    setValue(itemName(index, 'description'), '');
    setValue(itemName(index, 'uomId'), '');
    setValue(itemName(index, 'uomName'), '');
    setValue(itemName(index, 'productLabel'), '');
    setValue(itemName(index, 'availableQty'), '');
  }, [index, setValue]);

  const handleSearchTermChange = useCallback(
    (term) => {
      setValue(itemName(index, 'productSearch'), term);
      if (productId || hasPickError) {
        setValue(itemName(index, 'productId'), '', {
          shouldValidate: hasPickError
        });
      }
      if (!term?.trim()) clearRowProduct();
    },
    [index, productId, hasPickError, setValue, clearRowProduct]
  );

  const handleSelect = useCallback(
    (product) => {
      const unit = productOptions.find((option) => option?.id === product?.id);
      setValue(itemName(index, 'productSearch'), '');
      setValue(itemName(index, 'productId'), product?.id ?? '', {
        shouldValidate: hasPickError
      });
      setValue(itemName(index, 'itemCode'), product?.sku ?? '');
      setValue(itemName(index, 'description'), product?.productName ?? '');
      setValue(itemName(index, 'uomId'), unit?.uomId ?? '');
      setValue(itemName(index, 'uomName'), unit?.uomName ?? '');
      setValue(itemName(index, 'availableQty'), product?.availableQty ?? '');
    },
    [index, hasPickError, setValue, productOptions]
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

export default StockIssueProductCell;
