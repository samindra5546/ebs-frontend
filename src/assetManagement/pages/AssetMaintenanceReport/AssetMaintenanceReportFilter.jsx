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
import { toIsoOrNull } from '../AssetMaintenance/AssetMaintenance.config';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const isAfter = (from, to) =>
  Boolean(from && to) && new Date(from) > new Date(to);

const schema = yup
  .object({
    currencyCode: yup.string().trim().required('Currency is required')
  })
  .test(
    'maintenanceDateRange',
    'Maintenance "From Date" is greater than "To Date"',
    (values) => !isAfter(values?.MaintenanceDateFrom, values?.MaintenanceDateTo)
  )
  .test(
    'completionDateRange',
    'Completion "From Date" is greater than "To Date"',
    (values) => !isAfter(values?.CompletionDateFrom, values?.CompletionDateTo)
  );

const EMPTY_FILTERS = {
  AssetGroupId: '',
  AssetName: '',
  SupplierId: '',
  MaintenanceType: '',
  WorkOrderStatus: '',
  WarrantyStatus: '',
  MaintenanceDateFrom: '',
  MaintenanceDateTo: '',
  CompletionDateFrom: '',
  CompletionDateTo: ''
};

const DATE_KEYS = [
  'MaintenanceDateFrom',
  'MaintenanceDateTo',
  'CompletionDateFrom',
  'CompletionDateTo'
];

const dropdown = (props) => ({
  type: 'searchableDropdown',
  isClearable: true,
  optionMaxWidth: '300px',
  ...props
});

/**
 * Filter card of the Asset Maintenance Report, laid out like the Asset
 * Details Report / Trial Balance filters. Nothing is requested until
 * "Generate Report": `onGenerate(payload)` gets the report's query params.
 */
const AssetMaintenanceReportFilter = ({
  assetGroupOptions = [],
  supplierOptions = [],
  maintenanceTypeOptions = [],
  workOrderStatusOptions = [],
  warrantyStatusOptions = [],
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

    const dates = Object.fromEntries(
      DATE_KEYS.map((key) => [key, data?.[key] ? toIsoOrNull(data[key]) : null])
    );

    onGenerate(
      withoutEmptyValues({
        AssetGroupId: data?.AssetGroupId,
        AssetName: data?.AssetName?.trim(),
        SupplierId: data?.SupplierId,
        MaintenanceType: data?.MaintenanceType,
        WorkOrderStatus: data?.WorkOrderStatus,
        WarrantyStatus: data?.WarrantyStatus,
        ...dates,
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
        },
        // Same active-supplier list as the Asset Details Report.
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
      name: 'maintenance',
      title: 'Maintenance',
      ...HALF_SECTION,
      fields: [
        dropdown({
          label: 'Maintenance Type',
          name: 'MaintenanceType',
          options: maintenanceTypeOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Maintenance Type'
        }),
        dropdown({
          label: 'Work Order Status',
          name: 'WorkOrderStatus',
          options: workOrderStatusOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Work Order Status'
        }),
        dropdown({
          label: 'Warranty Status',
          name: 'WarrantyStatus',
          options: warrantyStatusOptions,
          labelKey: 'name',
          valueKey: 'value',
          placeholder: 'Select Warranty Status'
        })
      ]
    },
    {
      name: 'dates',
      title: 'Dates',
      ...FULL_SECTION,
      fields: [
        {
          label: 'Maintenance Date From',
          name: 'MaintenanceDateFrom',
          type: 'datePicker'
        },
        {
          label: 'Maintenance Date To',
          name: 'MaintenanceDateTo',
          type: 'datePicker'
        },
        {
          label: 'Completion Date From',
          name: 'CompletionDateFrom',
          type: 'datePicker'
        },
        {
          label: 'Completion Date To',
          name: 'CompletionDateTo',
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

export default AssetMaintenanceReportFilter;
