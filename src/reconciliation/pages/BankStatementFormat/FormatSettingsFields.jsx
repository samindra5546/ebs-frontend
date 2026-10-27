// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Accordion } from 'react-bootstrap';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- local ---
import DateFormatGuide from './DateFormatGuide';
import {
  COLUMN_ROLES,
  CSV_DELIMITER_OPTIONS,
  wholeNumberInput
} from './formatSettings';

/*
 * NOT RENDERED since 2026-10-27 (user): the format is no longer typed in.
 * Preview detects it, the file grid adjusts it, and only an ambiguous date
 * format is picked by hand - so these fields only repeated what the screen
 * already does. Kept whole, not deleted: to bring them back, uncomment the
 * import and the render marked "2026-10-27" in BankStatementFormatForm.jsx.
 * (FieldHint is still used by the page.)
 */

const MORE_OPTIONS_KEY = 'more-options';

/** Two fields across from sm up - the form column is the narrower one. */
const FIELD_COL = 'col-12 col-sm-6';

/**
 * `digits` marks a whole-number field: a text input cleaned to at most that
 * many digits as it is typed (wholeNumberInput) - never `type: 'number'`,
 * which takes a "-" and so a negative row.
 */
const ROW_FIELDS = [
  {
    name: 'headerRowNumber',
    label: 'Header Row',
    digits: 4,
    required: true,
    hint: 'The row with the column headers'
  },
  {
    name: 'dataStartRowNumber',
    label: 'Data Starts at Row',
    digits: 4,
    required: true,
    hint: 'The first transaction row'
  }
];

const toColumnField = (role) => ({
  name: role.field,
  label: `${role.label} Column`,
  required: role.required
});
/**
 * The columns in view: the four required ones plus Balance and Reference
 * (user, 2026-10-26). The rest wait in "More options".
 */
const COLUMNS_IN_VIEW = new Set(['balanceColumn', 'referenceColumn']);
const isColumnInView = (role) =>
  role.required || COLUMNS_IN_VIEW.has(role.field);

const COLUMN_FIELDS_IN_VIEW =
  COLUMN_ROLES.filter(isColumnInView).map(toColumnField);
const MORE_COLUMN_FIELDS = COLUMN_ROLES.filter(
  (role) => !isColumnInView(role)
).map(toColumnField);

/** In view, not in "More options" (user, 2026-10-26) - a wrong one skips every row. */
const DATE_FORMATS_FIELD = {
  name: 'dateFormats',
  label: 'Date Formats',
  placeholder: 'e.g. dd-MMM-yyyy'
};

const REFERENCE_PATTERN_FIELD = {
  name: 'referencePattern',
  label: 'Reference Pattern',
  placeholder: 'Optional regular expression',
  hint: 'Up to 300 characters'
};

const SHEET_INDEX_FIELD = {
  name: 'sheetIndex',
  label: 'Sheet Index',
  digits: 2,
  required: true,
  hint: '0 is the first sheet'
};

const CSV_COUNT_FIELDS = [
  { name: 'csvHeadColumnCount', label: 'Head Column Count', digits: 3 },
  { name: 'csvTailColumnCount', label: 'Tail Column Count', digits: 3 }
];

/** Every field inside "More options" - it opens when one has an error. */
const MORE_OPTION_NAMES = [
  ...MORE_COLUMN_FIELDS.map((field) => field.name),
  REFERENCE_PATTERN_FIELD.name,
  SHEET_INDEX_FIELD.name,
  'csvDelimiter',
  ...CSV_COUNT_FIELDS.map((field) => field.name)
];

const hasText = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

/**
 * What is set inside "More options", one line - so a closed section still
 * says what it holds (a balance column, say) without being opened.
 */
const moreOptionsSummary = (values) => {
  const parts = MORE_COLUMN_FIELDS.filter((f) => hasText(values?.[f.name])).map(
    (f) => `${f.label.replace(/ Column$/, '')}: ${values[f.name]}`
  );
  if (hasText(values?.referencePattern))
    parts.push(`Reference pattern: ${values.referencePattern}`);
  if (hasText(values?.sheetIndex) && Number(values.sheetIndex) !== 0)
    parts.push(`Sheet ${values.sheetIndex}`);
  const delimiter = CSV_DELIMITER_OPTIONS.find(
    (option) => option.id === values?.csvDelimiter
  );
  if (hasText(values?.csvDelimiter))
    parts.push(`Delimiter: ${delimiter?.name ?? values.csvDelimiter}`);
  return parts.join(' · ');
};

/**
 * A field's explanation, muted. Not CommonInputFields' `helpingText`: in the
 * floating-label layout that renders `text-danger`, so a hint reads as an
 * error.
 */
export const FieldHint = ({ name, children }) => (
  <small
    className="text-muted d-block fs-12"
    data-testid={`field-${name}-hint`}>
    {children}
  </small>
);

const SectionTitle = ({ title, note }) => (
  <div className="mt-4 mb-2">
    <h5 className="fw-bold mb-0">{title}</h5>
    {note && <div className="text-muted fs-12">{note}</div>}
  </div>
);

/**
 * The format's reading settings as typed-in fields: rows, columns, dates,
 * and a closed "More options" (user, 2026-10-26) with the rest.
 *
 * @param values         the live form values
 * @param savedDelimiter a saved delimiter outside the usual four
 * @param dateSamples    the sample file's dates, for DateFormatGuide
 * @param dateMatches    the formats that read them
 * @param onPickDate     (format) - a format picked in DateFormatGuide
 */
