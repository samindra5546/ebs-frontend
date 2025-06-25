import * as yup from 'yup';
import moment from 'moment';

// common schema for hotel reports (Booking, Void, Refund)
export const hotelReportSchema = yup.object({
  dateType: yup.string().required('Date Type is required'),
  fromDate: yup
    .string()
    .when('dateType', {
      is: (dateType) => Boolean(dateType),
      then: (schema) => schema.required('From Date is required'),
      otherwise: (schema) => schema.optional()
    })
    .test(
      'minToday',
      'From date cannot be greater than today',
      (value, context) => {
        if (value && context.parent.dateType === '1') {
          return moment(value).isSameOrBefore(moment(), 'day');
        }
        return true;
      }
    ),
  toDate: yup
    .string()
    .when('dateType', {
      is: (dateType) => Boolean(dateType),
      then: (schema) => schema.required('To Date is required'),
      otherwise: (schema) => schema.optional()
    })
    .test(
      'minFromDate',
      'To date cannot be less than from date',
      function (value) {
        const fromDate = this.parent.fromDate;
        return !!value && !!fromDate
          ? moment(value).isSameOrAfter(moment(fromDate))
          : true;
      }
    ),
  hotelName: yup.string().trim().optional()
});

// default values for hotel report forms
export const hotelReportDefaultValues = {
  dateType: '',
  fromDate: '',
  toDate: '',
  hotelName: ''
};

// common handler for date type change and resetting date fields
export const handleDateTypeChange = (
  event,
  onChange,
  watchDateType,
  setValue
) => {
  const prevDateTypeValue = watchDateType;
  const newDateTypeValue = event.target.value;

  onChange(event);

  if (
    !newDateTypeValue ||
    !prevDateTypeValue ||
    newDateTypeValue === '1' ||
    prevDateTypeValue === '1'
  ) {
    setValue('fromDate', '');
    setValue('toDate', '');
  }
};

// creates common search fields configuration for report filters
export const createReportSearchFields = (
  dateTypeList,
  watchDateType,
  setValue,
  trigger,
  { CustomSelect, CustomDatePicker, CustomInput }
) => [
  {
    name: 'dateType',
    controller: CustomSelect,
    required: true,
    inputProps: {
      options: dateTypeList,
      hideLabel: true,
      placeholder: 'Select Date Type',
      isRequired: true,
      isClearable: true,
      handleChange: (event, onChange) =>
        handleDateTypeChange(event, onChange, watchDateType, setValue)
    }
  },
  {
    name: 'fromDate',
    required: true,
    controller: CustomDatePicker,
    inputProps: {
      max: watchDateType === '1' ? new Date() : null,
      dateOnly: true,
      hideLabel: true,
      disabled: !watchDateType,
      handleChange: (date, onChange) => {
        onChange(date);
        setTimeout(() => trigger('toDate'), 0);
      }
    }
  },
  {
    name: 'toDate',
    required: true,
    controller: CustomDatePicker,
    inputProps: {
      max: watchDateType === '1' ? new Date() : null,
      dateOnly: true,
      hideLabel: true,
      disabled: !watchDateType
    }
  },
  {
    name: 'hotelName',
    controller: CustomInput,
    inputProps: {
      hideLabel: true,
      placeholder: 'Hotel Name'
    }
  }
];

