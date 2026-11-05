// --- third-party packages ---
import React, { Fragment } from 'react';
import { Button, Col, Row } from 'react-bootstrap';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- local ---
import FilterSection from '../FilterComponents/FilterSection';

const { CLEAR, GEN_REP } = FORM_TEXTS;

/**
 * Renders one financial statement filter: its sections (FilterSection boxes,
 * like the other report filters), the cross-field error and Clear / Generate.
 * BalanceSheetFilter and IncomeStatementFilter each own their form - built
 * with useFinancialReportForm and passed in as `filter` - and their sections.
 *
 * Field flags, read here so the two statements share one set of rules:
 * - `summaryOnly` / `detailsOnly`: shown for that report view only.
 * - `startsRow`: begins a new grid row, so e.g. the checkboxes never slide up
 *   beside a half-width field.
 * - `col`: overrides the section's `fieldCol`.
 * - `isDynamic`: a company dimension (from useCompanyDimensions).
 * Branches render for a consolidated branch only.
 */
const FinancialFilterForm = ({
  filter,
  sections = [],
  isDetails = false,
  onReportViewChange,
  onSubmit,
  dimensionFields = [],
  dimensionLoading = false
}) => {
  const {
    form: {
      control,
      handleSubmit,
      formState: { errors }
    },
    currencyOptions,
    isActiveBranchConsolidated,
    getDimensionOptions,
    handleDimensionChange,
    resetToDefaults
  } = filter;

  const isStaticFieldShown = (field) => {
    if (field?.isDynamic) return false;
    if (field?.name === 'branchIds') return isActiveBranchConsolidated;
    if (field?.detailsOnly) return isDetails;
    if (field?.summaryOnly) return !isDetails;
    return true;
  };

  const typeProps = (field) => {
    switch (field?.type) {
      case 'datePicker':
        return { canEdit: true };
      case 'checkbox':
        return { text: field?.text };
      case 'radioGroup':
        return {
          // Only Currency is fed from the reporting-currency list; Report
          // Type declares its own options.
          options:
            field?.name === 'currencyCode' ? currencyOptions : field?.options,
          dataLabel: field?.dataLabel ?? 'label',
          dataValue: field?.dataValue ?? 'value',
          ...(field?.name === 'reportView' &&
            onReportViewChange && { onChangeCallback: onReportViewChange })
        };
      case 'searchableDropdown':
        return {
          options: field?.options,
          labelKey: field?.labelKey ?? 'name',
          valueKey: field?.valueKey ?? 'id',
          isClearable: field?.isClearable ?? false
        };
      case 'searchableMultiselectDropdown':
        return {
          options: field?.options,
          disabled: !isActiveBranchConsolidated
        };
      default:
        return {};
    }
  };

  const dimensionProps = (field) => ({
    isClearable: true,
    optionMaxWidth: '300px',
    options: getDimensionOptions(field),
    onChangeHandler: (value) => handleDimensionChange(field, value)
  });

  const renderField = (field, section) => (
    <Fragment key={field?.name}>
      {/* Bootstrap's column break; m-0 drops the row gutter's top margin. */}
      {field?.startsRow && <div className="w-100 m-0" aria-hidden="true" />}
      <Col {...(field?.col ?? section?.fieldCol)}>
        <CommonInputFields
          name={field?.name}
          label={field?.label}
          type={field?.type}
          errors={errors}
          control={control}
          placeholder={field?.placeholder}
          required={field?.isRequired}
          floatingLabel
          noBottomMargin
          {...(field?.isDynamic ? dimensionProps(field) : typeProps(field))}
        />
      </Col>
    </Fragment>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Row>
        {sections.map((section) => {
          const staticFields = section?.options?.filter(isStaticFieldShown);
          const dimensionInputs = section?.containsDimensions
            ? section?.options?.filter((field) => field?.isDynamic)
            : [];
          const showSkeleton = section?.containsDimensions && dimensionLoading;
          const fieldCount =
            (staticFields?.length ?? 0) +
            (showSkeleton ? 0 : (dimensionInputs?.length ?? 0));

          // e.g. no dimensions configured on a non-consolidated branch.
          if (!fieldCount && !showSkeleton) return null;

          return (
            <FilterSection
              key={section?.name}
              title={section?.title}
              col={section?.col}
              afterFields={
                showSkeleton && (
                  <InputLoaderSkeleton
                    count={dimensionFields?.length || 4}
                    lg={section?.fieldCol?.lg}
                    xl={section?.fieldCol?.xl}
                    xxl={section?.fieldCol?.xxl}
                  />
                )
              }>
              {staticFields?.map((field) => renderField(field, section))}
              {!showSkeleton &&
                dimensionInputs?.map((field) => renderField(field, section))}
            </FilterSection>
          );
        })}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger m-0 pb-2 text-center">
          {errors?.['']?.message}
        </p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        <Button type="button" variant="danger" onClick={resetToDefaults}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default FinancialFilterForm;
