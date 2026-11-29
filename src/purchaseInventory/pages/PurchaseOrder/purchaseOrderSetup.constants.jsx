// --- third-party packages ---
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';

// --- other modules ---
import RfqItemDescriptionCell from '@purchaseInventory/pages/RFQ/RfqItemDescriptionCell';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import amountFormatter from '@accounting/utils/other-text';

// `productLabel` / `productSearch` are UI-only (the product picker's text) and
// are never sent - the submit builder names every key it sends.
export const EMPTY_ITEM = {
  id: null,
  productId: '',
  productLabel: '',
  productSearch: '',
  description: '',
  specification: '',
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
  budgetHeadOptions,
  placeOfDeliveryOptions,
  onSupplierChange,
  onCsChange,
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
    placeholder: hasSupplier
      ? 'No approved CS (optional)'
      : 'Select Supplier first',
    isClearable: true,
    disabled: !hasSupplier,
    onChangeHandler: onCsChange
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
    label: 'Delivery Location',
    name: 'placeOfDeliveryId',
    type: 'searchableDropdown',
    // Fetched by the page with purchase inventory's useGET (its base URL +
    // X-Department-Id); asyncOptionsUrl would go through accounting's hook.
    options: placeOfDeliveryOptions,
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

// Always listed; editable (and required) only while the matching status is
// "Excluded", disabled otherwise.
const buildPercentField = (label, name, isExcluded) => ({
  label,
  name,
  type: 'number',
  placeholder: '0.00',
  required: isExcluded,
  disabled: !isExcluded,
  onKeyPress: allowOnlyNumber,
  onChangeCustom: handleDecimalInputs,
  colClassName: 'col-12 col-md-6'
});

export const getTermsFields = ({
  deliveryModeOptions = [],
  partialDeliveryOptions = [],
  paymentModeOptions = [],
  transportCostOptions = [],
  vatStatusOptions = [],
  aitStatusOptions = [],
  isVatExcluded = false,
  isAitExcluded = false,
  onVatStatusChange,
  onAitStatusChange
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
    onChangeHandler: onAitStatusChange,
    colClassName: 'col-12 col-md-6'
  },
  buildPercentField('AIT %', 'terms.aitPercent', isAitExcluded),
  {
    label: 'VAT',
    name: 'terms.vatStatus',
    type: 'searchableDropdown',
    options: vatStatusOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select VAT Status',
    isClearable: true,
    onChangeHandler: onVatStatusChange,
    colClassName: 'col-12 col-md-6'
  },
  buildPercentField('VAT %', 'terms.vatPercent', isVatExcluded),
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

// Same columns and look as the RFQ "Requested Items" table. `isLocked` is true
// while the rows come from a CS: every cell is then a disabled input and the
// add / remove column is gone. Otherwise the same cells are editable, and Item
// Description is the product search picker (api/Product/Search), like RFQ.
export const getItemHeadings = ({
  control,
  errors,
  uomOptions,
  getRowIndex,
  getItemSubtotal,
  setValue,
  append,
  remove,
  fields,
  isLocked = false
}) => {
  const amountStyle = { textAlign: 'right', minHeight: '2.7rem' };

  // Display-only money cell (disabled 'text' input showing the formatted value).
  const lockedAmount = (name, value) => (
    <CommonInputFields
      control={control}
      type="text"
      name={name}
      errors={{}}
      disabled
      style={amountStyle}
      value={amountFormatter(Number(value) || 0)}
      noBottomMargin
    />
  );

  const rowError = (index, field) => {
    const message = errors?.items?.[index]?.[field]?.message;
    return message ? <div className="text-danger">{message}</div> : null;
  };

  const headings = [
    {
      label: 'Item Description *',
      key: 'description',
      style: { minWidth: '200px' },
      render: (_value, row) => {
        const index = getRowIndex(row);
        return isLocked ? (
          <CommonInputFields
            control={control}
            type="text"
            name={`items.${index}.description`}
            errors={{}}
            disabled
            noBottomMargin
          />
        ) : (
          <RfqItemDescriptionCell
            control={control}
            errors={errors}
            index={index}
            setValue={setValue}
          />
        );
      }
    },
    {
      label: 'Specification',
      key: 'specification',
      style: { minWidth: '140px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          type="text"
          name={`items.${getRowIndex(row)}.specification`}
          errors={{}}
          maxLength={255}
          disabled={isLocked}
          noBottomMargin
        />
      )
    },
    {
      label: 'Quantity *',
      key: 'quantity',
      style: { minWidth: '150px', maxWidth: '150px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          type="quantityStepper"
          name={`items.${getRowIndex(row)}.quantity`}
          errors={{}}
          min={1}
          disabled={isLocked}
          noBottomMargin
        />
      )
    },
    {
      label: 'Unit',
      key: 'uomId',
      style: { minWidth: '120px', maxWidth: '140px' },
      render: (_value, row) => {
        const index = getRowIndex(row);
        return isLocked ? (
          <CommonInputFields
            control={control}
            type="text"
            name={`items.${index}.uomName`}
            errors={{}}
            disabled
            noBottomMargin
          />
        ) : (
          <CommonInputFields
            control={control}
            type="searchableDropdown"
            name={`items.${index}.uomId`}
            errors={{}}
            options={uomOptions}
            labelKey="name"
            valueKey="id"
            placeholder="Select"
            onChangeHandler={(option) =>
              setValue(`items.${index}.uomName`, option?.name ?? '')
            }
            noBottomMargin
          />
        );
      }
    },
    {
      label: 'Unit Price *',
      key: 'unitPrice',
      style: { minWidth: '150px', maxWidth: '150px' },
      render: (_value, row) => {
        const index = getRowIndex(row);
        return isLocked ? (
          lockedAmount(
            `items.${index}.unitPrice`,
            getItemSubtotal(index).unitPrice
          )
        ) : (
          <>
            <CommonInputFields
              control={control}
              type="number"
              name={`items.${index}.unitPrice`}
              errors={{}}
              placeholder="0.00"
              style={amountStyle}
              onKeyPress={allowOnlyNumber}
              onChangeCustom={handleDecimalInputs}
              noBottomMargin
            />
            {rowError(index, 'unitPrice')}
          </>
        );
      }
    },
    // Discount % / Discount Amt columns hidden for now (not deleted):
    // {
    //   label: 'Discount %',
    //   key: 'discountPercent',
    //   style: { minWidth: '110px', maxWidth: '110px' },
    //   render: (_value, row) => {
    //     const index = getRowIndex(row);
    //     return isLocked ? (
    //       lockedAmount(
    //         `items.${index}.discountPercent`,
    //         getItemSubtotal(index).discountPercent
    //       )
    //     ) : (
    //       <CommonInputFields
    //         control={control}
    //         type="number"
    //         name={`items.${index}.discountPercent`}
    //         errors={{}}
    //         placeholder="0.00"
    //         style={amountStyle}
    //         onKeyPress={allowOnlyNumber}
    //         onChangeCustom={handleDecimalInputs}
    //         noBottomMargin
    //       />
    //     );
    //   }
    // },
    // {
    //   label: 'Discount Amt',
    //   key: 'discountAmount',
    //   style: { minWidth: '150px', maxWidth: '150px' },
    //   render: (_value, row) => {
    //     const index = getRowIndex(row);
    //     return lockedAmount(
    //       `items.${index}.discountAmount`,
    //       getItemSubtotal(index).discountAmount
    //     );
    //   }
    // },
    {
      label: 'Total',
      key: 'subtotal',
      style: { minWidth: '150px', maxWidth: '150px' },
      render: (_value, row) => {
        const index = getRowIndex(row);
        return lockedAmount(
          `items.${index}.subtotal`,
          getItemSubtotal(index).subtotal
        );
      }
    }
  ];

  if (isLocked) return headings;

  return [
    ...headings,
    {
      label: '',
      key: 'action',
      style: { width: '100px' },
      render: (_value, row) => {
        const canRemove = fields.length > 1;
        return (
          <div className="d-flex justify-content-center align-items-center gap-2">
            <button
              type="button"
              className="bg-transparent border-0 p-0"
              title="Remove"
              disabled={!canRemove}
              onClick={() => remove(getRowIndex(row))}>
              <MdRemoveCircle
                style={{
                  fontSize: '30px',
                  color: canRemove ? 'red' : 'gray'
                }}
              />
            </button>
            <button
              type="button"
              className="bg-transparent border-0 p-0"
              title="Add"
              onClick={() => append(EMPTY_ITEM)}>
              <MdAddCircle
                style={{ width: '30px', height: '30px', color: 'green' }}
              />
            </button>
          </div>
        );
      }
    }
  ];
};
