// --- third-party packages ---
import React, { Fragment, useEffect, useMemo, useRef } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useDimensionCascade from '@accounting/components/DynamicDimensions/useDimensionCascade';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';

// --- local ---
import FilterSection from '../FilterComponents/FilterSection';
import {
  DIMENSION_FIELD_COL,
  FULL_SECTION,
  HALF_SECTION
} from '../FilterComponents/reportFilterLayout';
import { getPreselectedBranchArrOptions } from '../transactionHelper';
import useBranches from '../useBranches';
import {
  buildInitialValues,
  buildLedgerParams,
  buildLedgerSchema,
  oppositeAccountEndpoint
} from './ledgerReportConfig';

const FULL_WIDTH = { xs: 12 };
const CHECKBOX_COL = { xs: 'auto', className: 'pe-3' };

// Voucher Filters: from xl up every field takes an equal share of ONE line,
// however many the tab has (five on General Ledger, three on the party tabs);
// below that, three / two / one per row so the dropdowns don't get cramped.
const ONE_LINE_FROM_XL = { xs: 12, md: 6, lg: 4, xl: true };

// Party / GL dropdown option: `code` is the label, `name` / `number` are
// copied into the display fields the preview's title reads.
const toAccountOption = (item) => ({
  code: `(${item?.code}) ${item?.name}`,
  name: `${item?.name}`,
  id: item?.id,
  number: item?.code
});

/* ── The form for ONE ledger tab ─────────────────────────────────────────── */

