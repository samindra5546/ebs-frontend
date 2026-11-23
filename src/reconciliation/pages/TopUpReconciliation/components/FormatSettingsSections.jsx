// --- @reconciliation module ---
import DateFormatGuide from '@reconciliation/pages/BankStatementFormat/DateFormatGuide';
import { FieldHint } from '@reconciliation/pages/BankStatementFormat/FormatSettingsFields';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

const FIELD_COL = 'col-12 col-sm-6';

const DATE_FORMATS_FIELD = {
  name: 'dateFormats',
  label: 'Date Formats',
  placeholder: 'e.g. dd-MMM-yyyy',
  hint: 'Only when the dates are text, not Excel date cells'
};

const FormatSettingsSections = ({
  control,
  errors,
  values,
  extraSettings = [],
  dateSamples = [],
  dateMatches = [],
  onPickDate
}) => (
  <>
    <div className="mt-4 mb-2">
      <h5 className="fw-bold mb-0">Reading</h5>
      <div className="text-muted fs-12">
        Preview reads the file with row 1 as the header and row 2 as the first
        data row. Click a row number in the file to change them, and a header to
        say which column it is.
      </div>
    </div>
    <div className="row g-3">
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
        <FieldHint name={DATE_FORMATS_FIELD.name}>
          {DATE_FORMATS_FIELD.hint}
        </FieldHint>
      </div>
      {extraSettings.map((field) => (
        <div className={FIELD_COL} key={field.name}>
          <CommonInputFields
            name={field.name}
            label={field.label}
            type="text"
            placeholder={field.placeholder}
            required={field.required}
            disabled={field.disabled}
            nestedData
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
          />
          {field.hint && <FieldHint name={field.name}>{field.hint}</FieldHint>}
        </div>
      ))}
    </div>
  </>
);

export default FormatSettingsSections;
