// --- local ---
import FormatStatusBadge from './FormatStatusBadge';

/**
 * A format's settings, grouped the way the format is used when a statement
 * is read: which bank, where in the file the data sits, the CSV-only
 * options, which header each field comes from, and how values are parsed.
 * Keys are `BankStatementFormat/Get/{id}`'s own field names - the Save DTO's,
 * so the create / edit form's values render here too.
 *
 * `kind` picks the renderer (renderValue); absent = the value as text.
 */
const SECTIONS = [
  {
    key: 'bank',
    title: 'Bank',
    fields: [
      { key: 'bankName', label: 'Bank Name' },
      { key: 'bankCode', label: 'Bank Code' },
      { key: 'isActive', label: 'Status', kind: 'status' }
    ]
  },
  {
    key: 'layout',
    title: 'File Layout',
    fields: [
      { key: 'sheetIndex', label: 'Sheet Index' },
      { key: 'headerRowNumber', label: 'Header Row Index' },
      { key: 'dataStartRowNumber', label: 'Data Start Row Index' },
      { key: 'isNewestFirst', label: 'Row Order', kind: 'rowOrder' }
    ]
  },
  {
    key: 'csv',
    title: 'CSV Options',
    fields: [
      { key: 'csvDelimiter', label: 'Delimiter', kind: 'delimiter' },
      { key: 'csvHeadColumnCount', label: 'Head Column Count' },
      { key: 'csvTailColumnCount', label: 'Tail Column Count' }
    ]
  },
  {
    key: 'columns',
    title: 'Column Mapping',
    note: 'The header in the statement file each field is read from.',
    fields: [
      { key: 'dateColumn', label: 'Date' },
      { key: 'valueDateColumn', label: 'Value Date' },
      { key: 'descriptionColumn', label: 'Description' },
      { key: 'secondaryDescriptionColumn', label: 'Secondary Description' },
      { key: 'debitColumn', label: 'Debit' },
      { key: 'creditColumn', label: 'Credit' },
      { key: 'balanceColumn', label: 'Balance' },
      { key: 'chequeNumberColumn', label: 'Cheque Number' },
      { key: 'referenceColumn', label: 'Reference' }
    ]
  },
  {
    key: 'parsing',
    title: 'Parsing Rules',
    fields: [
      { key: 'dateFormats', label: 'Date Formats', kind: 'code' },
      { key: 'referencePattern', label: 'Reference Pattern', kind: 'code' }
    ]
  }
];

/** Delimiters that would otherwise render as blank space. */
const DELIMITER_NAMES = { '\t': 'Tab', ' ': 'Space' };

/** Border inline - the module's other panels do the same (BankRunPairedLines). */
const SECTION_STYLE = { border: '1px solid var(--border-color)' };

/** `0` is a real index (the first sheet), so only null / '' count as unset. */
const isBlank = (value) =>
  value === null || value === undefined || value === '';

const renderValue = (field, value) => {
  if (isBlank(value)) return <span className="text-muted">Not set</span>;

  switch (field.kind) {
    case 'status':
      return <FormatStatusBadge isActive={value} />;
    case 'rowOrder':
      return value ? 'Newest first' : 'Oldest first';
    case 'delimiter':
      return (
        DELIMITER_NAMES[value] ?? (
          <span className="font-monospace">{value}</span>
        )
      );
    case 'code':
      // Formats and regex patterns - monospace so every character reads.
      return <span className="font-monospace">{value}</span>;
    default:
      return String(value);
  }
};

/**
 * The sections, read-only - the View modal shows them all; the edit page,
 * before a sample file is previewed, all but Bank (which it edits above).
 * All server text renders as React text nodes, never markup.
 *
 * @param format      the format (or the form's values)
 * @param sectionKeys which sections, in SECTIONS order; default all
 */
const FormatSettingsSummary = ({ format, sectionKeys }) =>
  SECTIONS.filter(
    (section) => !sectionKeys || sectionKeys.includes(section.key)
  ).map((section) => (
    <section
      key={section.key}
      className="rounded p-3 mb-3"
      style={SECTION_STYLE}
      data-testid={`bank-statement-format-section-${section.key}`}>
      <h6 className="fw-bold mb-1">{section.title}</h6>
      {section.note && <p className="text-muted fs-12 mb-2">{section.note}</p>}
      <div className="row g-3">
        {section.fields.map((field) => (
          <div
            className="col-12 col-sm-6 col-lg-4"
            key={field.key}
            data-testid={`bank-statement-format-field-${field.key}`}>
            <div className="text-muted fs-12">{field.label}</div>
            <div className="fw-semibold text-break">
              {renderValue(field, format?.[field.key])}
            </div>
          </div>
        ))}
      </div>
    </section>
  ));

export default FormatSettingsSummary;
