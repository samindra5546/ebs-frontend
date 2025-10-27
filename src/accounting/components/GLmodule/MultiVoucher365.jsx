import React from 'react';
import AccPageTitle from '../common/AccPageTitle';
import { useFieldArray, useForm } from 'react-hook-form';

import './Helpers365/__common_styles_365.css';
import { checkForConfirmation } from '../../utils/other-text';
import CommonInputFields from '../common/CommonInputFields';
import { Button } from 'react-bootstrap';
import { MdAddCircle, MdDelete } from 'react-icons/md';
import CommonTooltip from '../common/CommonTooltip';
import Voucher365 from './Voucher365';
import { defaultMultiVoucher } from './Helpers365/intitialConfiguration';

const MultiVoucher365 = () => {
  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
    resetField,
    trigger
  } = useForm({
    defaultValues: {
      batchCode: '',
      batchDate: '',
      typeId: null,
      vouchers: [...defaultMultiVoucher]
    }
  });

  const {
    fields: voucherForms,
    append: appendVoucher,
    remove: removeVoucher
  } = useFieldArray({
    control,
    name: 'vouchers'
  });

  const submitJournal = async (data) => {
    console.log(data);

    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to submit all entries?',
      isWarning: false
    });

    if (confirmation) reset();
  };

  const deleteVoucher = async (id = null) => {
    if (id >= 0) {
      const confirmation = await checkForConfirmation({
        msg: 'Do you really want to remove this Voucher?',
        isWarning: true
      });

      if (confirmation) removeVoucher(id);
    }
  };

  const handleFormReset = async () => {
    if (voucherForms?.length > 1) {
      const confirmation = await checkForConfirmation({
        msg: 'Do you really want to clear all entries?',
        isWarning: true
      });

      if (confirmation) reset();
    } else reset();
  };

  //    position: 'fixed',
  //   bottom: '4rem',
  //   right: '2rem',
  //   zIndex: 9999,
  //   backgroundColor: '#fff',
  //   padding: '0.625rem 2rem',
  //   borderRadius: '0.625rem',
  //   boxShadow: '0 0 10px rgba(0,0,0,0.1)',
  //   border: '1px solid var(--primary)'

  return (
    <>
      <AccPageTitle activeMenu={'Voucher365'} motherMenu={'Voucher Entry'} />
      <div className="multi-voucher-container">
        <form onSubmit={handleSubmit(submitJournal)}>
          <div
            className="grid gap-3 tiles-card p-3"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))'
            }}>
            {batchFields?.map((field, index) => (
              <div
                key={field?.label}
                // style={{ border: '1px solid red' }}
                title={field?.name}>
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

          {voucherForms?.map((voucher, voucherIndex) => {
            return (
              <div className="tiles-card" key={voucher.id}>
                {/* <div className="tiles-card file-zip"> */}
                {/* <div
                      style={{
                        position: 'absolute',
                        top: '-1.5rem',
                        left: '1rem',
                        fontWeight: 'bold',
                        fontSize: '1.15rem'
                      }}>
                      Voucher 1 <MdDelete color="danger" size={16} />
                    </div> */}
                <div className="p-3">
                  <div className="d-flex align-items-center justify-content-between pb-1">
                    <h4 className="fw-bold m-0">Voucher {voucherIndex + 1}</h4>
                    <CommonTooltip
                      text={'Delete'}
                      placement={'top'}
                      show={voucherForms?.length > 1}>
                      <Button
                        type="button"
                        className="px-1 py-0"
                        variant="outline-danger"
                        disabled={voucherForms?.length < 2}
                        onClick={() => {
                          deleteVoucher(voucherIndex);
                        }}>
                        <MdDelete size={28} />
                      </Button>
                    </CommonTooltip>
                  </div>
                  <Voucher365
                    currentIndex={voucherIndex}
                    control={control}
                    errors={errors}
                    watch={watch}
                    getValues={getValues}
                    setValue={setValue}
                  />
                </div>
              </div>
            );
          })}

          <div className="tiles-card multi-voucher-buttons">
            <div
              className="d-flex align-items-center justify-content-end p-3 gap-3"
              style={{
                // border: '1px solid red',
                width: '55%'
              }}>
              <Button type="button" variant="danger" onClick={handleFormReset}>
                {'Clear'}
              </Button>

              <Button type="submit" variant="primary" disabled={false}>
                {'Submit'}
              </Button>
            </div>

            <div
              className="d-flex align-items-center justify-content-end pe-5"
              style={{
                // border: '1px solid red',
                width: '45%'
              }}>
              <CommonTooltip text={'Voucher'} placement={'top'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  onClick={() => {
                    appendVoucher(...defaultMultiVoucher);
                  }}>
                  <MdAddCircle
                    size={36}
                    style={{
                      color: 'green'
                    }}
                  />
                </Button>
              </CommonTooltip>
            </div>
          </div>
        </form>
      </div>
    </>
  );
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
    name: 'typeId',
    label: 'Types',
    // placeholder: 'Enter Batch Code',
    options: [{ name: 'Type 1', id: 500 }],
    disabled: true,
    required: false
  }
];

export default MultiVoucher365;

