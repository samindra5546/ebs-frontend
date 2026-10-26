// --- third-party packages ---
import { MdCheckCircle } from 'react-icons/md';

// --- @reconciliation module ---
import InfoPopover from '@reconciliation/components/InfoPopover';

// --- local ---
import { DATE_FORMAT_CODES, DATE_FORMAT_EXAMPLES } from './dateFormats';

const CHIP_STYLE = {
  border: '1px solid var(--border-color)',
  backgroundColor: 'var(--card-bg)',
  color: 'var(--text-main)'
};
const MATCH_STYLE = {
  border: '1px solid var(--success)',
  backgroundColor: 'color-mix(in srgb, var(--success) 12%, var(--card-bg))',
  color: 'var(--text-main)'
};
const SELECTED_STYLE = { boxShadow: 'inset 0 0 0 1px var(--text-main)' };

/** Same height as the input beside it, so the icon sits centred on it. */
const ICON_BUTTON_STYLE = { height: '2.7rem' };

/**
 * An (i) beside Date Formats, opening the format guide (InfoPopover):
 * clickable "in the file -> format" chips and the format codes spelt out.
 * After a preview, the formats that read the file's own dates are
 * highlighted (`matches` - see suggestDateFormats), and the icon turns green
 * to say there is one. Picking a chip fills the field and closes it.
 *
 * @param value   the current Date Formats - its chip is marked
 * @param matches formats that read the sample file's dates, if previewed
 * @param sample  one of the file's dates, to show beside the matches
 * @param onPick  (format) - fill Date Formats with it
 */
const DateFormatGuide = ({ value, matches = [], sample, onPick }) => {
  const current = typeof value === 'string' ? value.trim() : '';

  return (
    <InfoPopover
      title="Pick the one that looks like the dates in your file"
      ariaLabel="Date format help"
      tone={matches.length > 0 ? 'success' : 'info'}
      tooltip={
        matches.length > 0
          ? `${matches.join(' or ')} reads your file`
          : undefined
      }
      // Wide enough for the chips to sit three across.
      maxWidth="46rem"
      buttonStyle={ICON_BUTTON_STYLE}
      testId="bank-statement-format-date-help"
      popoverTestId="bank-statement-format-date-guide">
      {(close) => (
        <>
          {sample && (
            <div
              className="mb-2"
              data-testid="bank-statement-format-date-guide-sample">
              Your file&rsquo;s dates look like{' '}
              <span className="font-monospace fw-semibold">{sample}</span>
              {matches.length === 0 &&
                ' - none of these read them; type the format yourself.'}
              {matches.length === 1 && ' - the highlighted format reads them.'}
              {matches.length > 1 && ' - the highlighted formats read them.'}
            </div>
          )}

          <div className="d-flex flex-wrap gap-1 mb-2">
            {DATE_FORMAT_EXAMPLES.map(({ format, example }) => {
              const isMatch = matches.includes(format);
              const isCurrent = current === format;
              return (
                <button
                  key={format}
                  type="button"
                  className="btn btn-sm d-inline-flex align-items-center gap-1 fs-12"
                  style={{
                    ...(isMatch ? MATCH_STYLE : CHIP_STYLE),
                    ...(isCurrent && SELECTED_STYLE)
                  }}
                  title={`Use ${format}`}
                  aria-pressed={isCurrent}
                  onClick={() => {
                    onPick(format);
                    close();
                  }}
                  data-testid={`date-format-${format}`}
                  data-match={isMatch || undefined}>
                  {isMatch && (
                    <MdCheckCircle
                      size={14}
                      color="var(--success)"
                      aria-label="reads your file"
                    />
                  )}
                  <span className="text-muted">{example}</span>
                  <span aria-hidden="true">&rarr;</span>
                  <span className="font-monospace fw-bold">{format}</span>
                </button>
              );
            })}
          </div>

          <div className="text-muted">
            {DATE_FORMAT_CODES.map(({ code, meaning }, index) => (
              <span key={code}>
                {index > 0 && ' · '}
                <span className="font-monospace fw-semibold">{code}</span>{' '}
                {meaning}
              </span>
            ))}
          </div>
          <div className="text-muted mt-1">
            Letters are case-sensitive:{' '}
            <span className="font-monospace">DD</span> and{' '}
            <span className="font-monospace">YYYY</span> are not codes, and{' '}
            <span className="font-monospace">mm</span> means minutes. Dashes,
            slashes, dots and spaces must match the file exactly.
          </div>
        </>
      )}
    </InfoPopover>
  );
};

export default DateFormatGuide;
