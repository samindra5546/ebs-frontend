import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Controller } from 'react-hook-form';
import FormLabel from '../components/FormLabel';
import { DatePicker } from 'rsuite'; // Import your DatePickerController

/**
 * CustomDatePicker Component - A customizable date picker component using React Hook Form's Controller.
 *
 * @component
 *
 * @example
 * <CustomDatePicker
 *   name="datePicker"
 *   label="Select Date"
 *   defaultValue=""
 *   placeholder="Select a date"
 *   control={controlInstance}
 *   isRequired={true}
 *   showTimeInput={true}
 *   isRangePicker={false}
 *   separator="between"
 *   position="4/8"
 *   min={new Date('01-01-2000')}
 *   max={new Date()}
 * />
 */
const CustomDatePicker = ({
  control,
  name,
  label = '',
  min,
  max,
  defaultValue,
  isRequired = false,
  hideLabel = false,
  inlineLabel = true,
  isRangePicker = false, // Keep this as false since DatePickerController does not support range picker
  placeholder = '',
  size = 'medium',
  format = 'dd-MMM-yyyy - HH:mm',
  // format = 'dd.MM.yyyy', // You can update this based on rsuite format
  position = '4/8', // 4 columns for label & 8 columns for field
  separator = 'between',
  readOnly = false, // Passing readOnly as a prop to DatePickerController,
  isOKEnabled = true,
  customOnChange, // New custom onChange prop
  ...otherProps
}) => {
  const positionValue = useMemo(() => {
    const arr = position?.split('/');
    if (arr.length !== 2) {
      arr[1] = 12 - Number(arr[0]);
    }
    return arr;
  }, [position]);

  return (
    <div className={`row justify-content-${separator}`}>
      {!hideLabel && (
        <div
          className={inlineLabel ? `col-lg-${positionValue[0]}` : 'col-lg-12'}>
          <FormLabel title={label} id={name} required={isRequired} />
        </div>
      )}
      <div
        className={
          inlineLabel && !hideLabel ? `col-lg-${positionValue[1]}` : 'col-lg-12'
        }>
        <Controller
          name={name}
          control={control}
          defaultValue={defaultValue}
          render={({ field: { value, onChange }, fieldState: { error } }) => (
            <div className="w-100">
              {isRangePicker ? (
                //TODO:: Range Picker Need to be implemented
                <></>
              ) : (
                <DatePicker
                  name={name}
                  control={control}
                  defaultValue={defaultValue}
                  min={min}
                  max={max}
                  readOnly={readOnly}
                  dateOnly={!otherProps.showTimeInput} // Adjust dateOnly based on showTimeInput prop
                  onChange={customOnChange || onChange}
                  value={getInputValue(value)}
                  format={format}
                  placeholder={placeholder}
                  oneTap={!isOKEnabled}
                />
              )}

              {error && <p className="text-danger m-0">{error?.message}</p>}
            </div>
          )}
        />
      </div>
    </div>
  );
};

const getInputValue = (fieldValue) => {
  if (!fieldValue) return null;
  if (fieldValue instanceof Date) return fieldValue;

  const currentValue = new Date(fieldValue);
  return currentValue.toString() !== 'Invalid Date'
    ? new Date(currentValue.toISOString().slice(0, -1))
    : null;
};

export default CustomDatePicker;

// prettier-ignore
CustomDatePicker.propTypes = {
  name         : PropTypes.string.isRequired,
  label        : PropTypes.string,
  min          : PropTypes.instanceOf(Date),
  max          : PropTypes.instanceOf(Date),
  defaultValue : PropTypes.any,
  placeholder  : PropTypes.string,
  control      : PropTypes.object.isRequired,
  isRequired   : PropTypes.bool,
  hideLabel    : PropTypes.bool,
  inlineLabel  : PropTypes.bool,
  isRangePicker: PropTypes.bool,
  readOnly     : PropTypes.bool,
  size         : PropTypes.oneOf(['small', 'medium', 'large']),
  format       : PropTypes.string,
  position     : PropTypes.string,
  separator    : PropTypes.oneOf(['start', 'center', 'end', 'between', 'around']),
  otherProps   : PropTypes.any
};

