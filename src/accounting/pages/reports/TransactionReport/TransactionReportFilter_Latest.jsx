// --- third-party packages ---
import { useEffect, useRef } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useCompanyDimensions from '@accounting/components/DynamicDimensions/useCompanyDimensions';
import useDimensionCascade from '@accounting/components/DynamicDimensions/useDimensionCascade';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import { buildQueryString } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import FilterSection from '../FilterComponents/FilterSection';
import {
  FULL_SECTION,
  HALF_SECTION
} from '../FilterComponents/reportFilterLayout';
import useBranches from '../useBranches';

// Report date type, sent as `dateType` (backend enum ids). Options come from
// API.DATE_TYPES_DD; this list is the fallback while that endpoint is not live
// on every environment (empty, failed or still loading).
const DATE_TYPE = Object.freeze({ TRANSACTION: 1, POSTED: 2, CREATED: 3 });

const FALLBACK_DATE_TYPES = [
  { id: 1, name: 'TransactionDate' },
  { id: 2, name: 'PostedDate' },
  { id: 3, name: 'CreatedDate' }
];

// "TransactionDate" -> "Transaction Date"
const toDateTypeLabel = (name) =>
  String(name ?? '').replace(/([a-z])([A-Z])/g, '$1 $2');

const TransactionReportFilter_Latest = ({ getSearchValues }) => {
  const { GEN_REP, CLEAR } = FORM_TEXTS;

  //#region Dropdown
  const { data: { data: voucherTypesData = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD
  );
  const voucherTypeDropDown =
    voucherTypesData?.map((item) => ({
      label: `${item?.name}`,
      value: item?.id
    })) || [];

  const { data: { data: userDropDown = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );

  const { data: { data: dataSourceDropdown = [] } = {} } = useGET(
    API.DATA_SOURCES_DD
  );

  const { data: { data: dateTypesData = [] } = {} } = useGET(
    API.DATE_TYPES_DD
  );
  const dateTypeOptions = (
    dateTypesData?.length ? dateTypesData : FALLBACK_DATE_TYPES
  ).map((item) => ({
    label: toDateTypeLabel(item?.name),
    value: item?.id
  }));

  const { dimensionFields, dimensionLoading } = useCompanyDimensions();

  const { userData } = useUserContext();

  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();
  const { isActiveBranchConsolidated } = useBranches();

  //#endregion Dropdown

  // Grouped by what each control DOES, like the Trial Balance and Activity
  // Report filters (see reportFilterLayout.js) - 2026-11-05:
  //
  //   [ Period   | Search     ]   required scope | free-text lookups
  //   [ Voucher  | Dimensions ]   voucher attributes + currency | was "Other Info"
  //
  // Only the grouping changed - every field keeps its name and default, so the
  // query is the same. Dimensions are always visible now: once that panel was
  // collapsed, a picked dimension kept filtering the report out of sight.
  // Voucher and Dimensions share a row at equal width; without dimensions
  // (none configured) Voucher takes the whole row.
  const hasDimensions = dimensionLoading || dimensionFields?.length > 0;

  const sections = [
    {
      name: 'period',
      title: 'Period',
      ...HALF_SECTION,
      fields: [
        {
          label: 'Date Type',
          name: 'dateType',
          type: 'radioGroup',
          options: dateTypeOptions,
          dataLabel: 'label',
          dataValue: 'value',
          // Own row: three radios would be squeezed into half a field cell.
          col: { xs: 12 }
        },
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          isRequired: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          isRequired: true
        }
      ]
    },
    {
      name: 'search',
      title: 'Search',
      ...HALF_SECTION,
      fields: [
        {
          type: 'text',
          name: 'transactionNo',
          label: 'Voucher No.',
          placeholder: 'Enter Voucher No.'
        },
        {
          type: 'text',
          name: 'batchCode',
          label: 'Batch Number',
          placeholder: 'Enter Code'
        },
        {
          type: 'text',
          name: 'referenceCode',
          label: 'Reference Code',
          placeholder: 'Enter Reference Code'
        },
        {
          type: 'text',
          name: 'narration',
          label: 'Particular',
          placeholder: 'Enter Particular'
        }
        // {
        //   type: 'text',
        //   name: 'bookingCode',
        //   label: 'Booking Code',
        //   placeholder: 'Enter Booking Code'
        // },
        // {
        //   type: 'text',
        //   name: 'paymentGatewayTrackingId',
        //   label: 'Gateway Tracking ID',
        //   placeholder: 'Enter ID'
        // },
      ]
    },
    {
      name: 'voucher',
      title: 'Voucher',
      ...(hasDimensions ? HALF_SECTION : FULL_SECTION),
      fields: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'voucherCategoryIds',
          label: 'Voucher Type',
          options: voucherTypeDropDown,
          isRequired: true
        },
        {
          type: 'searchableDropdown',
          name: 'isPosted',
          label: 'Posting Status',
          options: isPostedOptions
        },
        {
          type: 'searchableDropdown',
          name: 'dataSource',
          label: 'Data Source',
          options: dataSourceDropdown
        },
        {
          type: 'searchableDropdown',
          name: 'userId',
          label: 'User',
          options: userDropDown
        },
        // Rendered for a consolidated branch only (see isFieldShown).
        {
          label: 'Branches',
          name: 'branchIds',
          type: 'searchableMultiselectDropdown',
          options: availableBranches ?? [],
          isRequired: true
        },
        {
          label: 'Currency',
          name: 'currencyCode',
          type: 'radioGroup',
          dataLabel: 'label',
          dataValue: 'value',
          isRequired: true
        }
      ]
    },
    {
      name: 'dimensions',
      title: 'Dimensions',
      ...HALF_SECTION,
      containsDimensions: true,
      fields: dimensionFields ?? []
    }
  ];

  const initialValues = {
    dateType: DATE_TYPE.TRANSACTION,
    isPosted: null,
    transactionNo: null,
    voucherCategoryIds: [],
    isProcessCompletedYear: false,
    fromDate: '',
    toDate: '',
    narration: '',
    batchCode: '',
    userId: null,
    bookingCode: null,
    referenceCode: null,
    dataSource: null,
    paymentGatewayTrackingId: null,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase(),
    branchIds: isActiveBranchConsolidated
      ? availableBranches
      : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
  };

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(ValidationSchema),
    defaultValues: initialValues
  });

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  //dynamic dimensions (replaces the static Department/Airport/POS fields)
  const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
    dimensionFields,
    watch,
    setValue
  });

  const onSubmit = (data) => {
    const dimensionData = dimensionResolver(data)?.[0];

    const formData = {
      ...data,
      // The radio hands back its value as a string.
      dateType: Number(data?.dateType),
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      // The branch's own base currency means "as booked" and goes out as null;
      // anything else is a real conversion target - see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
      voucherCategoryIds: data?.voucherCategoryIds
        ?.map((item) => item.value)
        ?.join(','),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };

    const filteredData = Object.fromEntries(
      Object.entries(formData).filter(([key]) => !key.startsWith('dimension'))
    );

    getSearchValues(
      buildQueryString({
        ...filteredData,
        dimensionItem: Object.keys(dimensionData ?? {}).length
          ? JSON.stringify({ ...dimensionData })
          : null
      })
    );
  };

  const handleReset = () => {
    reset(initialValues);
  };

  const hasInitialized = useRef(false);

  useEffect(() => {
    if (voucherTypeDropDown?.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      setValue('voucherCategoryIds', voucherTypeDropDown);
    }
  }, [voucherTypeDropDown]);

  const isFieldShown = (field) =>
    field?.name === 'branchIds' ? isActiveBranchConsolidated : true;

  const renderField = (field, section) => (
    <Col key={field?.name} {...(field?.col ?? section?.fieldCol)}>
      <CommonInputFields
        control={control}
        type={field?.type}
        name={field?.name}
        label={field?.label}
        placeholder={field?.placeholder}
        required={field?.isRequired}
        errors={errors}
        floatingLabel
        noBottomMargin
        {...(field?.type === 'searchableDropdown' && {
          isClearable: true,
          ...(field?.isDynamic
            ? {
                options: getDimensionOptions(field),
                onChangeHandler: (data) => handleDimensionChange(field, data)
              }
            : { options: field?.options })
        })}
        {...(field?.type === 'searchableMultiselectDropdown' && {
          options: field?.options
        })}
        {...(field?.type === 'datePicker' && {
          canEdit: true
        })}
        {...(field?.type === 'radioGroup' && {
          options: field?.options ?? currencyOptions,
          dataLabel: field?.dataLabel,
          dataValue: field?.dataValue
        })}
      />
    </Col>
  );

  return (
    <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
      <Row>
        {sections.map((section) => {
          const fields = section?.fields?.filter(isFieldShown) ?? [];
          const showSkeleton = section?.containsDimensions && dimensionLoading;

          // e.g. a company with no dimensions configured.
          if (!fields.length && !showSkeleton) return null;

          return (
            <FilterSection
              key={section?.name}
              title={section?.title}
              col={section?.col}
              afterFields={
                showSkeleton && (
                  <InputLoaderSkeleton
                    count={4}
                    lg={section?.fieldCol?.lg}
                    xl={section?.fieldCol?.xl}
                    xxl={section?.fieldCol?.xxl}
                  />
                )
              }>
              {!showSkeleton &&
                fields.map((field) => renderField(field, section))}
            </FilterSection>
          );
        })}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        <Button type="reset" variant="danger" onClick={handleReset}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default TransactionReportFilter_Latest;

const isPostedOptions = [
  {
    id: 'true',
    name: 'Posted Voucher',
    value: true
  },
  {
    id: 'false',
    name: 'Unposted Voucher',
    value: false
  }
];

const ValidationSchema = yup
  .object({
    voucherCategoryIds: yup
      .array()
      .min(1, 'Select at least one option')
      .required('This field is required'),
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required'),
    fromDate: yup.string().required('Form Date is Required'),
    toDate: yup.string().required('To Date is Required')
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values.fromDate) > new Date(values.toDate))
  );