const LedgerForm = ({
  ledger,
  initialValues,
  restoredDimensions,
  autoSubmit,
  onSubmit,
  documentTypes,
  reconGls,
  dimensionFields,
  dimensionLoading
}) => {
  const { isActiveBranchConsolidated, activeBranch, operationalBranchesOnly } =
    useBranches();

  const schema = useMemo(() => buildLedgerSchema(ledger), [ledger]);
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitted }
  } = useForm({ resolver: yupResolver(schema), defaultValues: initialValues });

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  const { getDimensionOptions, handleDimensionChange } = useDimensionCascade({
    dimensionFields,
    watch,
    setValue,
    restoredDimensions
  });

  const isGl = ledger.hasOppositeFilter;
  const accountField = ledger.account.name;

  // ---------- Branch scope (GL account list and the GL opposite list) ----
  // The consolidate branch is a roll-up, not a place vouchers are booked, so
  // it must never reach a GL lookup even if something puts it in branchIds.
  const selectedBranches = watch('branchIds');
  const consolidatedBranchId = isActiveBranchConsolidated
    ? activeBranch?.branchId
    : null;
  const branchIdsQuery = useMemo(
    () =>
      (Array.isArray(selectedBranches) ? selectedBranches : [])
        .map((branch) => branch?.value)
        .filter(
          (branchId) =>
            Boolean(branchId) &&
            String(branchId) !== String(consolidatedBranchId)
        )
        .join(','),
    [selectedBranches, consolidatedBranchId]
  );

  // ---------- Account options ----------
  // GL: branch-scoped (`branchIds` is the lookup's only scoping, no getAll).
  const {
    data: branchGls,
    isFetching: glLoading,
    isSuccess: glLoaded
  } = useGET(
    `${API.GlCode}?branchIds=${branchIdsQuery}`,
    null,
    isGl && !!branchIdsQuery
  );
  const glOptions = useMemo(
    () =>
      branchGls?.data?.map((item) => ({
        // Branch prefix only when consolidated - on one branch every row would
        // carry the same prefix.
        code: [
          isActiveBranchConsolidated ? item?.branchName : null,
          item?.accountNo ? `(${item?.accountNo})` : null,
          item?.accName
        ]
          .filter(Boolean)
          .join(' - '),
        name: `${item?.accName}`,
        id: item?.id,
        number: item?.accountNo
      })) ?? [],
    [branchGls, isActiveBranchConsolidated]
  );

  const { data: partyData, isLoading: partyLoading } = useGET(
    ledger.account.endpoint,
    null,
    !!ledger.account.endpoint
  );
  const partyOptions = useMemo(
    () => partyData?.data?.map(toAccountOption) ?? [],
    [partyData]
  );

  // Narrowing the branches can drop the picked GL account; left in state, the
  // dropdown would show blank while the request still sent it. Only against a
  // settled, successful load.
  const selectedAccountId = watch(accountField);
  useEffect(() => {
    if (!isGl || !glLoaded || glLoading || !selectedAccountId) return;
    const stillAvailable = glOptions.some(
      (gl) => String(gl?.id) === String(selectedAccountId)
    );
    if (stillAvailable) return;
    setValue(accountField, null);
    setValue(ledger.account.nameKey, '');
    setValue(ledger.account.numberKey, '');
  }, [glOptions, glLoaded, glLoading, selectedAccountId]);

  const handleAccountChange = (option) => {
    setValue(ledger.account.nameKey, option?.name || '');
    setValue(ledger.account.numberKey, option?.number || '');
  };

  // ---------- GL tab: Account Type -> Opposite GL / Sub GL ----------
  const { data: accountTypeData, isLoading: accountTypesLoading } = useGET(
    API.RECON_GL_FOR_DD,
    null,
    isGl
  );
  const accountTypes = accountTypeData?.data ?? [];

  const accountType = watch('accountType');
  const oppositeEndpoint = accountType
    ? oppositeAccountEndpoint(accountType, branchIdsQuery)
    : null;
  const { data: oppositeData, isFetching: oppositeLoading } = useGET(
    oppositeEndpoint,
    {},
    isGl && !!oppositeEndpoint
  );
  const oppositeOptions = useMemo(
    () =>
      (oppositeData?.data ?? []).map((account) => ({
        label:
          accountType === 'GL'
            ? [
                isActiveBranchConsolidated ? account?.branchName : null,
                `${account?.accName}(${account?.accountNo})`
              ]
                .filter(Boolean)
                .join(' - ')
            : `${account?.name}(${account?.code})`,
        value: account?.id
      })),
    [oppositeData, accountType, isActiveBranchConsolidated]
  );

  // A new Account Type means a new opposite list. The "required once a type is
  // picked" rule lives on oppositeAccountIds but reads accountType, so after a
  // failed submit it is re-checked here - picking a type keeps the message,
  // clearing the type drops it. (onChangeHandler fires after the new value is
  // committed, so the check sees it.)
  const handleAccountTypeChange = () =>
    setValue('oppositeAccountIds', null, { shouldValidate: isSubmitted });

  // ---------- Submit ----------
  const submit = (data) =>
    onSubmit(
      buildLedgerParams(data, { ledger, accountTypes, toPayloadCurrency })
    );

  // Arriving from another report: run the report with exactly what the form
  // now shows, once (the ref also covers StrictMode's double effect run).
  const hasAutoSubmitted = useRef(false);
  useEffect(() => {
    if (!autoSubmit || hasAutoSubmitted.current) return;
    hasAutoSubmitted.current = true;
    handleSubmit(submit)();
  }, []);

  // ---------- Layout ----------
  const sections = [
    {
      name: 'account',
      title: ledger.accountTitle,
      ...HALF_SECTION,
      fields: [
        ...(isActiveBranchConsolidated
          ? [
              {
                name: 'branchIds',
                label: 'Branches',
                type: 'searchableMultiselectDropdown',
                options: operationalBranchesOnly,
                required: true,
                col: FULL_WIDTH
              }
            ]
          : []),
        {
          name: accountField,
          label: ledger.account.label,
          type: 'searchableDropdown',
          options: isGl ? glOptions : partyOptions,
          labelKey: 'code',
          valueKey: 'id',
          isLoading: isGl ? glLoading : partyLoading,
          // Blocks the GL list only while there is nothing to show; a refetch
          // over cached results stays usable.
          readOnly: isGl && glLoading && !glOptions.length,
          onChange: handleAccountChange,
          required: true,
          col: FULL_WIDTH
        },
        ...(ledger.hasReconGl
          ? [
              {
                name: 'reconGlIds',
                label: 'Recon GL',
                type: 'searchableMultiselectDropdown',
                options: reconGls,
                required: true,
                col: FULL_WIDTH
              }
            ]
          : [])
      ]
    },
    {
      name: 'period',
      title: 'Period & Currency',
      ...HALF_SECTION,
      fields: [
        {
          name: 'fromDate',
          label: 'From Date',
          type: 'datePicker',
          required: true
        },
        {
          name: 'toDate',
          label: 'To Date',
          type: 'datePicker',
          required: true
        },
        {
          name: 'currencyCode',
          label: 'Currency',
          type: 'radioGroup',
          required: true,
          col: FULL_WIDTH
        }
      ]
    },
    {
      name: 'voucherFilters',
      title: 'Voucher Filters',
      ...FULL_SECTION,
      fieldCol: ONE_LINE_FROM_XL,
      fields: [
        {
          name: 'documentTypeIds',
          label: 'Voucher Type',
          type: 'searchableMultiselectDropdown',
          options: documentTypes,
          required: true
        },
        {
          name: 'referenceCode',
          label: 'Reference Number',
          type: 'text',
          placeholder: 'Enter reference number'
        },
        {
          name: 'narration',
          label: 'Particular',
          type: 'text',
          placeholder: 'Enter Particular'
        },
        ...(isGl
          ? [
              {
                name: 'accountType',
                label: 'Account Type',
                type: 'searchableDropdown',
                options: accountTypes,
                labelKey: 'name',
                valueKey: 'code',
                isLoading: accountTypesLoading,
                onChange: handleAccountTypeChange
              },
              {
                name: 'oppositeAccountIds',
                label: 'Opposite GL / Sub GL',
                type: 'searchableMultiselectDropdown',
                options: oppositeOptions,
                isLoading: oppositeLoading,
                required: !!accountType
              }
            ]
          : []),
        {
          name: 'isWithRectifyingEntries',
          type: 'checkbox',
          text: 'With Rectifying Entries',
          col: CHECKBOX_COL,
          startsRow: true
        },
        {
          name: 'isWithUnposted',
          type: 'checkbox',
          text: 'With Unposted Entries',
          col: CHECKBOX_COL
        }
      ]
    }
  ];

  const typeProps = (field) => {
    switch (field.type) {
      case 'datePicker':
        return { canEdit: true };
      case 'checkbox':
        return { text: field.text };
      case 'radioGroup':
        return {
          options: currencyOptions,
          dataLabel: 'label',
          dataValue: 'value'
        };
      case 'searchableDropdown':
        return field.isDynamic
          ? {
              isClearable: true,
              optionMaxWidth: '400px',
              options: getDimensionOptions(field),
              onChangeHandler: (item) => handleDimensionChange(field, item)
            }
          : {
              isClearable: true,
              optionMaxWidth: '400px',
              options: field.options,
              labelKey: field.labelKey,
              valueKey: field.valueKey,
              isLoading: field.isLoading,
              readOnly: field.readOnly,
              onChangeHandler: field.onChange
            };
      case 'searchableMultiselectDropdown':
        return { options: field.options ?? [], isLoading: field.isLoading };
      default:
        return {};
    }
  };

  const renderField = (field, fieldCol) => (
    <Fragment key={field.name}>
      {/* Bootstrap's column break; m-0 drops the row gutter's top margin. */}
      {field.startsRow && <div className="w-100 m-0" aria-hidden="true" />}
      <Col {...(field.col ?? fieldCol)}>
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
          {...typeProps(field)}
        />
      </Col>
    </Fragment>
  );

  const showDimensions = dimensionLoading || dimensionFields.length > 0;

  return (
    <form onSubmit={handleSubmit(submit)}>
      <Row>
        {sections.map((section) => (
          <FilterSection
            key={section.name}
            title={section.title}
            col={section.col}>
            {section.fields.map((field) =>
              renderField(field, section.fieldCol)
            )}
          </FilterSection>
        ))}

        {showDimensions && (
          <FilterSection
            title="Dimensions"
            col={FULL_SECTION.col}
            afterFields={
              dimensionLoading && (
                <InputLoaderSkeleton
                  count={4}
                  lg={DIMENSION_FIELD_COL.lg}
                  xl={DIMENSION_FIELD_COL.xl}
                  xxl={DIMENSION_FIELD_COL.xxl}
                />
              )
            }>
            {!dimensionLoading &&
              dimensionFields.map((field) =>
                renderField(field, DIMENSION_FIELD_COL)
              )}
          </FilterSection>
        )}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        {/* Back to this tab's starting values - for an arrival from another
            report, the values it brought. */}
        <Button type="button" variant="danger" onClick={() => reset()}>
          Clear
        </Button>

        <Button type="submit" variant="success">
          Preview
        </Button>
      </div>
    </form>
  );
};

