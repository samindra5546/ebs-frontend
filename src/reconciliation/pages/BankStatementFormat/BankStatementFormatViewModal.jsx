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
import FormatSettingsSummary from './FormatSettingsSummary';

/**
 * One bank statement format, read-only - opened from the list's View action.
 *
 * Fetches `BankStatementFormat/Get/{id}` rather than trusting the list row, so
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
        <FormatSettingsSummary format={details} />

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
