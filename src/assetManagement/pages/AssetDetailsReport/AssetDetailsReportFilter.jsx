// --- third-party packages ---
import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @assetManagement module ---
import { toIsoOrNull } from '@assetManagement/Utils/assetCommon';
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';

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
        values?.AcquisitionDateFrom &&
        values?.AcquisitionDateTo &&
        new Date(values.AcquisitionDateFrom) >
          new Date(values.AcquisitionDateTo)
      )
  );

const EMPTY_FILTERS = {
  AssetGroupId: '',
  AssetType: '',
  AssetName: '',
  SupplierId: '',
  AcquisitionDateFrom: '',
  AcquisitionDateTo: '',
  Status: ''
};

/**
 * Filter card of the Asset Details Report, laid out like the Trial Balance
 * filter. Nothing is requested until "Generate Report": `onGenerate(payload)`
 * gets the GetAll params.
 *
 * Search and Location filters are hidden for now (kept out until needed).
 */
const AssetDetailsReportFilter = ({
  assetGroupOptions = [],
  supplierOptions = [],
  statusOptions = [],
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
        AssetGroupId: data?.AssetGroupId,
        AssetType: data?.AssetType,
        AssetName: data?.AssetName?.trim(),
        SupplierId: data?.SupplierId,
        AcquisitionDateFrom: data?.AcquisitionDateFrom
          ? toIsoOrNull(data.AcquisitionDateFrom)
          : null,
        AcquisitionDateTo: data?.AcquisitionDateTo
          ? toIsoOrNull(data.AcquisitionDateTo)
          : null,
        Status: data?.Status,
        BranchIds: branches,
        // Branch base currency => null ("as booked").
        CurrencyCode: toPayloadCurrency(data?.currencyCode)
      })
    );
  };

  const dropdown = (props) => ({
    type: 'searchableDropdown',
    isClearable: true,
    optionMaxWidth: '300px',
    ...props
  });

  const sections = [
    {
      name: 'asset',
      title: 'Asset',
      ...HALF_SECTION,
      fields: [
        dropdown({
          label: 'Asset Group',
          name: 'AssetGroupId',
          options: assetGroupOptions,
          labelKey: 'assetGroupName',
          valueKey: 'id',
          placeholder: 'Select Asset Group'
        }),
        dropdown({
          label: 'Asset Type',
          name: 'AssetType',
          options: ASSET_TYPE_OPTIONS,
          labelKey: 'label',
          valueKey: 'value',
          placeholder: 'Select Asset Type'
        }),
        {
          label: 'Asset Name',
          name: 'AssetName',
          type: 'text',
          placeholder: 'Search'
        },
        dropdown({
          label: 'Supplier',
          name: 'SupplierId',
          options: supplierOptions,
          labelKey: 'displayLabel',
          valueKey: 'id',
          placeholder: 'Select Supplier'
        })
      ]
    },
    {
      name: 'acquisition',
      title: 'Acquisition & Status',
      ...HALF_SECTION,
      fields: [
        {
          label: 'Acquisition Date From',
          name: 'AcquisitionDateFrom',
          type: 'datePicker'
        },
        {
          label: 'Acquisition Date To',
          name: 'AcquisitionDateTo',
          type: 'datePicker'
        },
        dropdown({
          label: 'Status',
          name: 'Status',
          options: statusOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Status'
        })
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

export default AssetDetailsReportFilter;
