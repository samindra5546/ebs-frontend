/**
 * The cheque fields the USER actually fills in - i.e. the ones whose loss is
 * worth confirming before wiping the section. Unprefixed; batch prepends its
 * own `moduleWiseTransactions.<i>.`.
 *
 * Deliberately excludes passDate/expireDate: those are pre-seeded to today
 * (initialConfiguration.js), so counting them would make an untouched cheque
 * section always look like it holds data and pop a pointless confirmation.
 *
 * Keep in sync with buildChequeFields below when a field is added or removed.
 */
export const CHEQUE_DATA_FIELD_NAMES = [
  'bankId',
  'bankBranchId',
  'bankAccountNo',
  'party',
  'chequeNo',
  'chequeType'
];

/**
 * Cheque-info field definitions, shared between single voucher (flat names)
 * and batch voucher (namePrefix = `moduleWiseTransactions.<i>.`) - see
 * VoucherAccordionItem.jsx for the batch usage.
 */
export function buildChequeFields({
  namePrefix = '',
  bankDropOptions,
  branchDropOptions
}) {
  return [
    {
      label: 'Select Bank',
      name: `${namePrefix}bankId`,
      type: 'searchableDropdown',
      options: bankDropOptions?.data,
      dataLabel: 'name',
      dataValue: 'id',
      floatingLabel: true,
      required: true,
      isClearable: true
    },
    {
      label: 'Select Branch',
      name: `${namePrefix}bankBranchId`,
      type: 'searchableDropdown',
      options: branchDropOptions?.data,
      dataLabel: 'name',
      dataValue: 'id',
      floatingLabel: true,
      required: true,
      isClearable: true
    },
    {
      label: 'Account Number',
      name: `${namePrefix}bankAccountNo`,
      type: 'text',
      placeholder: 'Enter Account Number',
      floatingLabel: true,
      required: true
    },
    {
      label: 'Party',
      name: `${namePrefix}party`,
      type: 'text',
      placeholder: 'Enter Party Name',
      required: true,
      floatingLabel: true
    },
    {
      label: 'Cheque Number',
      name: `${namePrefix}chequeNo`,
      type: 'text',
      placeholder: 'Enter Cheque Number',
      required: true,
      floatingLabel: true
    },
    {
      label: 'Cheque Type',
      name: `${namePrefix}chequeType`,
      type: 'dropdown',
      placeholder: 'Select One',
      options: [
        { label: 'Receive', value: 1 },
        { label: 'Payment', value: 2 }
      ],
      dataLabel: 'label',
      dataValue: 'value',
      required: true,
      floatingLabel: true
    },
    {
      label: 'Cheque Pass Date',
      name: `${namePrefix}passDate`,
      type: 'datePicker',
      disabled: false,
      required: true,
      floatingLabel: true
    },
    {
      label: 'Cheque Expired Date',
      name: `${namePrefix}expireDate`,
      type: 'datePicker',
      disabled: false,
      required: true,
      floatingLabel: true,
      noBottomMargin: true
    }
  ];
}

/**
 * Builds the declarative field-section config for the single voucher entry form.
 *
 * Pure function (no React) — takes the runtime data the fields depend on (dropdown
 * options, rate flags, branch info, dimensions) and returns the section arrays the
 * render maps over. Keeping this out of the component keeps index.jsx to composition.
 */
