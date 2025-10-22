import React, { useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import AccPageTitle from '../common/AccPageTitle';
import CommonInputFields from '../common/CommonInputFields';
import { Button, Table } from 'react-bootstrap';
import './Helpers365/__common_styles_365.css';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import AccountDetailsOverlay from './Helpers365/AccountDetailsOverlay';
import { AiOutlineClose } from 'react-icons/ai';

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
    formState: { errors, isDirty, dirtyFields },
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

  const [activeOverlayIndex, setActiveOverlayIndex] = useState(null);
  const accountButtonRef = useRef(null);

  const [testValue, setTestValue] = useState('');

  return (
    <div>
      <AccPageTitle activeMenu={'Voucher365'} motherMenu={'Voucher Entry'} />

      <>
        <form onSubmit={handleSubmit(submitJournal)}>
          <div
            title="Batch Information Section"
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
            <div
              // className={`${styles['table-container']} ${
              //   watch('voucherCategoryId') ? '' : styles['blur']
              // }`}
              title="Transaction Sets"
              className="px-3">
              <Table responsive={false}>
                <thead className="thead-primary">
                  <tr>
                    <th className="text-center" style={{ width: '2%' }}>
                      SL
                    </th>
                    <th className="text-center" style={{ width: '10%' }}>
                      Account Number
                    </th>
                    <th className="text-center" style={{ width: '20%' }}>
                      Account Name
                    </th>
                    <th className="text-center" style={{ width: '25%' }}>
                      S/C/B
                    </th>
                    <th className="text-center d-none">CPC</th>
                    <th className="text-center" style={{ width: '10%' }}>
                      Dr. Amount
                    </th>
                    <th className="text-center" style={{ width: '10%' }}>
                      Cr. Amount
                    </th>
                    <th className="text-center" style={{ width: '15%' }}>
                      Remarks / Note
                    </th>
                    <th
                      className="text-center"
                      style={{
                        width: '2%'
                      }}></th>
                  </tr>
                </thead>

                <tbody>
                  {transactionRow.map((item, index) => {
                    return (
                      <tr key={item.id}>
                        {/*------------- SL Number -------------*/}
                        <td>{index + 1}</td>

                        {/*------------- Account Number -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '150px'
                            }}>
                            <div className="position-relative">
                              <CommonInputFields
                                errors={errors}
                                type={'autocomplete'}
                                name={`transactionDetailsGlobals.${index}.accountNo`}
                                options={[]}
                                dataLabel="accountNo"
                                dataValue="accountNo"
                                control={control}
                                // getSelectedValue={(obj) => {
                                //   getSelectedValueGlName(
                                //     obj,
                                //     `transactionDetailsGlobals.${index}`
                                //   );
                                // }}
                                onPasteAutoFill
                                noBottomMargin
                                nestedData
                              />
                              <Button
                                className="position-absolute top-0 p-2"
                                variant="outline-primary"
                                style={{ right: 0 }}>
                                <BiSearch
                                  size={25}
                                  // onClick={() => {
                                  //   setShowModal(true);
                                  //   setModalName(
                                  //     `transactionDetailsGlobals.${index}`
                                  //   );
                                  // }}
                                />
                              </Button>
                            </div>

                            {/*----- current balance information -----*/}
                            <div
                              style={{
                                fontSize: '0.65rem',
                                paddingLeft: '0.875rem'
                              }}>
                              {/* {transactionDetailsGlobalsList?.[index]
                              ?.currentAccTypeId && getCurrentBalance(index)} */}
                              current balance
                            </div>
                          </div>
                        </td>

                        {/*------------- Account Name -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              errors={errors}
                              type={'text'}
                              name={`transactionDetailsGlobals.${index}.accName`}
                              control={control}
                              disabled={true}
                              noBottomMargin
                              nestedData
                            />
                          </div>
                        </td>

                        {/*------------- S/C/B -------------*/}
                        <td style={{ padding: '2px' }}>
                          <div
                            style={{
                              minWidth: '120px'
                            }}>
                            <CommonInputFields
                              control={control}
                              type={'searchableDropdown'}
                              name={`transactionDetailsGlobals.${index}.scbId`}
                              errors={errors}
                              placeholder={'Any'}
                              showToolTip
                              toolTipKey="indicatorName"
                              // options={getValues(
                              //   `transactionDetailsGlobals.${index}.scbDropdown`
                              // )}
                              options={[]}
                              dataLabel="name"
                              dataValue="id"
                              customMinWidth="5rem"
                              readOnly={
                                !Array.isArray(
                                  watch(
                                    `transactionDetailsGlobals.${index}.scbDropdown`
                                  )
                                ) ||
                                watch(
                                  `transactionDetailsGlobals.${index}.scbDropdown`
                                ).length === 0
                              }
                              nestedData
                              noBottomMargin
                              getSelectedValue={(data) => {
                                // console.log(data);
                                return;
                              }}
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
                    <td colSpan={4}>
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
                    <td></td>
                    <td></td>
                  </tr>

                  {/*------------- remaining amount -------------*/}
                  <tr>
                    <td colSpan={4}>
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

                    <td
                      style={{
                        position: 'sticky',
                        right: '0',
                        zIndex: '1',
                        background: '#fff',
                        maxWidth: '100px'
                      }}>
                      <Button
                        type="button"
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                          display: 'flex'
                        }}
                        variant="none"
                        onClick={() => {
                          append({
                            ...journalDetailSingleRow,
                            serialNo: transactionRow?.length + 1
                          });
                        }}>
                        <MdAddCircle
                          style={{
                            width: '30px',
                            height: '30px',
                            color: 'green'
                          }}
                        />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
          </div>

          <div className="tiles-card">
            <Table responsive={false}>
              <thead>
                <tr>
                  <th>1st column</th>
                  <th>2nd column</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <CommonInputFields
                      type="text"
                      control={control}
                      errors={errors}
                      name="field1"
                      noBottomMargin={true}
                    />
                  </td>

                  <td>
                    {/* <Button
                      ref={accountButtonRef}
                      variant="outline-primary"
                      onClick={() => setActiveOverlayIndex(1)}>
                      Click me
                    </Button> */}

                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                      <input
                        ref={accountButtonRef}
                        className="form-control"
                        style={{ paddingRight: '1.75rem' }}
                        value={testValue}
                        onChange={(e) => {
                          setTestValue(e.target.value);
                        }}
                        // onFocus={() => setActiveOverlayIndex(1)}
                        onClick={() => setActiveOverlayIndex(1)}
                      />
                      {testValue && (
                        <AiOutlineClose
                          onClick={(e) => setTestValue('')}
                          style={{
                            position: 'absolute',
                            right: '8px',
                            cursor: 'pointer',
                            color: '#000'
                          }}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              </tbody>
            </Table>

            {activeOverlayIndex !== null && (
              <AccountDetailsOverlay
                targetRef={accountButtonRef}
                index={activeOverlayIndex}
                onClose={() => setActiveOverlayIndex(null)}
                fields={[
                  {
                    label: 'Account No',
                    name: 'accountNo',
                    type: 'text',
                    placeholder: 'Enter Number',
                    disabled: false,
                    required: false
                  },
                  {
                    label: 'Account Name',
                    name: 'accName',
                    type: 'text',
                    placeholder: 'Enter Name',
                    disabled: false,
                    required: false
                  }
                ]}
                
                control={control}
                errors={errors}
                getValues={getValues}
                setValue={setValue}
              />
            )}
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

