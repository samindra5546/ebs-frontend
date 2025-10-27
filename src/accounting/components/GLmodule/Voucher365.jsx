import React, { useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import CommonInputFields from '../common/CommonInputFields';
import { Button, Table } from 'react-bootstrap';

import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import OverlayInput from './Helpers365/OverlayInput';
import toWords from '../../utils/numberToWordsBD';
import CommonTooltip from '../common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';

import './Helpers365/__common_styles_365.css';
import { journalDetailSingleRow } from './Helpers365/intitialConfiguration';

function Voucher365({ currentIndex = null, control, errors, watch }) {
  const [activeOverlay, setActiveOverlay] = useState(null);

  const { data: { data: allGLs } = {}, isSuccess: coaLoaded } =
    useGET(`${API.GlCode}?getAll=true&isActive=true&isReconGL=`) ?? {};

  const {
    fields: transactionRow,
    append,
    remove,
    replace
  } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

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

  const searchableDropdownHandler = (selectedItem, formField) => {
    setValue(formField?.displayFieldNameKey, selectedItem?.name || '');
    setValue(formField?.name, selectedItem?.id || null);
  };

  const handleAmountInput = (e) => {
    let input = e.target.value;
    input = input
      .replace(/[^\d.]/g, '')
      .replace(/^(\d*\.)(.*)$/, (_, g1, g2) => `${g1}${g2.replace(/\./g, '')}`);
    const parts = input.split('.');
    if (parts[0].length > 13) {
      parts[0] = parts[0].slice(0, 13);
    }
    if (parts[1] && parts[1].length > 2) {
      parts[1] = parts[1].slice(0, 2);
    }
    e.target.value = parts.join('.');
  };

  const totalDrCrAmountInWords = () => {
    const { totalDrAmount, totalCrAmount } = totalDrCrAmount();

    if (totalDrAmount === totalCrAmount) {
      return toWords.convert(
        totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
      );
    }
    return '';
  };

  const handleCOA_detail = (selectedItem, formField) => {
    setValue(formField, selectedItem?.accName || '');
  };

  const subFields = [
    {
      label: 'Account Number',
      name: 'accNumber',
      type: 'autocomplete',
      placeholder: 'Enter Number',
      disabled: false,
      required: true,
      options: allGLs?.length > 0 ? allGLs : [],
      handler: handleCOA_detail,
      displayFieldNameKey: 'accName'
    },
    {
      label: 'Account Name',
      name: 'accName',
      type: 'text',
      placeholder: 'Auto-filled',
      disabled: true,
      required: true
    },
    {
      label: 'S/C/B',
      name: 'scbId',
      options: [{ name: 'S-C-B', id: 100 }],
      type: 'searchableDropdown',
      displayFieldNameKey: 'reconAccountName',
      handler: searchableDropdownHandler,
      required: true
    },
    {
      label: 'Operational Branch',
      name: 'branchId',
      options: [{ name: 'Gulshan - I', id: 150 }],
      type: 'searchableDropdown',
      displayFieldNameKey: 'branch',
      handler: searchableDropdownHandler,
      required: false
    },
    {
      label: 'Department',
      name: 'departmentId',
      options: [{ name: 'Restaurant', id: 10 }],
      type: 'searchableDropdown',
      displayFieldNameKey: 'department',
      handler: searchableDropdownHandler,
      required: false
    },
    {
      label: 'City',
      name: 'cityId',
      options: [{ name: 'Dhaka', id: 1 }],
      type: 'searchableDropdown',
      displayFieldNameKey: 'city',
      handler: searchableDropdownHandler,
      required: true
    },
    {
      label: 'Zone',
      name: 'zoneId',
      options: [{ name: 'North', id: 3 }],
      type: 'searchableDropdown',
      displayFieldNameKey: 'zone',
      handler: searchableDropdownHandler,
      required: true
    }
  ];

  const descriptionFields = [
    {
      label: 'Description',
      name: 'description',
      type: 'textarea',
      placeholder: 'Enter description',
      disabled: false,
      required: true
    },
    {
      label: 'Invoice /Payment No.',
      name: 'invoiceNumber',
      type: 'text',
      placeholder: 'Enter number',
      disabled: false,
      required: true
    },
    {
      label: 'Invoice/Payment Date',
      name: 'invoiceDate',
      type: 'datePicker',
      disabled: false,
      required: true
    }
  ];

  return (
    <Table responsive={true} bordered>
      <thead className="thead-primary">
        <tr>
          <th colSpan={3} className="text-center">
            Basic information
          </th>
          <th colSpan={3} className="text-center">
            Account Information
          </th>
          <th colSpan={3} className="text-center">
            Offset Account Information
          </th>
          <th colSpan={4} className="text-center">
            General information
          </th>
        </tr>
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
              <td className="p-1">{index + 1}</td>

              {/*------------- Date -------------*/}
              <td className="p-1">
                <div
                  title={getValues(`transactionDetailsGlobals.${index}.date`)}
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
              <td className="p-1">
                <div
                  style={{
                    minWidth: '140px'
                  }}>
                  <CommonInputFields
                    noBottomMargin
                    errors={errors}
                    control={control}
                    type={'searchableDropdown'}
                    options={[{ name: 'V-type 1', id: 1 }]}
                    name={`transactionDetailsGlobals.${index}.voucherTypeId`}
                    isClearable={true}
                    placeholder={'Select'}
                  />
                </div>
              </td>

              {/*------------- Account Details -------------*/}
              <td className="p-1">
                <div
                  style={{
                    minWidth: '200px'
                  }}>
                  <OverlayInput
                    control={control}
                    errors={errors}
                    activeOverlay={activeOverlay}
                    setActiveOverlay={setActiveOverlay}
                    getValues={getValues}
                    resetField={setValue}
                    label={`Voucher 1 > Acc info > Details > Row: ${index + 1}`}
                    rowIndex={index}
                    colIndex={1}
                    subFields={subFields?.map((subField) => ({
                      ...subField,
                      displayFieldNameKey: `transactionDetailsGlobals.${index}.${subField?.displayFieldNameKey}`,
                      name: `transactionDetailsGlobals.${index}.${subField?.name}`
                    }))}
                  />
                </div>
              </td>

              {/*-------------  Account Number -------------*/}
              <td className="p-1">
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
              <td className="p-1">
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
                    // disabled={watch(
                    //   `transactionDetailsGlobals.${index}.crAmount`
                    // )}
                    // placeholder={'Dr. amount'}
                    control={control}
                    // onKeyPress={allowOnlyNumber}
                    onChangeCustom={handleAmountInput}
                  />
                </div>
              </td>

              {/*------------- Cr. amount -------------*/}
              <td className="p-1">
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
                    // disabled={watch(
                    //   `transactionDetailsGlobals.${index}.drAmount`
                    // )}
                    control={control}
                    // onKeyPress={allowOnlyNumber}
                    onChangeCustom={handleAmountInput}
                  />
                </div>
              </td>

              {/*------------- Account Details -------------*/}
              <td className="p-1">
                <div
                  style={{
                    minWidth: '200px'
                  }}>
                  <OverlayInput
                    control={control}
                    errors={errors}
                    activeOverlay={activeOverlay}
                    setActiveOverlay={setActiveOverlay}
                    getValues={getValues}
                    resetField={setValue}
                    label={`Voucher 1 > Offset Acc info > Details > Row: ${index + 1}`}
                    rowIndex={index}
                    colIndex={2}
                    subFields={subFields?.map((subField) => ({
                      ...subField,
                      displayFieldNameKey: `transactionDetailsGlobals.${index}.offset_${subField?.displayFieldNameKey}`,
                      name: `transactionDetailsGlobals.${index}.offset_${subField?.name}`
                    }))}
                  />
                </div>
              </td>

              {/*-------------  Account Number -------------*/}
              <td className="p-1">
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
                    name={`transactionDetailsGlobals.${index}.offset_accNumber`}
                  />
                </div>
              </td>

              {/*------------- Description -------------*/}
              <td className="p-1">
                <div
                  style={{
                    minWidth: '200px'
                  }}>
                  <OverlayInput
                    control={control}
                    errors={errors}
                    activeOverlay={activeOverlay}
                    setActiveOverlay={setActiveOverlay}
                    getValues={getValues}
                    resetField={setValue}
                    label={`Voucher 1 > General info > Description > Row: ${index + 1}`}
                    rowIndex={index}
                    colIndex={3}
                    subFields={descriptionFields?.map((descField) => ({
                      ...descField,
                      displayFieldNameKey: `transactionDetailsGlobals.${index}.${descField?.name}`,
                      name: `transactionDetailsGlobals.${index}.${descField?.name}`
                    }))}
                  />
                </div>
              </td>

              {/*-------------  Budget Amount -------------*/}
              <td className="p-1">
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
                    name={`transactionDetailsGlobals.${index}.budgetAmount`}
                    style={{ textAlign: 'right' }}
                  />
                </div>
              </td>

              {/*------------- Remarks/Note -------------*/}
              <td className="p-1">
                <div
                  style={{
                    minWidth: '160px'
                  }}>
                  <CommonInputFields
                    // errors={errors}
                    type={'htmlTextarea'}
                    name={`transactionDetailsGlobals.${index}.accParticular`}
                    control={control}
                    noBottomMargin
                  />

                  {/* {errors?.transactionDetailsGlobals && (
                              <div className="text-danger">
                                {
                                  errors?.transactionDetailsGlobals?.[index]
                                    ?.accParticular?.message
                                }
                              </div>
                            )} */}
                </div>
              </td>

              {/*------------- Action Button -------------*/}
              <td className="p-1">
                <div
                  className="text-center"
                  style={{
                    minWidth: '75px'
                  }}>
                  <CommonTooltip text={'Remove'}>
                    <Button
                      type="button"
                      className="p-0"
                      variant="none"
                      onClick={() => remove(index)}>
                      <MdRemoveCircle
                        style={{
                          width: '2rem',
                          height: '2rem',
                          color: transactionRow?.length < 2 ? 'gray' : 'red'
                        }}
                      />
                    </Button>
                  </CommonTooltip>
                </div>
              </td>
            </tr>
          );
        })}

        {/*------------- total amount -------------*/}
        <tr>
          <td colSpan={5} className="p-1">
            <div className="text-end fs-5 fw-bold">Total Amount:</div>
          </td>

          <td className="p-1">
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

          <td className="p-1">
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

          {/*------------- amount in words -------------*/}
          <td className="p-1">
            <div className="text-end fs-5 fw-bold">Amount In Words:</div>
          </td>
          <td colSpan={4} className="p-1">
            <CommonInputFields
              errors={errors}
              type={'htmlTextarea'}
              name={`amountInWords`}
              control={control}
              disabled={true}
              placeholder={'Amount in Words'}
              value={totalDrCrAmountInWords()}
              noBottomMargin
            />
          </td>
          <td className="p-1">
            <div className="text-center">
              <CommonTooltip text={'Entry'} placement={'top'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  onClick={() => {
                    append({
                      ...journalDetailSingleRow
                      // serialNo: transactionRow?.length + 1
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
              </CommonTooltip>
            </div>
          </td>
        </tr>

        {/*------------- remaining amount -------------*/}
        <tr>
          <td colSpan={5} className="p-1">
            <div className="text-end fs-5 fw-bold">Remaining Amount:</div>
          </td>
          <td className="p-1">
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

          <td className="p-1">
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

          <td colSpan={6} className="p-1"></td>
        </tr>
      </tbody>
    </Table>
  );
}

export default Voucher365;

