// --- third-party packages ---
import { useMemo } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import FilterSection from '@accounting/pages/reports/FilterComponents/FilterSection';
import { FULL_SECTION } from '@accounting/pages/reports/FilterComponents/reportFilterLayout';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';

// Field names are the CategoryWiseStock query keys (the API is case-insensitive).
const FILTER_KEYS = [
  'search',
  'warehouseId',
  'categoryId',
  'subCategoryId',
  'purpose',
  'productId',
  'uomId',
  'stockStatus',
  'movement',
  'itemType'
];

// Static: Trade = 1, Non-Trade = 2. Sent to the product dropdown as `purpose`.
const PURPOSE_OPTIONS = [
  { name: 'Trade', value: 1 },
  { name: 'Non-Trade', value: 2 }
];

const pickFilterValues = (values) =>
  Object.fromEntries(FILTER_KEYS.map((key) => [key, values?.[key] ?? null]));

/**
 * Filters of the Stock Report (StockReport/CategoryWiseStock). Own form rather
 * than CommonFilterFields, because two dropdowns depend on others: Sub Category
 * needs the category, Product needs the category and sub category.
 */
const StockSummaryFilter = ({ setFields, filtering = {} }) => {
  const { control, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: pickFilterValues(filtering)
  });

  const categoryId = watch('categoryId');
  const subCategoryId = watch('subCategoryId');
  const purpose = watch('purpose');

  const { data: locationRes } = useGET(
    API.STOCK_REPORT_LOCATION_DD,
    null,
    true
  );
  const { data: categoryRes } = useGET(
    API.STOCK_REPORT_CATEGORY_DD,
    null,
    true
  );
  const { data: subCategoryRes } = useGET(
    API.STOCK_REPORT_SUB_CATEGORY_DD,
    { categoryId },
    Boolean(categoryId)
  );
  // Category, sub category and purpose are all optional for the product list;
  // whichever is picked narrows it, and it loads even when none is.
  const { data: productRes } = useGET(
    API.STOCK_REPORT_PRODUCT_DD,
    withoutEmptyValues({ categoryId, subCategoryId, purpose }),
    true
  );
  const { data: statusRes } = useGET(
    API.STOCK_REPORT_STOCK_STATUS_DD,
    null,
    true
  );
  const { data: movementRes } = useGET(
    API.STOCK_REPORT_MOVEMENT_DD,
    null,
    true
  );
  const { data: itemTypeRes } = useGET(
    API.STOCK_REPORT_ITEM_TYPE_DD,
    null,
    true
  );
  // The Stock Report has no unit dropdown of its own; this is the module's UoM list.
  const { data: uomRes } = useGET(API.DROPDOWN_UOM, null, true);

  const sections = useMemo(
    () => [
      {
        name: 'selection',
        title: 'Stock Selection',
        ...FULL_SECTION,
        fields: [
          {
            name: 'search',
            label: 'Search',
            type: 'text',
            placeholder: 'Product name or SKU'
          },
          {
            name: 'warehouseId',
            label: 'Warehouse',
            options: locationRes?.data,
            labelKey: 'name',
            valueKey: 'id'
          },
          {
            name: 'categoryId',
            label: 'Category',
            options: categoryRes?.data,
            labelKey: 'name',
            valueKey: 'id',
            // A new category invalidates what hangs under it.
            onChangeHandler: () => {
              setValue('subCategoryId', null);
              setValue('productId', null);
            }
          },
          {
            name: 'subCategoryId',
            label: 'Sub Category',
            options: categoryId ? subCategoryRes?.data : [],
            labelKey: 'name',
            valueKey: 'id',
            disabled: !categoryId,
            onChangeHandler: () => setValue('productId', null)
          },
          {
            name: 'purpose',
            label: 'Purpose',
            options: PURPOSE_OPTIONS,
            labelKey: 'name',
            valueKey: 'value',
            // The product list is narrowed by purpose, so a picked one may no longer apply.
            onChangeHandler: () => setValue('productId', null)
          },
          {
            name: 'productId',
            label: 'Product',
            // Answers a bare array of { id, productName, sku, ... }.
            options: Array.isArray(productRes) ? productRes : productRes?.data,
            labelKey: 'productName',
            valueKey: 'id'
          },
          {
            name: 'uomId',
            label: 'Unit',
            options: uomRes?.data,
            labelKey: 'name',
            valueKey: 'id'
          }
        ]
      },
      {
        name: 'condition',
        title: 'Stock Condition',
        ...FULL_SECTION,
        fields: [
          {
            name: 'stockStatus',
            label: 'Stock Status',
            options: statusRes?.data,
            labelKey: 'name',
            valueKey: 'value'
          },
          {
            name: 'movement',
            label: 'Movement',
            options: movementRes?.data,
            labelKey: 'name',
            valueKey: 'value'
          },
          {
            name: 'itemType',
            label: 'Item Type',
            options: itemTypeRes?.data,
            labelKey: 'name',
            valueKey: 'value'
          }
        ]
      }
    ],
    [
      locationRes,
      categoryRes,
      subCategoryRes,
      productRes,
      statusRes,
      movementRes,
      itemTypeRes,
      uomRes,
      categoryId,
      setValue
    ]
  );

  const renderField = (field, section) => (
    <Col key={field.name} {...section.fieldCol}>
      <CommonInputFields
        control={control}
        errors={{}}
        floatingLabel
        noBottomMargin
        {...(field.type === 'text'
          ? field
          : {
              type: 'searchableDropdown',
              isClearable: true,
              optionMaxWidth: '300px',
              ...field,
              options: field.options ?? []
            })}
      />
    </Col>
  );

  const onSubmit = (data) => setFields(withoutEmptyValues(data));

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row>
        {sections.map((section) => (
          <FilterSection
            key={section.name}
            title={section.title}
            col={section.col}>
            {section.fields.map((field) => renderField(field, section))}
          </FilterSection>
        ))}
      </Row>

      <div className="d-flex align-items-center justify-content-center gap-3">
        <Button
          type="button"
          variant="danger"
          onClick={() => reset(pickFilterValues({}))}>
          {FORM_TEXTS.CLEAR}
        </Button>
        <Button type="submit" variant="success">
          Generate
        </Button>
      </div>
    </form>
  );
};

export default StockSummaryFilter;
