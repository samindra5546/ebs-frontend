import React, { useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import AccPageTitle from '../common/AccPageTitle';
import CommonInputFields from '../common/CommonInputFields';
import { Button, Table } from 'react-bootstrap';
import './Helpers365/__common_styles_365.css';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import OverlayInput from './Helpers365/OverlayInput';

function Voucher365() {
  const journalDetailSingleRow = {
    // postingKeyId: '',
    reconGlId: '',
    cpc: '',
    drAmount: '',
    crAmount: '',
    accParticular: '',
    scbId: '',

    currentBalance: '',
    remainingCrAmount: 0,
    remainingDrAmount: 0,

    serialNo: 0,
    accountNo: '',
    accName: '',
    chartofAccountId: '',

    customerNumber: '',
    customerName: '',
    customerId: '',
    isReconGL: false,
    reconGlFor: '',

    supplierCode: '',
    supplierName: '',
    supplierId: '',

    bankAccountCode: '',
    bankAccountName: '',
    bankAccountId: ''
  };

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    getFieldState,
    formState: { errors },
    resetField,
    trigger
  } = useForm({
    defaultValues: {
      transactionDetailsGlobals: [
        { ...journalDetailSingleRow, serialNo: 1 },
        { ...journalDetailSingleRow, serialNo: 2 }
      ]
    }
  });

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
  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');
  const totalDrCrAmount = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount);
      const crAmount = parseFloat(item?.crAmount);

      if (!isNaN(drAmount)) {
        totalDrAmount += drAmount;
      }

      if (!isNaN(crAmount)) {
        totalCrAmount += crAmount;
      }
    });

    totalDrAmount = totalDrAmount.toFixed(2);
    totalCrAmount = totalCrAmount.toFixed(2);

    return {
      totalDrAmount,
      totalCrAmount
    };
  };

  const remainingCrDrAmount = () => {
    const remainingCrDrAmount =
      totalDrCrAmount()?.totalDrAmount - totalDrCrAmount()?.totalCrAmount;

    if (remainingCrDrAmount === 0) {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: '0.00'
      };
    } else if (remainingCrDrAmount > 0) {
      return {
        remainingCrAmount: remainingCrDrAmount.toFixed(2),
        remainingDrAmount: '0.00'
      };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(remainingCrDrAmount).toFixed(2)
      };
    }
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

  const voucherFields = [
    {
      type: 'searchableDropdown',
      name: 'documentType',
      label: 'Document Type',
      // placeholder: 'Enter Batch Code',
      options: [{ name: 'Type 1', id: 200 }],
      disabled: false,
      required: true
    },
    {
      type: 'text',
      name: 'documentNumber',
      label: 'Document Number',
      placeholder: 'Auto filled',
      disabled: true,
      required: false
    },

    {
      type: 'datePicker',
      name: 'documentDate',
      label: 'Document Date',
      // placeholder: 'Enter Batch Code',
      // disabled: false,
      required: true
    }
  ];

  const subFields = [
    {
      label: 'Account Name',
      name: 'accName',
      type: 'autocomplete',
      placeholder: 'Enter Name',
      disabled: false,
      required: false
    },
    {
      label: 'Account Number',
      name: 'accNumber',
      type: 'text',
      placeholder: 'Enter Name',
      disabled: true,
      required: false
    },
    {
      label: 'S/C/B',
      name: 'scbId',
      options: [{ name: 'S-C-B', id: 100 }],
      type: 'searchableDropdown',
      // placeholder: 'Enter Name',
      disabled: true,
      required: false
    }
  ];

  return (
    <div>
      <AccPageTitle activeMenu={'Voucher365'} motherMenu={'Voucher Entry'} />

      <>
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

          <div className="tiles-card">
            <div
              title="Voucher Details section"
              className="grid gap-3  p-3"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))'
              }}>
              {voucherFields?.map((field, index) => (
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
                  />
                </div>
              ))}
            </div>

            <div className="px-3">
              <Table responsive={true}>
                <thead className="thead-primary">
                  <tr>
                    <th className="text-center">SL</th>
                    <th className="text-center">Date</th>
                    <th className="text-center">Voucher Type</th>
                    <th className="text-center">Account Details</th>
                    <th className="text-center">Account Number</th>
                    <th className="text-center">Dr. Amount</th>
                    <th className="text-center">Cr. Amount</th>
                    <th className="text-center">Account Details</th>
                    <th className="text-center">Account Number</th>
                    <th className="text-center">Description</th>
                    <th className="text-center">Budget Amount</th>
                    <th className="text-center">Remarks</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {transactionRow.map((item, index) => {
                    return (
                      <tr key={item.id}>
                        {/*------------- SL Number -------------*/}
                        <td>{index + 1}</td>

                        {/*------------- Date -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '140px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              control={control}
                              type={'datePicker'}
                              canEdit={true}
                              name={`transactionDetailsGlobals.${index}.date`}
                            />
                          </div>
                        </td>

                        {/*-------------  Voucher Type -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '150px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              control={control}
                              type={'searchableDropdown'}
                              options={[{ name: 'V-type 1', id: 1 }]}
                              name={`transactionDetailsGlobals.${index}.voucherType`}
                              isClearable={true}
                            />
                          </div>
                        </td>

                        {/*------------- Account Details -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '200px'
                            }}>
                            <OverlayInput
                              key={index}
                              control={control}
                              errors={errors}
                              getValues={getValues}
                              resetField={resetField}
                              fieldIndex={index}
                              subFields={subFields?.map((subField) => ({
                                ...subField,
                                name: `transactionDetailsGlobals.${index}.${subField?.name}`
                              }))}
                            />
                          </div>
                        </td>

                        {/*-------------  Account Number -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              control={control}
                              type={'text'}
                              disabled={true}
                              name={`transactionDetailsGlobals.${index}.accNumber`}
                            />
                          </div>
                        </td>

                        {/*------------- Dr. amount -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              nestedData
                              type={'text'}
                              style={{ textAlign: 'right' }}
                              name={`transactionDetailsGlobals.${index}.drAmount`}
                              disabled={watch(
                                `transactionDetailsGlobals.${index}.crAmount`
                              )}
                              // placeholder={'Dr. amount'}
                              control={control}
                              // onKeyPress={allowOnlyNumber}
                              onChangeCustom={(e) => {
                                let input = e.target.value;
                                input = input
                                  .replace(/[^\d.]/g, '')
                                  .replace(
                                    /^(\d*\.)(.*)$/,
                                    (_, g1, g2) =>
                                      `${g1}${g2.replace(/\./g, '')}`
                                  );
                                const parts = input.split('.');
                                if (parts[0].length > 13) {
                                  parts[0] = parts[0].slice(0, 13);
                                }
                                if (parts[1] && parts[1].length > 2) {
                                  parts[1] = parts[1].slice(0, 2);
                                }
                                e.target.value = parts.join('.');
                              }}
                            />
                          </div>
                        </td>

                        {/*------------- Cr. amount -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              nestedData
                              type={'text'}
                              style={{ textAlign: 'right' }}
                              name={`transactionDetailsGlobals.${index}.crAmount`}
                              disabled={watch(
                                `transactionDetailsGlobals.${index}.drAmount`
                              )}
                              control={control}
                              // onKeyPress={allowOnlyNumber}
                              onChangeCustom={(e) => {
                                let input = e.target.value;
                                input = input
                                  .replace(/[^\d.]/g, '')
                                  .replace(
                                    /^(\d*\.)(.*)$/,
                                    (_, g1, g2) =>
                                      `${g1}${g2.replace(/\./g, '')}`
                                  );
                                const parts = input.split('.');
                                if (parts[0].length > 13) {
                                  parts[0] = parts[0].slice(0, 13);
                                }
                                if (parts[1] && parts[1].length > 2) {
                                  parts[1] = parts[1].slice(0, 2);
                                }
                                e.target.value = parts.join('.');
                              }}
                            />
                          </div>
                        </td>

                        {/*------------- Account Details -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <OverlayInput
                              key={index}
                              control={control}
                              errors={errors}
                              getValues={getValues}
                              resetField={resetField}
                              fieldIndex={index}
                              subFields={subFields?.map((subField) => ({
                                ...subField,
                                name: `transactionDetailsGlobals.${index}.${subField?.name}`
                              }))}
                            />
                          </div>
                        </td>

                        {/*-------------  Account Number -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              control={control}
                              type={'text'}
                              name={`transactionDetailsGlobals.${index}.drAmount`}
                            />
                          </div>
                        </td>

                        {/*------------- Description -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <OverlayInput
                              key={index}
                              control={control}
                              errors={errors}
                              getValues={getValues}
                              resetField={resetField}
                              fieldIndex={index}
                              subFields={subFields?.map((subField) => ({
                                ...subField,
                                name: `transactionDetailsGlobals.${index}.${subField?.name}`
                              }))}
                            />
                          </div>
                        </td>

                        {/*-------------  Budget Amount -------------*/}
                        <td>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              noBottomMargin
                              errors={errors}
                              control={control}
                              type={'text'}
                              name={`transactionDetailsGlobals.${index}.drAmount`}
                            />
                          </div>
                        </td>

                        {/*------------- Remarks/Note -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '150px'
                            }}>
                            <CommonInputFields
                              // errors={errors}
                              type={'text'}
                              name={`transactionDetailsGlobals.${index}.accParticular`}
                              control={control}
                              noBottomMargin
                            />

                            {errors?.transactionDetailsGlobals && (
                              <div className="text-danger">
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.accParticular?.message
                                }
                              </div>
                            )}
                          </div>
                        </td>

                        {/*------------- Action Button -------------*/}
                        <td
                          style={{
                            zIndex: 1,
                            background: '#fff',
                            padding: '0',
                            textAlign: 'center',
                            whiteSpace: 'nowrap',
                            width: '0%'
                          }}>
                          <MdRemoveCircle
                            onClick={() => remove(index)}
                            style={{
                              fontSize: '25px',
                              color:
                                transactionRow?.length < 3 ? 'gray' : 'red',
                              cursor: 'pointer'
                            }}
                          />
                        </td>
                      </tr>
                    );
                  })}

                  {/*------------- total amount -------------*/}
                  <tr>
                    <td colSpan={5}>
                      <div className="text-end fs-4 fw-bold">Total Amount:</div>
                    </td>

                    <td style={{ padding: '2px' }}>
                      <CommonInputFields
                        errors={errors}
                        type={'number'}
                        name={`totalDrAmount`}
                        control={control}
                        disabled={true}
                        value={totalDrCrAmount()?.totalDrAmount}
                        noBottomMargin
                      />
                    </td>

                    <td style={{ padding: '2px' }}>
                      <CommonInputFields
                        errors={errors}
                        type={'number'}
                        name={`totalCrAmount`}
                        control={control}
                        disabled={true}
                        value={totalDrCrAmount()?.totalCrAmount}
                        noBottomMargin
                      />
                    </td>
                    <td colSpan={6}></td>
                  </tr>

                  {/*------------- remaining amount -------------*/}
                  <tr>
                    <td colSpan={5}>
                      <div className="text-end fs-4 fw-bold">
                        Remaining Amount:
                      </div>
                    </td>
                    <td style={{ padding: '2px' }}>
                      <CommonInputFields
                        errors={errors}
                        type={'number'}
                        name={`remainingDrAmount`}
                        control={control}
                        disabled={true}
                        value={remainingCrDrAmount()?.remainingDrAmount}
                        noBottomMargin
                      />
                    </td>

                    <td style={{ padding: '2px' }}>
                      <CommonInputFields
                        errors={errors}
                        type={'number'}
                        name={`remainingCrAmount`}
                        control={control}
                        disabled={true}
                        value={remainingCrDrAmount()?.remainingCrAmount}
                        noBottomMargin
                      />
                    </td>

                    <td colSpan={6}>
                      <div className="text-end">
                        <Button
                          type="button"
                          className="p-0"
                          variant="none"
                          onClick={() => {
                            append({
                              ...journalDetailSingleRow,
                              serialNo: transactionRow?.length + 1
                            });
                          }}>
                          <MdAddCircle
                            style={{
                              width: '2rem',
                              height: '2rem',
                              color: 'green'
                            }}
                          />
                        </Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
          </div>

          <div className="tiles-card">
            <div className="d-flex align-items-center justify-content-center p-3 gap-3">
              <Button type="button" variant="danger" onClick={() => reset()}>
                {'Clear'}
              </Button>

              <Button type="submit" variant="primary" disabled={false}>
                {'Submit'}
              </Button>
            </div>
          </div>
        </form>
      </>
    </div>
  );
}

export default Voucher365;

