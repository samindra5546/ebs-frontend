// --- third-party packages ---
import React, { Fragment, useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { DatePicker } from 'rsuite';

// Placeholders are a FORMAT HINT, never a date. They used to be today's date,
// which made an empty field - usually a required one - look already filled:
// users read "30 Sep 2026" as set, pressed Preview, and got "From Date is
// required". A hint can't be mistaken for a value, and since it mirrors
// `format` below it also tells someone typing (canEdit) what to enter.
// A field that should genuinely START at today needs a real default value
// instead, as Voucher Date has.
const DATE_HINT = 'DD MMM YYYY';
const DATETIME_HINT = 'DD MMM YYYY - HH:MM AM';

// Wheel over the open calendar steps the month: up = previous, down = next.
// It clicks the calendar's own arrow buttons, so rsuite's disabled-month
// handling and onNextMonth/onPrevMonth behave exactly as with a mouse click.
// rsuite prepends `rs-` to classPrefix, so match on the stable suffix.
const POPUP_SELECTOR = '[class*="custom-date-picker-popup-date"]';
const YEAR_MONTH_SELECTOR = '[class*="month-dropdown"]';
const WHEEL_THROTTLE_MS = 150; // a trackpad flick fires dozens of events

const useMonthWheel = (isOpen) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    let lastStep = 0;
    const onWheel = (e) => {
      const popup = e.target?.closest?.(POPUP_SELECTOR);
      if (!popup || !e.deltaY) return;
      // The month/year chooser is its own scrollable list - leave it alone.
      if (e.target.closest(YEAR_MONTH_SELECTOR)) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastStep < WHEEL_THROTTLE_MS) return;
      lastStep = now;
      popup
        .querySelector(
          `[aria-label="${e.deltaY < 0 ? 'Previous month' : 'Next month'}"]`
        )
        ?.click();
    };
    document.addEventListener('wheel', onWheel, { passive: false });
    return () => document.removeEventListener('wheel', onWheel);
  }, [isOpen]);
};

const AccDatePickerController = ({
  name = '',
  control = {},
  defaultValue = null,
  min = null,
  max = null,
  readOnly = false,
  dateOnly = true,
  disabledOkBtn = true,
  onDateSelect = () => {},
  canEdit = false,
  weekEnds = '', //Pass prop like this 'Fri,Sat,Wed',
  holidays = '',
  showError = true,
  // Optional override; defaults to the format hint above.
  placeholder
}) => {
  const [isOpen, setIsOpen] = useState(false);
  useMonthWheel(isOpen);

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={parseDefaultInputValue(defaultValue)}
      render={({
        field: { value: fieldValue, onChange: fieldOnChange },
        fieldState: { error }
      }) => {
        return (
          <Fragment>
            <DatePicker
              editable={canEdit}
              disabled={readOnly}
              readOnly={readOnly}
              id={`input-${name}`}
              placeholder={
                placeholder ?? (dateOnly ? DATE_HINT : DATETIME_HINT)
              }
              classPrefix="custom-date-picker"
              // className="date-picker-small-font"
              type="datetime-local"
              showMeridian={true}
              format={dateOnly ? 'dd MMM yyyy' : 'dd MMM yyyy - HH:mm aa'}
              shouldDisableDate={(date) =>
                handleDateDisable(min, max, date, weekEnds, holidays)
              }
              // shouldDisableHour={(hour, date) =>
              //   handleHourDisable(min, max, hour, date)
              // }
              // shouldDisableMinute={(minute, date) =>
              //   handleMinuteDisable(min, max, minute, date, weekEnds)
              // }
              value={getInputValue(fieldValue)}
              onChange={(value) => {
                fieldOnChange(value);
                onDateSelect(value);
              }}
              oneTap={disabledOkBtn}
              onEnter={() => setIsOpen(true)}
              onExit={() => setIsOpen(false)}
            />

            {error && showError && (
              <p className="text-danger m-0">{error?.message}</p>
            )}
          </Fragment>
        );
      }}
    />
  );
};

//#region Helper methods
const isSameDay = (date1, date2) =>
  date1.toDateString() === date2.toDateString();

const isSameHour = (date1, date2) =>
  isSameDay(date1, date2) && date1.getHours() === date2.getHours();

const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  if (fieldValue instanceof Date) return fieldValue;

  const currentValue = new Date(fieldValue);
  return currentValue.toString() !== 'Invalid Date'
    ? new Date(currentValue.toISOString().slice(0, -1))
    : null;
};

const parseDefaultInputValue = (fieldValue) => {
  if (
    !fieldValue ||
    (!(fieldValue instanceof Date) && typeof fieldValue !== 'string')
  ) {
    return null;
  }

  const currentValue =
    fieldValue instanceof Date ? fieldValue : new Date(fieldValue);

  return currentValue.toString() !== 'Invalid Date'
    ? new Date(
        currentValue.getTime() - currentValue.getTimezoneOffset() * 60000
      )
        .toISOString()
        .slice(0, 19)
        .concat('Z')
    : null;
};

