// --- third-party packages ---
import { Button } from 'react-bootstrap';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useLazyGet from '@reconciliation/hooks/use-lazy-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import Loading from '@accounting/components/common/Loading';
import { formatDateWithTime12H } from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import FormatStatusBadge from './FormatStatusBadge';

/**
 * What the modal shows, grouped the way the format is used when a statement
 * is read: which bank, where in the file the data sits, the CSV-only
 * options, which header each field comes from, and how values are parsed.
 * Keys are `BankStatementFormat/{id}`'s own field names.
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
 * One bank statement format, read-only - opened from the list's View action.
 *
 * Fetches `BankStatementFormat/{id}` rather than trusting the list row, so
 * the modal always shows the stored format. The row is still used for the
 * subtitle, which is therefore there before the request answers. All server
 * text renders as React text nodes, never markup.
 *
 * @param format the list row - only `id`, `bankName`, `bankCode` are read
 */
const BankStatementFormatViewModal = ({ format, onClose }) => {
  const { BANK_STATEMENT_FORMAT_DETAILS } = BREADCRUMB_TEXT.bankStatementFormat;

  const { data, isLoading, error, refetch } = useLazyGet(
    `${API.BANK_STATEMENT_FORMAT_GET}/${format?.id}`,
    format?.id
  );

  const details = data?.data;

  const subtitle = [
    format?.bankName,
    format?.bankCode && `(${format.bankCode})`
  ]
    .filter(Boolean)
    .join(' ');

  const renderBody = () => {
    if (isLoading) return <Loading />;
    // Only when there is nothing to show: a failed background refetch of a
    // format already loaded keeps showing it.
    if (!details) {
      return (
        <div
          className="text-danger fs-12"
          data-testid="bank-statement-format-view-failed">
          {error?.message || 'The bank statement format could not be loaded.'}{' '}
          <Button
            type="button"
            variant="link"
            size="sm"
            className="p-0 align-baseline"
            onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      );
    }

    return (
      <>
        {SECTIONS.map((section) => (
          <section
            key={section.key}
            className="rounded p-3 mb-3"
            style={SECTION_STYLE}
            data-testid={`bank-statement-format-section-${section.key}`}>
            <h6 className="fw-bold mb-1">{section.title}</h6>
            {section.note && (
              <p className="text-muted fs-12 mb-2">{section.note}</p>
            )}
            <div className="row g-3">
              {section.fields.map((field) => (
                <div
                  className="col-12 col-sm-6 col-lg-4"
                  key={field.key}
                  data-testid={`bank-statement-format-field-${field.key}`}>
                  <div className="text-muted fs-12">{field.label}</div>
                  <div className="fw-semibold text-break">
                    {renderValue(field, details?.[field.key])}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="d-flex flex-wrap gap-3 text-muted fs-12">
          {details?.createdDate && (
            <span>Created {formatDateWithTime12H(details.createdDate)}</span>
          )}
          {details?.modifiedDate && (
            <span>
              Last modified {formatDateWithTime12H(details.modifiedDate)}
            </span>
          )}
        </div>
      </>
    );
  };

  return (
    <CommonModal
      show={true}
      size="lg"
      onClose={onClose}
      title={BANK_STATEMENT_FORMAT_DETAILS}
      showCloseButton={true}
      closeOnEscape={true}
      testId="bank-statement-format-view">
      {subtitle && <p className="text-muted fs-12 mb-3">{subtitle}</p>}
      {renderBody()}
    </CommonModal>
  );
};

export default BankStatementFormatViewModal;
