import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

import CommonInputFields from '@accounting/components/common/CommonInputFields';
import amountFormatter from '@accounting/utils/other-text';
import { allowOnlyNumber, handleDecimalInputs } from '@accounting/utils/commonFunc';
import { is } from 'date-fns/locale';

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
  departmentOptions,
  budgetHeadOptions,
  placeOfDeliveryDropdownUrl,
  onPlaceOfDeliveryChange,
  onCostHeadChange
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
    label: 'Place of Delivery',
    name: 'placeOfDeliveryId',
    type: 'searchableDropdown',
    asyncOptionsUrl: placeOfDeliveryDropdownUrl,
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
    label: 'Expected Arrival Date',
    name: 'expectedArrivalDate',
    type: 'datePicker'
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
    label: 'Budget Balance',
    name: 'budgetBalance',
    type: 'number',
    placeholder: 'Budget Balance',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    disabled: true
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
    maxLength: 255
  },
  {
    label: 'Partial Delivery',
    name: 'terms.partialDelivery',
    type: 'dropdown',
    options: partialDeliveryOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Partial Delivery'
  },
  {
    label: 'Delivery Mode',
    name: 'terms.deliveryMode',
    type: 'dropdown',
    options: deliveryModeOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Delivery Mode'
  },
  {
    label: 'Contact Person at the Plant',
    name: 'terms.contactPersonPlant',
    type: 'text',
    maxLength: 255
  },
  {
    label: 'Place of Delivery',
    name: 'terms.placeOfDelivery',
    type: 'text',
    maxLength: 255
  },
  {
    label: 'Transport Cost',
    name: 'terms.transportCost',
    type: 'dropdown',
    options: transportCostOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Transport Cost'
  },
  {
    label: 'Payment Mode',
    name: 'terms.paymentMode',
    type: 'dropdown',
    options: paymentModeOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select Payment Mode',
    fullWidth: true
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
    fullWidth: true,
    maxLength: 255
  },
  {
    label: 'Scope of Service',
    name: 'terms.scopeOfService',
    type: 'textarea',
    fullWidth: true,
    maxLength: 255
  },
  {
    label: 'Service Location',
    name: 'terms.serviceLocation',
    type: 'text',
    maxLength: 255
  },
  {
    label: 'VAT Status',
    name: 'terms.vatStatus',
    type: 'dropdown',
    options: vatStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select VAT Status'
  },
  {
    label: 'VAT %',
    name: 'terms.vatPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isVatExcluded
  },
  {
    label: 'VAT Amount',
    name: 'terms.vatAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isVatExcluded
  },
  {
    label: 'AIT Status',
    name: 'terms.aitStatus',
    type: 'dropdown',
    options: aitStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select AIT Status'
  },
  {
    label: 'AIT %',
    name: 'terms.aitPercent',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isAitExcluded
  },
  {
    label: 'AIT Amount',
    name: 'terms.aitAmount',
    type: 'number',
    onKeyPress: allowOnlyNumber,
    onChangeCustom: handleDecimalInputs,
    nestedData: true,
    disabled: !isAitExcluded
  },
  {
    label: 'Guarantee / Warranty',
    name: 'terms.guaranteeWarranty',
    type: 'textarea',
    maxLength: 255
  },
  {
    label: 'Liquidated Damages (LD) clause',
    name: 'terms.liquidatedDamages',
    type: 'textarea',
    maxLength: 255
  },
  {
    label: 'Replacement Policy',
    name: 'terms.replacementPolicy',
    type: 'text',
    maxLength: 255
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
  getRowIndex,
  getItemSubtotal,
  setValue
}) => [
  {
    label: 'Product',
    key: 'productId',
    style: { minWidth: '180px' },
    render: (_value, row) => {
      const index = getRowIndex(row);
      return (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${index}.productId`}
          options={productOptions}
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
    style: { minWidth: '160px' },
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
    key: 'uomName',
    style: { minWidth: '140px' },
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
        required
        nestedData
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