/* ── Tab container: waits for the lists the defaults are built from ─────── */

/**
 * One ledger tab. Voucher types (and recon GLs on the party tabs) default to
 * ALL selected, so the form is created only once those lists are in - its
 * initial values are then complete from the start, with no later reset to
 * race the user's typing.
 *
 * `incoming` / `resolvedDimensions`: the filter another report navigated in
 * with, for the tab it opened only (null otherwise). It refills the form and
 * runs the report once.
 */
const LedgerFilterForm = ({
  ledger,
  incoming = null,
  resolvedDimensions = null,
  onSubmit,
  documentTypes = [],
  documentTypesSettled = false,
  dimensionFields = [],
  dimensionLoading = false
}) => {
  const { isActiveBranchConsolidated, activeBranch, operationalBranchesOnly } =
    useBranches();

  const {
    data: reconData,
    isSuccess: reconLoaded,
    isError: reconFailed
  } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${ledger.type}&branchIds=${activeBranch?.branchId}`,
    {},
    ledger.hasReconGl
  );
  const reconGls = useMemo(
    () =>
      reconData?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? [],
    [reconData]
  );

  const isReady =
    documentTypesSettled && (!ledger.hasReconGl || reconLoaded || reconFailed);

  if (!isReady) {
    return <InputLoaderSkeleton count={8} lg={6} xl={3} />;
  }

  const defaultBranches = isActiveBranchConsolidated
    ? operationalBranchesOnly
    : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }];

  // A carried-in branch list is matched back against this user's operational
  // branches; when nothing matches (e.g. the sender's active branch is a
  // HeadOffice), fall back to the default so the form stays usable.
  const carriedBranches = getPreselectedBranchArrOptions(
    incoming?.branchIds,
    operationalBranchesOnly
  );

  const initialValues = buildInitialValues({
    ledger,
    incoming: incoming ?? {},
    resolvedDimensions: resolvedDimensions ?? {},
    documentTypes,
    reconGls,
    branchIds: carriedBranches?.length > 0 ? carriedBranches : defaultBranches,
    currencyCode: isActiveBranchConsolidated
      ? 'bdt'
      : activeBranch?.currencyCode?.toLowerCase()
  });

  return (
    <LedgerForm
      ledger={ledger}
      initialValues={initialValues}
      restoredDimensions={resolvedDimensions}
      autoSubmit={!!incoming}
      onSubmit={onSubmit}
      documentTypes={documentTypes}
      reconGls={reconGls}
      dimensionFields={dimensionFields}
      dimensionLoading={dimensionLoading}
    />
  );
};

export default LedgerFilterForm;
