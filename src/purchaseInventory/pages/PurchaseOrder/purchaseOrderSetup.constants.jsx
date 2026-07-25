import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import amountFormatter from '../../../accounting/utils/other-text';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '../../../accounting/utils/commonFunc';

export const EMPTY_ITEM = {
  id: null,
  productId: '',
  description: '',
  quantity: 1,
  uomId: '',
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
  placeOfDelivery: '',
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

// Static — used by the VAT Status / AIT Status dropdowns on the Terms & Condition tab.
export const TAX_INCLUSION_OPTIONS = [
  { name: 'Included', value: 1 },
  { name: 'Excluded', value: 0 }
];

// Static — used by the Partial Delivery dropdown on the Terms & Condition tab.
export const PARTIAL_DELIVERY_OPTIONS = [
  { name: 'Allowed', value: 1 },
  { name: 'Not Allowed', value: 0 }
];

// Static — used by the Delivery Mode dropdown on the Terms & Condition tab.
// deliveryMode is a backend string field — value must stay a string, not a numeric id.
export const DELIVERY_MODE_OPTIONS = [
  { name: 'By Road', value: 'By Road' },
  { name: 'By Air', value: 'By Air' },
  { name: 'By Sea', value: 'By Sea' }
];

// Static — used by the Payment Mode dropdown on the Terms & Condition tab.
// paymentMode is a backend string field — value must stay a string, not a numeric id.
export const PAYMENT_MODE_OPTIONS = [
  { name: 'BEFTN', value: 'BEFTN' },
  { name: 'Cash', value: 'Cash' },
  { name: 'Cheque', value: 'Cheque' }
];

export const iconCenterStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%'
};

