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
  aitStatus: '',
  aitPercent: '',
  guaranteeWarranty: '',
  liquidatedDamages: '',
  replacementPolicy: '',
  poCancellationRights: '',
  othersTerms: '',
  offerValidity: '',
  transportMode: '',
  transportCostAmount: '',
  deliveryChargeStatus: '',
  deliveryCharge: ''
};

export const TERMS_TEXT_KEYS = [
  'deliveryDays',
  'contactPersonPlant',
  'paymentTerm',
  'workCompletionPeriod',
  'scopeOfService',
  'serviceLocation',
  'guaranteeWarranty',
  'liquidatedDamages',
  'replacementPolicy',
  'poCancellationRights',
  'othersTerms',
  'offerValidity',
  'transportMode'
];

export const TERMS_ENUM_KEYS = [
  'partialDelivery',
  'deliveryMode',
  'transportCost',
  'paymentMode',
  'vatStatus',
  'aitStatus',
  'deliveryChargeStatus'
];

export const TERMS_NUMBER_KEYS = [
  'vatPercent',
  'aitPercent',
  'transportCostAmount',
  'deliveryCharge'
];

export const getHeaderFields = ({
  supplierOptions,
  csOptions,
  requisitionOptions,
  currencyOptions,
  departmentOptions,
  budgetHeadOptions,
  placeOfDeliveryDropdownUrl,
  onSupplierChange,
  onRequisitionChange,
  onPlaceOfDeliveryChange,
  onCostHeadChange,
  minExpectedArrivalDate,
  hasSupplier
}) => [
  {
    label: 'PO No',
    name: 'poNo',
    type: 'text',
    placeholder: 'System Generated Code',
    disabled: true
  },
  {
    label: 'PO Date',
    name: 'dateOrdered',
    type: 'datePicker',
    required: true,
    max: new Date()
  },
  {
    label: 'Supplier',
    name: 'supplierId',
    type: 'searchableDropdown',
    options: supplierOptions,
    placeholder: 'Select Supplier',
    required: true,
    isClearable: true,
    onChangeHandler: onSupplierChange
  },
  {
    label: 'Contact Person',
    name: 'contactPerson',
    type: 'text',
    placeholder: 'Enter Contact Person',
    maxLength: 200
  },
  {
    label: 'CS Code',
    name: 'csId',
    type: 'searchableDropdown',
    options: csOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    placeholder: hasSupplier ? 'No approved CS (optional)' : 'Select Supplier first',
    isClearable: true,
    disabled: !hasSupplier
  },
  {
    label: 'RFQ No',
    name: 'rfqNo',
    type: 'text',
    placeholder: 'Enter RFQ No',
    maxLength: 255
  },
  {
    label: 'Requisition No',
    name: 'requisitionNo',
    type: 'searchableDropdown',
    options: requisitionOptions,
    labelKey: 'code',
    valueKey: 'code',
    placeholder: 'Select Requisition',
    isClearable: true,
    onChangeHandler: onRequisitionChange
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
    label: 'Delivery Location',
    name: 'placeOfDeliveryId',
    type: 'searchableDropdown',
    asyncOptionsUrl: placeOfDeliveryDropdownUrl,
    placeholder: 'Select Delivery Location',
    required: true,
    isClearable: true,
    onChangeHandler: onPlaceOfDeliveryChange
  },
  {
    label: 'Delivery Location Code',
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
    label: 'Expected Arrival Date',
    name: 'expectedArrivalDate',
    type: 'datePicker',
    required: true,
    min: minExpectedArrivalDate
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
  }
];

export const getTermsFields = ({
  deliveryModeOptions = [],
  partialDeliveryOptions = [],
  paymentModeOptions = [],
  transportCostOptions = [],
  vatStatusOptions = [],
  aitStatusOptions = []
} = {}) => [
  {
    label: 'Payment Terms',
    name: 'terms.paymentTerm',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'Delivery Time',
    name: 'terms.deliveryDays',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'Warranty',
    name: 'terms.guaranteeWarranty',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6'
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
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'Transport Mode',
    name: 'terms.transportMode',
    type: 'text',
    maxLength: 100,
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'Offer Validity',
    name: 'terms.offerValidity',
    type: 'text',
    maxLength: 100,
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'AIT',
    name: 'terms.aitStatus',
    type: 'searchableDropdown',
    options: aitStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select AIT Status',
    isClearable: true,
    colClassName: 'col-12 col-md-6'
  },
  {
    label: 'VAT',
    name: 'terms.vatStatus',
    type: 'searchableDropdown',
    options: vatStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select VAT Status',
    isClearable: true,
    colClassName: 'col-12 col-md-6'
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
    label: 'Contact Person at the Plant',
    name: 'terms.contactPersonPlant',
    type: 'text',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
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
    label: 'Replacement Policy',
    name: 'terms.replacementPolicy',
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
    type: 'textarea',
    maxLength: 255,
    colClassName: 'col-12 col-md-6 col-lg-4'
  },
  {
    label: 'Other Conditions',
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
  uomOptions,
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
    label: 'Item Code',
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
          labelKey="displayLabel"
          valueKey="id"
          placeholder="Select Item"
          required
          nestedData
          isClearable
          onChangeHandler={(option) => {
            setValue(`items.${index}.uomId`, option?.uomId ?? '');
            setValue(`items.${index}.uomName`, option?.uomName ?? '');
            setValue(`items.${index}.description`, option?.productName ?? '');
          }}
        />
      );
    }
  },
  {
    label: 'Item Description',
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
    key: 'uomId',
    style: { minWidth: '110px', maxWidth: '140px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.uomId`}
        options={uomOptions}
        labelKey="name"
        valueKey="id"
        placeholder="UOM"
        nestedData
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
