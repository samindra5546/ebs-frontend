import React from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import AccPageTitle from '../common/AccPageTitle';
import CommonInputFields from '../common/CommonInputFields';

function Voucher365() {
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty, dirtyFields },
    trigger
  } = useForm({});

  const {
    fields: transactionRow,
    append,
    remove,
    replace
    //resetField
  } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

  const submitJournal = (data) => {
    console.log(data);
  };

  const batchFields = [
    {
      type: 'text',
      name: 'batchCode',
      label: 'Batch Code',
      placeholder: 'Enter Batch Code',
      disabled: true,
      required: false
    },
    {
      type: 'datePicker',
      name: 'batchDate',
      label: 'Batch Date',
      // placeholder: 'Enter Batch Code',
      // disabled: false,
      required: true
    },
    {
      type: 'searchableDropdown',
      name: 'types',
      label: 'Types',
      // placeholder: 'Enter Batch Code',
      options: [{ name: 'Type 1', id: 500 }],
      disabled: true,
      required: false
    }
  ];
  return (
    <div>
      <AccPageTitle activeMenu={'Voucher365'} motherMenu={'Voucher Entry'} />

      <div className="card p-2">
        <form onSubmit={handleSubmit(submitJournal)}>
          <div title="Batch Information" className="d-flex gap-3">
            {batchFields?.map((field, index) => (
              <div
                key={field?.name}
                style={{ maxWidth: '180px', border: '1px solid red' }}>
                <CommonInputFields
                  errors={errors}
                  control={control}
                  type={field?.type}
                  name={field?.name}
                  label={field?.label}
                  placeholder={field?.placeholder}
                  disabled={field?.disabled}
                  {...(field?.type === 'datePicker' && {
                    //   weekEnds: !yearInfo?.data?.weekendTransAllowed
                    //     ? yearInfo?.data?.weekends
                    //     : '',
                    canEdit: true // allow keyboard input
                    //   holidays: !yearInfo?.data?.holidayTransAllowed
                    //     ? yearInfo?.data?.holidays
                    // : '',
                    //   min: fnMinValueDate(yearInfo?.data),
                    // max: new Date()
                  })}
                  required={field?.required}
                  floatingLabel={true}
                  noBottomMargin={true}
                  // noBottomMargin={field?.noBottomMargin}
                  {...(field?.type === 'dropdown' && {
                    dataLabel: field?.dataLabel,
                    dataValue: field?.dataValue,
                    options: field?.options
                  })}
                  {...(field?.type === 'searchableDropdown' && {
                    labelKey: field?.dataLabel,
                    valueKey: field?.dataValue,
                    options: field?.options,
                    isClearable: field.isClearable
                    //   onChangeHandler: (data) =>
                    //     handleVoucherCategoryChange(data, field)
                  })}
                  // {...(field?.type === 'creatableSearchableDropdown' && {
                  //   options: refOptions,
                  //   // onChangeHandler: (data) => {
                  //   //   console.log(data);
                  //   // },
                  //   onCreateOption: (data) => {
                  //     const newOption = {
                  //       value: data,
                  //       label: data
                  //     };
                  //     setRefOptions((prev) => [...prev, newOption]);
                  //     // console.log(data);
                  //     setValue(field?.name, data);
                  //   }
                  // })}
                />
              </div>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}

export default Voucher365;