export const getHeaderFields = ({
  supplierOptions,
  currencyOptions,
  warehouseDropdownUrl
}) => [
  {
    label: 'Vendor Name',
    name: 'supplierId',
    type: 'searchableDropdown',
    options: supplierOptions,
    placeholder: 'Select Vendor',
    required: true
  },
  {
    label: 'Requisition No',
    name: 'requisitionNo',
    type: 'text',
    placeholder: 'Enter Requisition No'
  },
  {
    label: 'Place of Delivery',
    name: 'placeOfDeliveryId',
    type: 'searchableDropdown',
    asyncOptionsUrl: warehouseDropdownUrl,
    placeholder: 'Select Place of Delivery',
    required: true
  },
  {
    label: 'RFQ',
    name: 'rfqNo',
    type: 'text',
    placeholder: 'Enter RFQ No'
  },
  {
    label: 'Department',
    name: 'departmentId',
    type: 'dropdown',
    options: [],
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Department'
  },
  {
    label: 'Date Ordered',
    name: 'dateOrdered',
    type: 'datePicker',
    required: true
  },
  {
    label: 'Expected Arrival Date',
    name: 'expectedArrivalDate',
    type: 'datePicker'
  },
  {
    label: 'Cost Head',
    name: 'costHead',
    type: 'text',
    placeholder: 'Enter Cost Head'
  },
  {
    label: 'Currency',
    name: 'currencyId',
    type: 'searchableDropdown',
    options: currencyOptions,
    labelKey: 'displayLabel',
    valueKey: 'id',
    placeholder: 'Select Currency',
    required: true
  },
  {
    label: 'Budget Balance',
    name: 'budgetBalance',
    type: 'number',
    placeholder: 'Enter Budget Balance',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs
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

// Static — no dependency on any component-level state.
// Order/types match the "Terms & Condition for Local Purchase" reference layout.
export const termsFields = [
  { label: 'Delivery Days', name: 'terms.deliveryDays', type: 'text' },
  {
    label: 'Partial Delivery',
    name: 'terms.partialDelivery',
    type: 'dropdown',
    options: PARTIAL_DELIVERY_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Partial Delivery'
  },
  {
    label: 'Delivery Mode',
    name: 'terms.deliveryMode',
    type: 'dropdown',
    options: DELIVERY_MODE_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Delivery Mode'
  },
  {
    label: 'Contact Person (Plant)',
    name: 'terms.contactPersonPlant',
    type: 'text'
  },
  {
    label: 'Place of Delivery',
    name: 'terms.placeOfDelivery',
    type: 'text'
  },
  {
    label: 'Transport Cost',
    name: 'terms.transportCost',
    type: 'dropdown',
    options: TAX_INCLUSION_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Transport Cost'
  },
  {
    label: 'Payment Mode',
    name: 'terms.paymentMode',
    type: 'dropdown',
    options: PAYMENT_MODE_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Payment Mode',
    fullWidth: true
  },
  {
    label: 'Payment Term',
    name: 'terms.paymentTerm',
    type: 'textarea',
    fullWidth: true
  },
  {
    label: 'Work Completion Period',
    name: 'terms.workCompletionPeriod',
    type: 'text',
    fullWidth: true
  },
  {
    label: 'Scope of Service',
    name: 'terms.scopeOfService',
    type: 'textarea',
    fullWidth: true
  },
  {
    label: 'Service Location',
    name: 'terms.serviceLocation',
    type: 'text'
  },
  {
    label: 'VAT Status',
    name: 'terms.vatStatus',
    type: 'dropdown',
    options: TAX_INCLUSION_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select VAT Status'
  },
  {
    label: 'VAT %',
    name: 'terms.vatPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs
  },
  {
    label: 'VAT Amount',
    name: 'terms.vatAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs
  },
  {
    label: 'AIT Status',
    name: 'terms.aitStatus',
    type: 'dropdown',
    options: TAX_INCLUSION_OPTIONS,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select AIT Status'
  },
  {
    label: 'AIT %',
    name: 'terms.aitPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs
  },
  {
    label: 'AIT Amount',
    name: 'terms.aitAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs
  },
  {
    label: 'Guarantee / Warranty',
    name: 'terms.guaranteeWarranty',
    type: 'textarea'
  },
  {
    label: 'Liquidated Damages',
    name: 'terms.liquidatedDamages',
    type: 'textarea'
  },
  {
    label: 'Replacement Policy',
    name: 'terms.replacementPolicy',
    type: 'text'
  },
  {
    label: 'PO Cancellation Rights',
    name: 'terms.poCancellationRights',
    type: 'text',
    fullWidth: true
  },
  {
    label: 'Other Terms',
    name: 'terms.othersTerms',
    type: 'textarea',
    fullWidth: true
  }
];

export const getItemHeadings = ({
  control,
  errors,
  uomOptions,
  getRowIndex,
  getItemSubtotal
}) => [
  {
    label: 'Product',
    key: 'productId',
    style: { minWidth: '180px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.productId`}
        options={[]}
        placeholder="Select Product"
      />
    )
  },
  {
    label: 'Description',
    key: 'description',
    style: { minWidth: '160px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="text"
        name={`items.${getRowIndex(row)}.description`}
      />
    )
  },
  {
    label: 'Quantity',
    key: 'quantity',
    style: { minWidth: '100px' },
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
    style: { minWidth: '140px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="searchableDropdown"
        name={`items.${getRowIndex(row)}.uomId`}
        options={uomOptions}
        labelKey="name"
        valueKey="id"
        placeholder="Select"
      />
    )
  },
  {
    label: 'Unit Price',
    key: 'unitPrice',
    style: { minWidth: '110px' },
    render: (_value, row) => (
      <CommonInputFields
        control={control}
        errors={errors}
        type="number"
        name={`items.${getRowIndex(row)}.unitPrice`}
        placeholder="0.00"
        onKeyPress={allowOnlyNumber}
        onChangeCustom={handleDecimalInputs}
      />
    )
  },
  {
    label: 'Discount %',
    key: 'discountPercent',
    style: { minWidth: '100px' },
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
    render: (_value, row) =>
      amountFormatter(getItemSubtotal(getRowIndex(row)).discountAmount)
  },
  {
    label: 'Subtotal',
    key: 'subtotal',
    className: 'text-end',
    render: (_value, row) =>
      amountFormatter(getItemSubtotal(getRowIndex(row)).subtotal)
  }
];

export const getItemActionIcons = ({ append, remove, getRowIndex, fields }) => [
  {
    icon: (
      <span style={iconCenterStyle}>
        <MdAddCircle size={16} color="white" />
      </span>
    ),
    handler: () => append(EMPTY_ITEM),
    bgColor: 'btn-success',
    tooltip: 'Add'
  },
  {
    icon: (
      <span style={iconCenterStyle}>
        <MdRemoveCircle size={16} color="white" />
      </span>
    ),
    handler: (row) => remove(getRowIndex(row)),
    bgColor: 'btn-danger',
    tooltip: 'Remove',
    disableHandler: () => fields.length < 2
  }
];
