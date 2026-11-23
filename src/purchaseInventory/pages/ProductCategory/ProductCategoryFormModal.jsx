// --- third-party packages ---
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import useLazyGet from '@purchaseInventory/hooks/use-lazy-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import usePut from '@purchaseInventory/hooks/use-put.hook';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- local ---
import productCategoryManagementAddSchema from './productCategoryManagementAddSchema';
import {
  ACCOUNT_FIELD_NAMES,
  EMPTY_VALUES,
  FIELD_COL,
  getProductCategoryInfoFields
} from './productCategorySetup.constants';

const ProductCategoryFormModal = ({ show, mode, record, onClose, onSaved }) => {
  const isViewMode = mode === 'view';
  const isUpdating = mode === 'update' || mode === 'view';

  const { data: categoryDetailRes, isLoading: categoryDetailLoading } =
    useLazyGet(
      `${API.GET_PRODUCT_CATEGORY}/${record?.id}`,
      isUpdating ? record?.id : undefined
    );
  const categoryDetail = categoryDetailRes?.data ?? {};

  const {
    data: { data: parentCategoryOptions = [] } = {},
    isLoading: parentCategoriesLoading
  } = useGET(API.PRODUCT_CATEGORY_DROPDOWN, null, show);

  const {
    data: { data: costingMethodOptions = [] } = {},
    isLoading: costingMethodsLoading
  } = useGET(API.COSTING_METHOD_DROPDOWN, null, show);

  const {
    data: { data: inventoryValuationMethodOptions = [] } = {},
    isLoading: inventoryValuationMethodsLoading
  } = useGET(API.INVENTORY_VALUATION_METHOD_DROPDOWN, null, show);

  // GL account picker shared by all 4 account fields — fetched once, on the
  // accounting instance (cross-module, same pattern as AssetGroupCreate.jsx).
  const { data: { data: glCodeList = [] } = {}, isLoading: glAccountsLoading } =
    useAccountingGET(
      `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
      null,
      show
    );
  const glAccountOptions = glCodeList.map((item) => ({
    id: item?.id,
    name: `${item?.accName} (${item?.accountNo})`
  }));

  // A react-select can only render a LABEL for a value once its option list has
  // arrived - given just an id it matches nothing and the field paints blank, so
  // an update/view opened before the dropdowns resolve looks like it lost the
  // saved Parent Category, Costing Method and GL accounts. Hold the fields back
  // until every list, and the record itself, is in.
  //
  // ADD mode is deliberately not gated: nothing needs resolving there, so making
  // the user wait on five queries before typing a name would be a pointless delay.
  //
  // `isLoading`, not `isFetching`: isFetching also goes true for background
  // refetches, which would flash the skeleton back over a form mid-edit.
  const isHydrating =
    isUpdating &&
    (categoryDetailLoading ||
      parentCategoriesLoading ||
      costingMethodsLoading ||
      inventoryValuationMethodsLoading ||
      glAccountsLoading);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(productCategoryManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          categoryName: categoryDetail?.categoryName ?? '',
          parentCategoryId: categoryDetail?.parentCategoryId ?? null,
          costingMethod: categoryDetail?.costingMethod ?? '',
          inventoryValuationMethod:
            categoryDetail?.inventoryValuationMethod ?? '',
          incomeAccountId: categoryDetail?.incomeAccountId ?? null,
          expenseAccountId: categoryDetail?.expenseAccountId ?? null,
          stockAccountId: categoryDetail?.stockAccountId ?? null,
          stockVariationAccountId:
            categoryDetail?.stockVariationAccountId ?? null
        }
      : EMPTY_VALUES
  });

  // A Parent Category being selected is what makes this a CHILD: its four GL
  // accounts are inherited from the parent and resolved by the backend, so they
  // are neither editable nor required here.
  const isChild = Boolean(watch('parentCategoryId'));

  // Clear any accounts the user had already picked before choosing a parent -
  // otherwise those values would sit invisibly behind now-disabled fields and
  // still be submitted.
  //
  // Wired to the Parent Category dropdown's own onChangeHandler rather than an
  // effect on `isChild`, because onChangeHandler fires ONLY on real user
  // selection. An effect would also run on edit-mode hydration and wipe the
  // accounts loaded for an existing child before they could ever be seen.
  const handleParentCategoryChange = (option) => {
    if (!option?.id) return;
    ACCOUNT_FIELD_NAMES.forEach((fieldName) =>
      setValue(fieldName, null, { shouldDirty: true })
    );
  };

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (mode === 'update'
          ? 'Product category updated successfully'
          : 'Product category created successfully')
    );
    onSaved?.();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (mode === 'update'
          ? 'Failed to update product category'
          : 'Failed to create product category')
    );
  };

  const { mutate: addProductCategory, isLoading: addInProgress } = usePost(
    API.ADD_PRODUCT_CATEGORY,
    onSuccess,
    onError
  );

  const { mutate: updateProductCategory, isLoading: updateInProgress } = usePut(
    API.UPDATE_PRODUCT_CATEGORY,
    onSuccess,
    false,
    { onError }
  );

  const inProgress = addInProgress || updateInProgress;

  // id-key fields must never submit '' - either the selected id or null,
  // matching this codebase's API payload convention (see ProductFormModal.jsx).
  const toIdOrNull = (value) =>
    value === '' || value === undefined ? null : value;

  const onSubmit = (formData) => {
    const payload = {
      categoryName: formData.categoryName?.trim(),
      parentCategoryId: toIdOrNull(formData.parentCategoryId),
      costingMethod: Number(formData.costingMethod),
      inventoryValuationMethod: Number(formData.inventoryValuationMethod),
      // A child's accounts are the parent's, resolved backend-side - send null
      // rather than whatever the form happens to hold. handleParentCategoryChange
      // already clears them, so this is the belt to that braces: it makes the
      // payload correct from the data alone, independent of when the clearing
      // ran, and matches how the schema decides to require them.
      ...(isChild
        ? {
            incomeAccountId: null,
            expenseAccountId: null,
            stockAccountId: null,
            stockVariationAccountId: null
          }
        : {
            incomeAccountId: toIdOrNull(formData.incomeAccountId),
            expenseAccountId: toIdOrNull(formData.expenseAccountId),
            stockAccountId: toIdOrNull(formData.stockAccountId),
            stockVariationAccountId: toIdOrNull(
              formData.stockVariationAccountId
            )
          })
    };

    if (mode === 'update') {
      updateProductCategory({ id: record?.id, ...payload });
    } else {
      addProductCategory(payload);
    }
  };

  const productCategoryInfoFields = getProductCategoryInfoFields({
    parentCategoryOptions,
    costingMethodOptions,
    inventoryValuationMethodOptions,
    glAccountOptions,
    excludeCategoryId: record?.id,
    disabled: isViewMode,
    isChild,
    onParentCategoryChange: handleParentCategoryChange
  });

  const renderField = (field) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        // floatingLabel
        noBottomMargin
        {...field}
      />
    </div>
  );

  // Same segmented layout as WarehouseCreateOrModify.jsx (SectionTitle +
  // one "row g-3 mb-3" per segment) - Category Name/Parent Category stay
  // ungrouped (no title) exactly as before, the next 2 fields (Costing
  // Method, Inventory Valuation Method) go under "Inventory Valuation", and
  // the remaining 4 GL account fields go under "Account Properties".
  const [categoryFields, inventoryValuationFields, accountPropertyFields] = [
    productCategoryInfoFields.slice(0, 2),
    productCategoryInfoFields.slice(2, 4),
    productCategoryInfoFields.slice(4)
  ];

  const modalTitle = isViewMode
    ? 'Product Category Details'
    : mode === 'update'
      ? 'Update Product Category'
      : 'Add New Product Category';

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="lg"
      title={modalTitle}
      showCloseButton>
      <form onSubmit={handleSubmit(onSubmit)}>
        {isHydrating ? (
          <InputLoaderSkeleton count={8} lg={12} xl={12} />
        ) : (
          <fieldset disabled={isViewMode} className="border-0 p-0 m-0">
            <div className="row g-3 mb-3">
              {categoryFields.map(renderField)}
            </div>

            <SectionTitle>Inventory Valuation</SectionTitle>
            <div className="row g-3 my-3">
              {inventoryValuationFields.map(renderField)}
            </div>

            <SectionTitle>Account Properties</SectionTitle>
            <div className="row g-3 my-3">
              {accountPropertyFields.map(renderField)}
            </div>
          </fieldset>
        )}

        <div className="d-flex justify-content-end gap-3 pt-3 border-top">
          {isViewMode ? (
            <Button type="button" variant="outline-danger" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline-danger"
                onClick={onClose}
                disabled={inProgress}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="success"
                disabled={inProgress || isHydrating || !isDirty}>
                {mode === 'update' ? 'Update' : 'Save'}
              </Button>
            </>
          )}
        </div>
      </form>
    </CommonModal>
  );
};

export default ProductCategoryFormModal;