// const handleInputValueChange = (value) => {
//   return value
//     ? new Date(value.getTime() - value.getTimezoneOffset() * 60000)
//         .toISOString()
//         .slice(0, 19)
//         .concat('Z')
//     : null;
// };

// console.log(weekEnds);

// const handleDateDisable = (min, max, currentDate, weekEnds) => {
//   const isDayDisabled = weekEnds
//     ?.split(',')
//     .map((day) => dayNameToIndex[day])
//     .includes(currentDate.getDay());

//   if (isDayDisabled) {
//     return true;
//   }

//   if (min && currentDate < new Date(min)) {
//     return true;
//   }

//   if (max && currentDate > new Date(max)) {
//     return true;
//   }

//   return false;
// };

/**
 * The single source of truth for "can this date be picked": min/max range plus
 * the concrete weekend and holiday dates the financial-period API returns.
 *
 * Exported so callers that need to SEED a date (rather than let the user pick
 * one) can ask the same question the picker asks, instead of reimplementing the
 * rule and drifting from it. See fnNearestAllowedVoucherDate.
 */
export const handleDateDisable = (min, max, date, weekEnds, holidays) => {
  const dayNameToIndex = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };

  const selectedDate = new Date(date);
  selectedDate.setHours(0, 0, 0, 0); // Normalize the time portion to avoid issues with time

  // Check if the selected date is in the disabled weekdays
  // if (weekEnds) {
  //   const isDayDisabled = weekEnds
  //     .split(',')
  //     .map((day) => dayNameToIndex[day.trim()])
  //     .includes(selectedDate.getDay());

  //   if (isDayDisabled) {
  //     return true;
  //   }
  // }

  if (holidays) {
    const isDayDisabled = holidays
      .split(',')
      .map((day) => {
        const holidayDate = new Date(day.trim());
        holidayDate.setHours(0, 0, 0, 0);
        // return holidayDate.getDay();
        return holidayDate.getTime();
      })
      // .includes(selectedDate.getDay());
      .includes(selectedDate.getTime());

    if (isDayDisabled) {
      return true;
    }
  }

  if (weekEnds) {
    const isDayDisabled = weekEnds
      .split(',')
      .map((day) => {
        const weekendDate = new Date(day.trim());
        weekendDate.setHours(0, 0, 0, 0);
        // return weekendDate.getDay();
        return weekendDate.getTime();
      })
      // .includes(selectedDate.getDay());
      .includes(selectedDate.getTime());

    if (isDayDisabled) {
      return true;
    }
  }

  // Check if the selected date is outside the min/max range
  let minDate, maxDate;

  if (min) {
    minDate = new Date(min);
    minDate.setHours(0, 0, 0, 0);
  }
  if (max) {
    maxDate = new Date(max);
    maxDate.setHours(23, 59, 59, 999);
  }

  const isMinValid = !!minDate;
  const isMaxValid = !!maxDate;

  if (isMinValid && isMaxValid) {
    return selectedDate < minDate || selectedDate > maxDate;
  } else if (isMinValid) {
    return selectedDate < minDate;
  } else if (isMaxValid) {
    return selectedDate > maxDate;
  }

  return false;
};

// const handleHourDisable = (min, max, hour, date) => {
//   if (!min && !max) {
//     return false;
//   }

//   const selectedDate = new Date(date);
//   let minDate = min ? new Date(min) : null;
//   let maxDate = max ? new Date(max) : null;

//   if (minDate && maxDate) {
//     return (
//       (isSameDay(selectedDate, minDate) && hour < minDate.getHours()) ||
//       (isSameDay(selectedDate, maxDate) && hour > maxDate.getHours())
//     );
//   } else if (minDate && isSameDay(selectedDate, minDate)) {
//     return hour < minDate.getHours();
//   } else if (maxDate && isSameDay(selectedDate, maxDate)) {
//     return hour > maxDate.getHours();
//   }

//   return false;
// };

// const handleMinuteDisable = (min, max, minute, date) => {
//   if (!min && !max) {
//     return false;
//   }

//   const selectedDate = new Date(date);
//   let minDate = min ? new Date(min) : null;
//   let maxDate = max ? new Date(max) : null;

//   if (minDate && maxDate) {
//     return (
//       (isSameHour(selectedDate, minDate) && minute < minDate.getMinutes()) ||
//       (isSameHour(selectedDate, maxDate) && minute > maxDate.getMinutes())
//     );
//   } else if (minDate && isSameHour(selectedDate, minDate)) {
//     return minute < minDate.getMinutes();
//   } else if (maxDate && isSameHour(selectedDate, maxDate)) {
//     return minute > maxDate.getMinutes();
//   }

//   return false;
// };
//#endregion

export default AccDatePickerController;
