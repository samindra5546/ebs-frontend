// --- third-party packages ---
import { Button } from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { allowOnlyNumber, handleDecimalInputs } from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  description: '',
  quantity: 1,
  uomId: '',
  uomName: '',
  unitPrice: '',
  discountPercent: ''
};

export const EMPTY_TERMS = {
  id: null,
  isTemplate: false,
  deliveryDays: '',
  partialDelivery: '',
  deliveryMode: '',
  contactPersonPlant: '',
  transportCost: '',
  paymentMode: '',
  paymentTerm: '',
  workCompletionPeriod: '',
  scopeOfService: '',
  serviceLocation: '',
  vatStatus: '',
  vatPercent: '',
  vatAmount: '',
  aitStatus: '',
  aitPercent: '',
  aitAmount: '',
  guaranteeWarranty: '',
  liquidatedDamages: '',
  replacementPolicy: '',
  poCancellationRights: '',
  othersTerms: ''
};

export const getHeaderFields = ({
  supplierOptions,
  currencyOptions,
  departmentOptions,
  budgetHeadOptions,
  placeOfDeliveryOptions,
  onPlaceOfDeliveryChange,
  onCostHeadChange,
  minExpectedArrivalDate
}) => [
  {
    label: 'Vendor Name',
    name: 'supplierId',
    type: 'searchableDropdown',
    options: supplierOptions,
    placeholder: 'Select Vendor',
    required: true,
    isClearable: true
  },
 
  {
    label: 'Requisition No',
    name: 'requisitionNo',
    type: 'text',
    placeholder: 'Enter Requisition No',
    maxLength: 255
  },
  {
    label: 'RFQ',
    name: 'rfqNo',
    type: 'text',
    placeholder: 'Enter RFQ No',
    maxLength: 255
  },
  {
    label: 'Department',
    name: 'departmentId',
    type: 'searchableDropdown',
    options: departmentOptions,
    dataLabel: 'name',
    dataValue: 'id',
    isClearable: true,
    placeholder: 'Select Department'
  },
  
  {
    label: 'Date of Order',
    name: 'dateOrdered',
    type: 'datePicker',
    required: true,
    max: new Date()
  },
  
  {
    label: 'Cost Head',
    name: 'costHeadId',
    type: 'searchableDropdown',
    options: budgetHeadOptions,
    labelKey: 'budgetHeadName',
    valueKey: 'budgetHeadId',
    placeholder: 'Select Cost Head',
    isClearable: true,
    onChangeHandler: onCostHeadChange,
    readOnly: !budgetHeadOptions?.length
  },
  {
    label: 'Budget Balance',
    name: 'budgetBalance',
    type: 'number',
    placeholder: 'Budget Balance',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    disabled: true
  },
  
  {
    label: 'Expected Arrival Date',
    name: 'expectedArrivalDate',
    type: 'datePicker',
    min: minExpectedArrivalDate
  },
  {
    label: 'Currency',
    name: 'currencyId',
    type: 'searchableDropdown',
    options: currencyOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    placeholder: 'Select Currency',
    required: true,
    isClearable: true
  },
   {
    label: 'Place of Delivery',
    name: 'placeOfDeliveryId',
    type: 'searchableDropdown',
    // Fetched by the page with purchase inventory's useGET (its base URL +
    // X-Department-Id); asyncOptionsUrl would go through accounting's hook.
    options: placeOfDeliveryOptions,
    placeholder: 'Select Place of Delivery',
    required: true,
        isClearable: true,

    onChangeHandler: onPlaceOfDeliveryChange
  },
  {
    label: 'Place of Delivery Code',
    name: 'placeOfDeliveryCode',
    type: 'text',
    disabled: true
  },
  {
    label: 'Delivery Address',
    name: 'deliveryAddress',
    type: 'text',
    placeholder: 'Enter Delivery Address',
    maxLength: 255
  },
  {
    label: 'Remarks',
    name: 'remarks',
    type: 'textarea',
    placeholder: 'Enter Remarks',
    maxLength: 255,
    fullWidth: true
  }
];

// Order/types match the "Terms & Condition for Local Purchase" reference layout.
export const getTermsFields = ({
  deliveryModeOptions = [],
  partialDeliveryOptions = [],
  paymentModeOptions = [],
  transportCostOptions = [],
  vatStatusOptions = [],
  aitStatusOptions = [],
  isVatExcluded = false,
  isAitExcluded = false
} = {}) => [
  {
    label: 'Delivery Days',
    name: 'terms.deliveryDays',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Partial Delivery',
    name: 'terms.partialDelivery',
    type: 'searchableDropdown',
    isClearable: true,
    options: partialDeliveryOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Partial Delivery',
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Delivery Mode',
    name: 'terms.deliveryMode',
    type: 'searchableDropdown',
    options: deliveryModeOptions,
    dataLabel: 'name',
    isClearable: true,
    dataValue: 'id',
    placeholder: 'Select Delivery Mode',
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Contact Person at the Plant',
    name: 'terms.contactPersonPlant',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Transport Cost',
    name: 'terms.transportCost',
    type: 'searchableDropdown',
    options: transportCostOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Transport Cost',
    isClearable: true,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Payment Mode',
    name: 'terms.paymentMode',
    type: 'searchableDropdown',
    options: paymentModeOptions,
    isClearable: true,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Payment Mode',
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Payment Term',
    name: 'terms.paymentTerm',
    type: 'textarea',
    fullWidth: true,
    maxLength: 255
  },
  {
    label: 'Work Completion Period',
    name: 'terms.workCompletionPeriod',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Scope of Service',
    name: 'terms.scopeOfService',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Service Location',
    name: 'terms.serviceLocation',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'VAT Status',
    name: 'terms.vatStatus',
    type: 'searchableDropdown',
    options: vatStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select VAT Status',
    isClearable: true,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'VAT %',
    name: 'terms.vatPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isVatExcluded,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'VAT Amount',
    name: 'terms.vatAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isVatExcluded,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'AIT Status',
    name: 'terms.aitStatus',
    type: 'searchableDropdown',
    options: aitStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select AIT Status',
    isClearable: true,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'AIT %',
    name: 'terms.aitPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isAitExcluded,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'AIT Amount',
    name: 'terms.aitAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isAitExcluded,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Replacement Policy',
    name: 'terms.replacementPolicy',
    type: 'textarea',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Guarantee / Warranty',
    name: 'terms.guaranteeWarranty',
    type: 'textarea',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Liquidated Damages (LD) clause',
    name: 'terms.liquidatedDamages',
    type: 'textarea',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'PO Cancellation Rights',
    name: 'terms.poCancellationRights',
    type: 'text',
    fullWidth: true,
    maxLength: 255
  },
  {
    label: 'Other Terms',
    name: 'terms.othersTerms',
    type: 'textarea',
    fullWidth: true,
    maxLength: 255
  }
];

