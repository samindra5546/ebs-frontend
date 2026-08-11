import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import SectionTitle from '@/common/components/SectionTitle';
import useGET from '@accounting/hooks/use-get.hook';
import useLazyGet from '@accounting/hooks/use-lazy-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import {
  EMPTY_VALUES,
  FIELD_COL,
  getProductBasicFields,
  getProductFlagFields,
  getProductPricingFields,
  getProductSerialFields
} from './productSetup.constants';

/**
 * Numeric payload fields, or null when there is nothing usable.
 *
 * `Number()` alone is not enough: the optional numeric fields reach `onSubmit`
 * as `undefined` (yup's `emptyToUndefined` transform on an untouched input),
 * and `Number(undefined)` is `NaN` — which `?? 0` does NOT catch, since `??`
 * only tests null/undefined. NaN then serialises to `null` in the request body.
 * `Number.isFinite` closes that, and rejects Infinity for good measure.
 */
const toNumberOrNull = (value) => {
  if (value === '' || value === undefined || value === null) return null;

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const toIdOrNull = (value) =>
  value === '' || value === undefined ? null : value;
import productManagementAddSchema from './productManagementAddSchema';

const SECTION_TITLE_STYLE = {
  marginBottom: '0.5rem',
  paddingBottom: '0.25rem'
};

const ProductFormModal = ({ show, mode, record, onClose, onSaved }) => {
  const isViewMode = mode === 'view';
  const isUpdating = mode === 'update' || mode === 'view';

  const { data: productDetailRes } = useLazyGet(
    `${API.GET_PRODUCT}/${record?.id}`,
    isUpdating ? record?.id : undefined
  );
  const productDetail = productDetailRes?.data ?? {};

  const { data: { data: categoryOptions = [] } = {} } = useGET(
    API.PRODUCT_CATEGORY_DROPDOWN,
    null,
    show
  );

  const { data: { data: uomOptions = [] } = {} } = useGET(
    API.DROPDOWN_UOM,
    null,
    show
  );

  // uomName travels alongside uomId in the submit payload — captured from
  // the dropdown selection rather than typed, same convention as
  // WarehouseFormModal's selectedBranch -> branchName derivation.
  const [selectedUomName, setSelectedUomName] = useState('');
  const handleUomChange = (option) => setSelectedUomName(option?.name ?? '');

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(productManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values: isUpdating
      ? {
          productName: productDetail?.productName ?? '',
          sku: productDetail?.sku ?? '',
          description: productDetail?.description ?? '',
          categoryId: productDetail?.categoryId ?? '',
          imageUrl: productDetail?.imageUrl ?? '',
          uomId: productDetail?.uomId ?? '',
          basePrice: productDetail?.basePrice ?? '',
          salePrice: productDetail?.salePrice ?? '',
          minOrderQty: productDetail?.minOrderQty ?? '',
          maxOrderQty: productDetail?.maxOrderQty ?? '',
          reorderQty: productDetail?.reorderQty ?? '',
          serialPrefix: productDetail?.serialPrefix ?? '',
          serialLength: productDetail?.serialLength ?? '',
          serialStartFrom: productDetail?.serialStartFrom ?? '',
          isRawMaterial: !!productDetail?.isRawMaterial,
          isFinishedGoods: !!productDetail?.isFinishedGoods,
          isAsset: !!productDetail?.isAsset,
          availableInSo: !!productDetail?.availableInSo,
          availableInPo: !!productDetail?.availableInPo
        }
      : EMPTY_VALUES
  });

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (mode === 'update'
          ? 'Product updated successfully'
          : 'Product created successfully')
    );
    onSaved?.();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (mode === 'update'
          ? 'Failed to update product'
          : 'Failed to create product')
    );
  };

  const { mutate: addProduct, isLoading: addInProgress } = usePost(
    API.ADD_PRODUCT,
    onSuccess,
    onError
  );

  const { mutate: updateProduct, isLoading: updateInProgress } = usePut(
    API.UPDATE_PRODUCT,
    onSuccess,
    false,
    { onError }
  );

  const inProgress = addInProgress || updateInProgress;

  const onSubmit = (formData) => {
    const payload = {
      productName: formData.productName?.trim(),
      sku: formData.sku?.trim(),
      description: formData.description?.trim() ?? '',
      categoryId: toIdOrNull(formData.categoryId),
      imageUrl: formData.imageUrl?.trim() ?? '',
      uomId: toIdOrNull(formData.uomId),
      uomName: selectedUomName || productDetail?.uomName || '',
      // Every numeric field here is optional, so each needs the `?? 0` floor.
      basePrice: toNumberOrNull(formData.basePrice) ?? 0,
      salePrice: toNumberOrNull(formData.salePrice) ?? 0,
      minOrderQty: toNumberOrNull(formData.minOrderQty) ?? 0,
      maxOrderQty: toNumberOrNull(formData.maxOrderQty) ?? 0,
      reorderQty: toNumberOrNull(formData.reorderQty) ?? 0,
      serialPrefix: formData.serialPrefix?.trim() ?? '',
      serialLength: toNumberOrNull(formData.serialLength) ?? 0,
      serialStartFrom: toNumberOrNull(formData.serialStartFrom) ?? 0,
      isRawMaterial: !!formData.isRawMaterial,
      isFinishedGoods: !!formData.isFinishedGoods,
      isAsset: !!formData.isAsset,
      availableInSo: !!formData.availableInSo,
      availableInPo: !!formData.availableInPo
    };

    if (mode === 'update') {
      updateProduct({ id: record?.id, ...payload });
    } else {
      addProduct(payload);
    }
  };

  const productBasicFields = getProductBasicFields({
    categoryOptions,
    uomOptions,
    onUomChange: handleUomChange,
    disabled: isViewMode
  });

  const productPricingFields = getProductPricingFields({
    disabled: isViewMode
  });

  const productSerialFields = getProductSerialFields({ disabled: isViewMode });

  const productFlagFields = getProductFlagFields({ disabled: isViewMode });

  const renderField = (field) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        floatingLabel
        noBottomMargin
        {...field}
      />
    </div>
  );

  const renderFlagField = (field) => (
    <div className="d-flex align-items-center" key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        noBottomMargin
        type="checkbox"
        {...field}
      />
    </div>
  );

  const modalTitle = isViewMode
    ? 'Product Details'
    : mode === 'update'
      ? 'Update Product'
      : 'Add New Product';

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title={modalTitle}
      showCloseButton>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={isViewMode} className="border-0 p-0 m-0">
          <SectionTitle style={SECTION_TITLE_STYLE}>
            Basic Information
          </SectionTitle>
          <div className="row g-2 mb-2">
            {productBasicFields.map(renderField)}

            <div className="col-12 col-lg-6">
              <CommonInputFields
                control={control}
                errors={errors}
                floatingLabel
                noBottomMargin
                label="Description"
                name="description"
                type="textarea"
                placeholder="Enter Description"
                rows={2}
              />
            </div>
          </div>

          <SectionTitle style={SECTION_TITLE_STYLE}>
            Pricing &amp; Quantity
          </SectionTitle>
          <div className="row g-2 mb-2">
            {productPricingFields.map(renderField)}
          </div>

          <SectionTitle style={SECTION_TITLE_STYLE}>
            Product Serial
          </SectionTitle>
          <div className="row g-2 mb-2">
            {productSerialFields.map(renderField)}
          </div>

          <SectionTitle style={SECTION_TITLE_STYLE}>Product Type</SectionTitle>
          <div className="d-flex flex-wrap gap-3">
            {productFlagFields.map(renderFlagField)}
          </div>
        </fieldset>

        <div className="d-flex justify-content-end gap-2 pt-2 mt-2 border-top">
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

export default ProductFormModal;