const FormatSettingsFields = ({
  control,
  errors,
  submitCount,
  values,
  savedDelimiter,
  dateSamples = [],
  dateMatches = [],
  onPickDate
}) => {
  /** A saved delimiter outside the usual four still shows as itself. */
  const delimiterOptions = useMemo(() => {
    if (
      !savedDelimiter ||
      CSV_DELIMITER_OPTIONS.some((option) => option.id === savedDelimiter)
    )
      return CSV_DELIMITER_OPTIONS;
    return [
      ...CSV_DELIMITER_OPTIONS,
      { id: savedDelimiter, name: `"${savedDelimiter}"` }
    ];
  }, [savedDelimiter]);

  /** "More options" - closed by default (user, 2026-10-26). */
  const [moreOpen, setMoreOpen] = useState(false);

  // Opens on a validation error inside it - closed, the error is invisible
  // and Preview just looks like it did nothing. `submitCount` re-opens it on
  // every failed attempt, so closing it again still sticks until the next.
  const hasMoreOptionError = MORE_OPTION_NAMES.some((name) => errors?.[name]);
  useEffect(() => {
    if (hasMoreOptionError) setMoreOpen(true);
  }, [hasMoreOptionError, submitCount]);

  const renderField = (field, extra = {}) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        name={field.name}
        label={field.label}
        type={field.type ?? 'text'}
        placeholder={field.placeholder}
        required={field.required}
        {...(field.digits && {
          inputMode: 'numeric',
          onChangeCustom: wholeNumberInput(field.digits)
        })}
        floatingLabel
        noBottomMargin
        errors={errors}
        control={control}
        {...extra}
      />
      {field.hint && <FieldHint name={field.name}>{field.hint}</FieldHint>}
    </div>
  );

  const summary = moreOptionsSummary(values);

  return (
    <>
      <SectionTitle title="Rows" />
      <div className="row g-3">
        {ROW_FIELDS.map((field) => renderField(field))}
        <div className="col-12">
          <CommonInputFields
            name="isNewestFirst"
            type="checkbox"
            text="Rows are listed newest first"
            errors={errors}
            control={control}
          />
        </div>
      </div>

      <SectionTitle
        title="Columns"
        note="The header text for each, exactly as in the file - or pick it from the file in the preview."
      />
      <div className="row g-3">
        {COLUMN_FIELDS_IN_VIEW.map((field) => renderField(field))}
      </div>

      <SectionTitle title="Dates" />
      <div className="row g-3">
        {/* The guide is an (i) beside the input, opening on hover (user,
            2026-10-26) - not a panel under it. */}
        <div className={FIELD_COL}>
          <div className="d-flex align-items-end gap-2">
            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <CommonInputFields
                name={DATE_FORMATS_FIELD.name}
                label={DATE_FORMATS_FIELD.label}
                type="text"
                placeholder={DATE_FORMATS_FIELD.placeholder}
                floatingLabel
                noBottomMargin
                errors={errors}
                control={control}
              />
            </div>
            <DateFormatGuide
              value={values?.dateFormats}
              matches={dateMatches}
              sample={dateSamples[0]}
              onPick={onPickDate}
            />
          </div>
        </div>
      </div>

      <Accordion
        activeKey={moreOpen ? MORE_OPTIONS_KEY : null}
        onSelect={(key) => setMoreOpen(key === MORE_OPTIONS_KEY)}
        className="mt-4"
        data-testid="bank-statement-format-more-options">
        <Accordion.Item eventKey={MORE_OPTIONS_KEY}>
          <Accordion.Header>
            <span className="d-flex flex-column" style={{ minWidth: 0 }}>
              <span className="fw-bold">More options</span>
              <span
                className="text-muted fs-12 text-truncate"
                data-testid="bank-statement-format-more-summary">
                {summary ||
                  'Cheque number and value date columns, reference pattern, sheet, CSV'}
              </span>
            </span>
          </Accordion.Header>
          <Accordion.Body>
            <div className="fw-semibold mb-2">More columns</div>
            <div className="row g-3">
              {MORE_COLUMN_FIELDS.map((field) => renderField(field))}
            </div>

            <div className="fw-semibold mt-4 mb-2">Parsing</div>
            <div className="row g-3">
              {renderField(REFERENCE_PATTERN_FIELD)}
            </div>

            <div className="fw-semibold mt-4 mb-2">
              Excel
              <span className="text-muted fw-normal fs-12 ms-2">
                Excel files only
              </span>
            </div>
            <div className="row g-3">{renderField(SHEET_INDEX_FIELD)}</div>

            <div className="fw-semibold mt-4 mb-2">
              CSV
              <span className="text-muted fw-normal fs-12 ms-2">
                CSV files only
              </span>
            </div>
            <div className="row g-3">
              {renderField(
                { name: 'csvDelimiter', label: 'Delimiter' },
                {
                  type: 'searchableDropdown',
                  options: delimiterOptions,
                  labelKey: 'name',
                  valueKey: 'id',
                  isClearable: true,
                  placeholder: 'Default'
                }
              )}
              {CSV_COUNT_FIELDS.map((field) => renderField(field))}
            </div>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </>
  );
};

export default FormatSettingsFields;