export function buildVoucherSections({
  documentTypeList,
  rateTypeOptions,
  isRateLoaded,
  isRateTypeSelected,
  activeBranch,
  isActiveBranchCurrencyBDT,
  bankDropOptions,
  branchDropOptions,
  dimensionFields,
  templateDropOptions
}) {
  const generalSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Information',
      showLegend: true,
      fields: [
        {
          label: 'Voucher Date',
          name: 'transDate',
          type: 'datePicker',
          disabled: false,
          required: true,
          floatingLabel: true
        },
        {
          label: 'Voucher Type',
          name: 'voucherCategoryId',
          type: 'searchableDropdown',
          options: documentTypeList?.data,
          required: true,
          dataLabel: 'name',
          dataValue: 'id',
          floatingLabel: true
        },
        {
          label: 'Particular',
          name: 'genParticular',
          type: 'htmlTextarea',
          placeholder: 'Enter Particular',
          rows: 1,
          required: true,
          floatingLabel: true
        }
        // {
        //   label: 'PO Number',
        //   name: 'purchaseOrderNumber',
        //   type: 'text',
        //   placeholder: 'Enter Purchase Order',
        //   required: false,
        //   disabled: false,
        //   floatingLabel: true
        // },
        // {
        //   label: 'Reference Number',
        //   name: 'referenceCode',
        //   type: 'creatableSearchableDropdown',
        //   required: false,
        //   floatingLabel: true
        // },
        // {
        //   label: 'Payment Mode',
        //   name: 'paymentMode',
        //   type: 'text',
        //   placeholder: 'Enter Payment Mode',
        //   required: false,
        //   disabled: false,
        //   floatingLabel: true
        // }
      ]
    }
  ];

  const currencyRateSection = [
    {
      id: 2,
      name: 'currencyInfo',
      title: 'Rate Information',
      showLegend: true,
      fields: [
        {
          label: 'Rate Type',
          name: 'rateType',
          type: 'searchableDropdown',
          options: rateTypeOptions,
          floatingLabel: true,
          disabled: !isRateLoaded,
          stopRender: false,
          required: true
        },
        {
          label: `1 USD = ${activeBranch?.currencyCode || '[Branch Currency]'}`,
          name: 'usdToTargetRate',
          type: 'text',
          placeholder: 'Auto Fill',
          floatingLabel: true,
          disabled: !isRateTypeSelected,
          stopRender: false,
          highLightKey: 'toTargetHighlightText',
          required: true
        },
        {
          label: `1 USD = BDT`,
          name: 'usdToBDTRate',
          type: 'text',
          placeholder: 'Auto Fill',
          disabled: !isRateTypeSelected,
          floatingLabel: true,
          stopRender: isActiveBranchCurrencyBDT,
          highLightKey: 'toBDThighlightText',
          required: true
        },
        {
          label: `1 ${activeBranch?.currencyCode || '[Branch Currency]'} = BDT`,
          name: 'targetToBdt',
          type: 'text',
          placeholder: 'Auto Fill',
          disabled: true,
          floatingLabel: true,
          stopRender: isActiveBranchCurrencyBDT,
          required: true
        }
      ]
    }
  ];

  const centerSetupSection = [
    {
      id: 2,
      name: 'centerSetup',
      title: 'Center Setup',
      showLegend: true,
      fields: [...dimensionFields]
    }
  ];

  const chequeSection = [
    {
      id: 5,
      name: 'chequeInfo',
      title: 'Cheque Info',
      showLegend: true,
      fields: buildChequeFields({ bankDropOptions, branchDropOptions })
    }
  ];

  const commonSections = [
    ...generalSection,
    ...currencyRateSection,
    {
      id: 3,
      name: 'templateSelection',
      title: 'Template Selection',
      showLegend: true,
      fields: [
        {
          label: 'Select Template',
          name: 'templateId',
          type: 'searchableDropdown',
          options: templateDropOptions?.data,
          dataLabel: 'name',
          dataValue: 'id',
          required: false,
          disabled: false,
          floatingLabel: false,
          noBottomMargin: true
        }
      ]
    },
    {
      id: 3,
      name: 'journalDetails',
      title: 'Details',
      showLegend: true,
      fields: []
    },
    {
      id: 4,
      name: 'attachmentInfo',
      title: 'Attachments',
      showLegend: true,
      fields: []
    },
    ...chequeSection
  ];

  return { commonSections, centerSetupSection };
}
