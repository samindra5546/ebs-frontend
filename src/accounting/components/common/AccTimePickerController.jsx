// --- third-party packages ---
import { Fragment } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

// A format hint, never a time - same rule as AccDatePickerController's
// placeholders (an empty required field must not look filled in).
const TIME_HINT = 'HH:MM AM';

// "HH:mm" (24h) in the form; a trailing ":ss" from the API is tolerated.
const TIME_VALUE = /^(\d{1,2}):(\d{2})/;
const pad = (n) => String(n).padStart(2, '0');

const toPickerValue = (value) => {
  const match = TIME_VALUE.exec(String(value ?? ''));
  if (!match) return null;
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date;
};

const toFieldValue = (date) =>
  date instanceof Date && !Number.isNaN(date.getTime())
    ? `${pad(date.getHours())}:${pad(date.getMinutes())}`
    : '';

/**
 * A time-of-day field that looks and behaves like AccDatePickerController
 * (2026-11-09): the same rsuite DatePicker and `classPrefix`, so the input
 * matches the date fields beside it, and the open list's selected hour /
 * minute / AM-PM uses the same colour as a selected date (rsuite paints both
 * with --rs-bg-active, themed in _ui-react-suits.scss). A native
 * <input type="time"> could not do that - its pop-up is drawn by the browser
 * and takes no page CSS.
 *
 * The form keeps the time as an "HH:mm" (24h) STRING - the picker's Date is
 * converted at the boundary - so schemas and payloads built for a native time
 * input work unchanged. Shown as 12h with AM / PM.
 */
const AccTimePickerController = ({
  name = '',
  control = {},
  id,
  readOnly = false,
  canEdit = true,
  showError = true,
  placeholder = TIME_HINT
}) => (
  <Controller
    name={name}
    control={control}
    render={({ field: { value, onChange }, fieldState: { error } }) => (
      <Fragment>
        <DatePicker
          id={id ?? `input-${name}`}
          editable={canEdit}
          disabled={readOnly}
          readOnly={readOnly}
          placeholder={placeholder}
          classPrefix="custom-date-picker"
          format="hh:mm aa"
          // 12h hour column + AM / PM column. The format alone only changes
          // the TEXT; the columns stay 24h without this. (`showMeridian` is
          // the deprecated spelling of the same prop.)
          showMeridiem
          // Opens above the field when there is no room below (e.g. the last
          // row of a modal near the bottom of the screen), and is shifted back
          // inside the viewport instead of running off it.
          placement="autoVerticalStart"
          preventOverflow
          value={toPickerValue(value)}
          onChange={(date) => onChange(toFieldValue(date))}
        />

        {error && showError && (
          <p className="text-danger m-0">{error?.message}</p>
        )}
      </Fragment>
    )}
  />
);

export default AccTimePickerController;
