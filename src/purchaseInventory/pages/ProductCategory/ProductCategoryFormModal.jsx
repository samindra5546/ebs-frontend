import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import useGET from '@accounting/hooks/use-get.hook';
import useLazyGet from '@accounting/hooks/use-lazy-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import SectionTitle from '@/common/components/SectionTitle';

import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getProductCategoryInfoFields
} from './productCategorySetup.constants';
import productCategoryManagementAddSchema from './productCategoryManagementAddSchema';

const ProductCategoryFormModal = ({
  show,
  mode,
  record,
  onClose,
  onSaved
}) => {
  const isViewMode = mode === 'view';
  const isUpdating = mode === 'update' || mode === 'view';

  const { data: categoryDetailRes } = useLazyGet(
    `${API.GET_PRODUCT_CATEGORY}/${record?.id}`,
    isUpdating ? record?.id : undefined
  );
  const categoryDetail = categoryDetailRes?.data ?? {};

  const { data: { data: parentCategoryOptions = [] } = {} } = useGET(
    API.PRODUCT_CATEGORY_PATH_DROPDOWN,
    null,
    show
  );

  const { data: { data: costingMethodOptions = [] } = {} } = useGET(
    API.COSTING_METHOD_DROPDOWN,
    null,
    show
  );

  const { data: { data: inventoryValuationMethodOptions = [] } = {} } =
    useGET(API.INVENTORY_VALUATION_METHOD_DROPDOWN, null, show);

  // GL account picker shared by all 4 account fields — fetched once, on the
  // accounting instance (cross-module, same pattern as AssetGroupCreate.jsx).
  const { data: { data: glCodeList = [] } = {} } = useGET(
    `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
    null,
    show
  );
  const glAccountOptions = glCodeList.map((item) => ({
    id: item?.id,
    name: `${item?.accName} (${item?.accountNo})`
  }));

  const {
    control,
    handleSubmit,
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

  const { mutate: updateProductCategory, isLoading: updateInProgress } =
    usePut(API.UPDATE_PRODUCT_CATEGORY, onSuccess, false, { onError });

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
      incomeAccountId: toIdOrNull(formData.incomeAccountId),
      expenseAccountId: toIdOrNull(formData.expenseAccountId),
      stockAccountId: toIdOrNull(formData.stockAccountId),
      stockVariationAccountId: toIdOrNull(formData.stockVariationAccountId)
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
    disabled: isViewMode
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
                disabled={inProgress || !isDirty}>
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
