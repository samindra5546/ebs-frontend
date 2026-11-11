// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import FilterSection from '@accounting/pages/reports/FilterComponents/FilterSection';
import {
  FULL_SECTION,
  HALF_SECTION
} from '@accounting/pages/reports/FilterComponents/reportFilterLayout';
import useBranches from '@accounting/pages/reports/useBranches';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- local ---
import { toIsoOrNull } from '../AssetDisposal/AssetDisposal.config';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const schema = yup
  .object({
    currencyCode: yup.string().trim().required('Currency is required')
  })
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) =>
      !(
        values?.DisposalDateFrom &&
        values?.DisposalDateTo &&
        new Date(values.DisposalDateFrom) > new Date(values.DisposalDateTo)
      )
  );

const EMPTY_FILTERS = {
  Search: '',
  AssetGroupId: '',
  AssetName: '',
  DisposalMethod: '',
  PaymentType: '',
  CustomerId: '',
  DisposalDateFrom: '',
  DisposalDateTo: ''
};

const dropdown = (props) => ({
  type: 'searchableDropdown',
  isClearable: true,
  optionMaxWidth: '300px',
  ...props
});

/**
 * Filter card of the Asset Disposal Report, laid out like the Asset Details
 * Report / Trial Balance filters. Nothing is requested until "Generate
 * Report": `onGenerate(payload)` gets the report's query params.
 */
const AssetDisposalReportFilter = ({
  assetGroupOptions = [],
  methodOptions = [],
  paymentTypeOptions = [],
  customerOptions = [],
  onGenerate
}) => {
  const { operationalBranchesOnly, activeBranch, isActiveBranchConsolidated } =
    useBranches();

  const defaultValues = {
    ...EMPTY_FILTERS,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase(),
    branchIds: isActiveBranchConsolidated
      ? operationalBranchesOnly
      : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
  };

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({ resolver: yupResolver(schema), defaultValues });

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  const _handleSubmit = (data) => {
    // A consolidated branch searches the ticked branches, any other its own.
    const branches = isActiveBranchConsolidated
      ? (data?.branchIds ?? []).map((b) => b?.value).join(',')
      : (activeBranch?.branchId ?? '');

    onGenerate(
      withoutEmptyValues({
        Search: data?.Search?.trim(),
        AssetGroupId: data?.AssetGroupId,
        AssetName: data?.AssetName?.trim(),
        DisposalMethod: data?.DisposalMethod,
        PaymentType: data?.PaymentType,
        CustomerId: data?.CustomerId,
        DisposalDateFrom: data?.DisposalDateFrom
          ? toIsoOrNull(data.DisposalDateFrom)
          : null,
        DisposalDateTo: data?.DisposalDateTo
          ? toIsoOrNull(data.DisposalDateTo)
          : null,
        BranchIds: branches,
        // Branch base currency => null ("as booked").
        CurrencyCode: toPayloadCurrency(data?.currencyCode)
      })
    );
  };

  const sections = [
    {
      name: 'asset',
      title: 'Asset',
      ...HALF_SECTION,
      fields: [
        // Backend free-text `Search`. Verified on dev 2026-10-07: it matches
        // CODES only - unit code, disposal code, asset code, voucher number -
        // partial and case-insensitive. Names, customer, serial, group and
        // reason do NOT match, so the placeholder says what does.
        //
        // BACKEND GAP (reported 2026-10-07): `totals` follow the search for
        // units / cost / accum. depreciation / WDV, but `totalSaleValue` /
        // `totalGainLoss` are summed per DISPOSAL. A filter matching only some
        // of a disposal's units therefore shows that disposal's WHOLE sale
        // value and gain/loss in the footer. Unfiltered (or whole-disposal)
        // results are unaffected. The footer shows what the backend sends.
        {
          label: 'Search',
          name: 'Search',
          type: 'text',
          placeholder: 'Unit / disposal / asset code or voucher no.',
          col: { xs: 12 }
        },
        dropdown({
          label: 'Asset Group',
          name: 'AssetGroupId',
          options: assetGroupOptions,
          labelKey: 'assetGroupName',
          valueKey: 'id',
          placeholder: 'Select Asset Group'
        }),
        // Asset Registration and Asset filters hidden for now (kept for when
        // they are needed again - they cascaded from the asset group via
        // useAssetUnitFilterCascade).
        // dropdown({ label: 'Asset Registration', name: 'AssetRegistrationId', ... }),
        // dropdown({ label: 'Asset', name: 'AssetRegistrationDetailId', ... }),
        {
          label: 'Asset Name',
          name: 'AssetName',
          type: 'text',
          placeholder: 'Search'
        }
      ]
    },
    {
      name: 'disposal',
      title: 'Disposal',
      ...HALF_SECTION,
      fields: [
        dropdown({
          label: 'Disposal Method',
          name: 'DisposalMethod',
          options: methodOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Disposal Method'
        }),
        dropdown({
          label: 'Payment Type',
          name: 'PaymentType',
          options: paymentTypeOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Payment Type'
        }),
        dropdown({
          label: 'Customer',
          name: 'CustomerId',
          options: customerOptions,
          labelKey: 'displayLabel',
          valueKey: 'customerId',
          placeholder: 'Select Customer',
          col: { xs: 12 }
        }),
        {
          label: 'Disposal Date From',
          name: 'DisposalDateFrom',
          type: 'datePicker'
        },
        {
          label: 'Disposal Date To',
          name: 'DisposalDateTo',
          type: 'datePicker'
        }
      ]
    },
    {
      name: 'branchCurrency',
      // Branches only render for a consolidated branch.
      title: isActiveBranchConsolidated ? 'Branch & Currency' : 'Currency',
      ...FULL_SECTION,
      fields: [
        ...(isActiveBranchConsolidated
          ? [
              {
                label: 'Branches',
                name: 'branchIds',
                type: 'searchableMultiselectDropdown',
                options: operationalBranchesOnly ?? [],
                col: { xs: 12, md: 6 }
              }
            ]
          : []),
        {
          label: 'Currency',
          name: 'currencyCode',
          type: 'radioGroup',
          required: true,
          col: { xs: 12, md: 6 }
        }
      ]
    }
  ];

  const renderField = (field, section) => (
    <Col key={field.name} {...(field.col ?? section.fieldCol)}>
      <CommonInputFields
        name={field.name}
        label={field.label}
        type={field.type}
        errors={errors}
        control={control}
        placeholder={field.placeholder}
        required={field.required}
        floatingLabel
        noBottomMargin
        {...(field.type === 'datePicker' && { canEdit: true })}
        {...(field.type === 'radioGroup' && {
          options: currencyOptions,
          dataLabel: 'label',
          dataValue: 'value'
        })}
        {...(field.type === 'searchableMultiselectDropdown' && {
          options: field.options
        })}
        {...(field.type === 'searchableDropdown' && {
          options: field.options,
          labelKey: field.labelKey,
          valueKey: field.valueKey,
          isClearable: field.isClearable,
          optionMaxWidth: field.optionMaxWidth
        })}
      />
    </Col>
  );

  return (
    <form onSubmit={handleSubmit(_handleSubmit)}>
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

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        <Button
          type="button"
          variant="danger"
          onClick={() => reset(defaultValues)}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default AssetDisposalReportFilter;