export const getItemHeadings = ({
  control,
  errors,
  productOptions,
  productLoading,
  getRowIndex,
  getItemSubtotal,
  setValue,
  append,
  remove,
  fields,
  watchItems
}) => [
  {
    label: 'Product',
    key: 'productId',
    style: { minWidth: '180px' },
    render: (_value, row) => {
      const index = getRowIndex(row);

      // A product already picked in another row can't be picked again -
      // disable it in every other row's dropdown (still shown, just inert),
      // while leaving it selectable in the row it's currently chosen in.
      const selectedElsewhere = new Set(
        (watchItems ?? [])
          .filter((item, itemIndex) => itemIndex !== index && item?.productId)
          .map((item) => item.productId)
      );
      const rowProductOptions = productOptions.map((option) => ({
        ...option,
        disabled: selectedElsewhere.has(option?.id)
      }));

      return (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${index}.productId`}
          options={rowProductOptions}
          labelKey="productName"
          valueKey="id"
          placeholder="Select Product"
          required
          nestedData
          isClearable
          onChangeHandler={(option) => {
            setValue(`items.${index}.uomId`, option?.uomId ?? '');
            setValue(`items.${index}.uomName`, option?.uomName ?? '');
          }}
        />
      );
    }
  },
  {
    label: 'Description',
    key: 'description',
    style: { minWidth: '160px', maxWidth: '160px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.description`}
        maxLength={255}
      />
    )
  },
  {
    label: 'Quantity',
    key: 'quantity',
    style: { minWidth: '110px', maxWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="quantityStepper"
        name={`items.${getRowIndex(row)}.quantity`}
        min={1}
      />
    )
  },
  {
    label: 'UOM',
    key: 'uomName',
    style: { minWidth: '90px', maxWidth: '120px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.uomName`}
        disabled
      />
    )
  },
  {
    label: 'Unit Price',
    key: 'unitPrice',
    style: { minWidth: '85px', maxWidth: '95px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="number"
        name={`items.${getRowIndex(row)}.unitPrice`}
        placeholder="0.00"
        onKeyPress={allowOnlyNumber}
        onChangeCustom={handleDecimalInputs}
        required
        nestedData
      />
    )
  },
  {
    label: 'Discount %',
    key: 'discountPercent',
    style: { minWidth: '75px', maxWidth: '85px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="number"
        name={`items.${getRowIndex(row)}.discountPercent`}
        placeholder="0.00"
        onKeyPress={allowOnlyNumber}
        onChangeCustom={handleDecimalInputs}
      />
    )
  },
  {
    label: 'Discount Amt',
    key: 'discountAmount',
    className: 'text-end',
    style: { fontSize: '1rem' },
    render: (_value, row) =>
      amountFormatter(getItemSubtotal(getRowIndex(row)).discountAmount)
  },
  {
    label: 'Subtotal',
    key: 'subtotal',
    className: 'text-end',
    style: { fontSize: '1rem' },
    render: (_value, row) =>
      amountFormatter(getItemSubtotal(getRowIndex(row)).subtotal)
  },
  {
    label: 'Action',
    key: 'action',
    className: 'text-center',
    style: { minWidth: '5.5rem' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      const canRemove = fields.length > 1;

      // Can't have more rows than there are products to fill them with -
      // an empty row doesn't "use up" a product yet, so the row COUNT
      // itself (not just how many are already selected) has to be capped,
      // otherwise empty trailing rows can outnumber the available products
      // with no way to ever fill them in. While the product dropdown is
      // still loading, `productOptions` is empty too - don't block Add in
      // that window, only once it's genuinely confirmed to be empty.
      const canAdd = productLoading
        ? true
        : productOptions.length > 0 && fields.length < productOptions.length;

      return (
        <div className="d-flex gap-2 align-items-center justify-content-center">
          <Button
            type="button"
            className="p-0"
            variant="none"
            title="Add"
            disabled={!canAdd}
            onClick={() => canAdd && append(EMPTY_ITEM)}>
            <MdAddCircle size={28} style={{ color: canAdd ? 'green' : 'gray' }} />
          </Button>

          <Button
            type="button"
            className="p-0"
            variant="none"
            title="Remove"
            onClick={() => canRemove && remove(index)}>
            <MdRemoveCircle
              style={{
                width: '2rem',
                height: '2rem',
                color: canRemove ? 'red' : 'gray'
              }}
            />
          </Button>
        </div>
      );
    }
  }
];
