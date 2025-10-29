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
import { journalDetailSingleRow } from './Helpers365/initialConfiguration';

import './Helpers365/__common_styles_365.css';

function Voucher365({
  control,
  errors,
  watch,
  getValues,
  setValue,
  currentIndex = null,
  activeOverlay,
  setActiveOverlay
}) {
  const { data: { data: allGLs } = {}, isSuccess: coaLoaded } =
    useGET(`${API.GlCode}?getAll=true&isActive=true&isReconGL=`) ?? {};

  const {
    fields: transactionRow,
    append,
    remove,
    replace
  } = useFieldArray({
    control,
    name: `vouchers.${currentIndex}.transactionDetailsGlobals`
  });

  const transactionDetailsGlobalsList = watch(
    `vouchers.${currentIndex}.transactionDetailsGlobals`
  );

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

  const searchableDropdownHandler = (selectedItem, formField) => {
    setValue(formField?.displayFieldNameKey, selectedItem?.name || '');
    setValue(formField?.name, selectedItem?.id || null);
  };

  const handleCOA_detail = (selectedItem, field) => {
    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(field?.idField, selectedItem?.id || '');
  };

  const handleCOAfromSearchModal = (selectedItem, field) => {
    setValue(field?.name, selectedItem?.accountNo || '');
    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(field?.idField, selectedItem?.id || '');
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
      displayFieldNameKey: 'accName',
      idField: 'chartofAccountId'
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
      name: 'reconGlId',
      asyncOptionsUrl: `${API.SUPPLIER_DD}?hasReconGL=true&active=true`, // need to change later
      type: 'searchableDropdown',
      displayFieldNameKey: 'reconAccountName',
      handler: searchableDropdownHandler,
      required: true
    }

    // these are conditional end points based on account selection
    // `${API.SUPPLIER_DD}?reconGlId=${obj.id}&hasReconGL=true&active=true`
    // `${API.CUSTOMER_DD}?reconGlId=${obj.id}&hasReconGL=true&active=true`
    // `${API.DROPDOWN_ACCOUNT}?reconGlId=${obj.id}`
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
      label: 'Reference No.',
      name: 'referenceNumber',
      type: 'text',
      placeholder: 'Enter Reference',
      disabled: false,
      required: true
    },
    {
      label: 'Invoice/Payment No.',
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
      required: false
    },
    {
      label: 'Profit Center',
      name: 'profitCenterId',
      asyncOptionsUrl: `${API.GetDropdownForProfitCenters}`,
      type: 'searchableDropdown',
      displayFieldNameKey: 'profitCenterName',
      handler: searchableDropdownHandler,
      required: true
    },
    {
      label: 'Financial Center',
      name: 'financialCenterId',
      asyncOptionsUrl: `${API.GetDropdownForFinancialSetups}`,
      type: 'searchableDropdown',
      displayFieldNameKey: 'financialCenterName',
      handler: searchableDropdownHandler,
      required: false
    },
    {
      label: 'Business Center',
      name: 'businessCenterId',
      asyncOptionsUrl: `${API.GetDropdownForBusinessCenters}`,
      type: 'searchableDropdown',
      displayFieldNameKey: 'businessCenterName',
      handler: searchableDropdownHandler,
      required: true
    },
    {
      label: 'Department',
      name: 'departmentSetupId',
      asyncOptionsUrl: `${API.GetDropdownForDepartmentSetup}`,
      type: 'searchableDropdown',
      displayFieldNameKey: 'departmentName',
      handler: searchableDropdownHandler,
      required: true
    }
  ];

  const accessor = (rowIndex) => {
    return `vouchers.${currentIndex}.transactionDetailsGlobals.${rowIndex}`;
  };

  return (
    <div className="custom-table-wrapper">
      <Table responsive={true} bordered={true}>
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
            const getAccNameAccNumber = (accNum, accName) =>
              getValues(accNum)
                ? `${getValues(accNum)} > ${getValues(accName)}`
                : '';

            return (
              <tr key={item.id}>
                {/*------------- SL Number -------------*/}
                <td className="p-1">{index + 1}</td>

                {/*------------- Date -------------*/}
                <td className="p-1">
                  <div
                    title={getValues(`${accessor(index)}.date`)}
                    style={{
                      minWidth: '140px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'datePicker'}
                      canEdit={true}
                      name={`${accessor(index)}.date`}
                    />
                  </div>
                </td>

                {/*-------------  Voucher Type -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '180px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'searchableDropdown'}
                      options={[{ name: 'V-type 1', id: 1 }]}
                      name={`${accessor(index)}.voucherTypeId`}
                      isClearable={true}
                      placeholder={'Select'}
                    />
                  </div>
                </td>

                {/*------------- Account Details -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '160px'
                    }}>
                    <OverlayInput
                      rowHeight={4}
                      control={control}
                      errors={errors}
                      getValues={getValues}
                      resetField={setValue}
                      label={`Voucher ${currentIndex + 1} > Acc info > Details > Row: ${index + 1}`}
                      rowIndex={index}
                      colIndex={1}
                      voucherIndex={currentIndex}
                      activeOverlay={activeOverlay}
                      setActiveOverlay={setActiveOverlay}
                      subFields={subFields?.map((subField) => ({
                        ...subField,
                        displayFieldNameKey:
                          `${accessor(index)}.${subField?.displayFieldNameKey}` ||
                          '',
                        name: `${accessor(index)}.${subField?.name}`,
                        ...(subField?.type === 'autocomplete' && {
                          idField: `${accessor(index)}.${subField?.idField}`
                        })
                      }))}
                      autoCompleteSearchModalHandler={handleCOAfromSearchModal}
                    />
                  </div>
                </td>

                {/*-------------  Account Number -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '160px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'htmlTextarea'}
                      disabled={true}
                      name={`${accessor(index)}.accNumber`}
                      value={getAccNameAccNumber(
                        `${accessor(index)}.accNumber`,
                        `${accessor(index)}.accName`
                      )}
                      rows={3}
                      placeholder="Account Number > Account Name"
                    />
                  </div>
                </td>

                {/*------------- Dr. amount -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '150px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      nestedData
                      type={'text'}
                      style={{ textAlign: 'right' }}
                      name={`${accessor(index)}.drAmount`}
                      // disabled={watch(
                      //   `${accessor(index)}.crAmount`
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
                      minWidth: '150px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      nestedData
                      type={'text'}
                      style={{ textAlign: 'right' }}
                      name={`${accessor(index)}.crAmount`}
                      // disabled={watch(
                      //   `${accessor(index)}.drAmount`
                      // )}
                      control={control}
                      // onKeyPress={allowOnlyNumber}
                      onChangeCustom={handleAmountInput}
                    />
                  </div>
                </td>

                {/*------------- Offset Account Details -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '160px'
                    }}>
                    <OverlayInput
                      rowHeight={4}
                      control={control}
                      errors={errors}
                      getValues={getValues}
                      resetField={setValue}
                      label={`Voucher ${currentIndex + 1} > Offset Acc info > Details > Row: ${index + 1}`}
                      rowIndex={index}
                      colIndex={2}
                      voucherIndex={currentIndex}
                      activeOverlay={activeOverlay}
                      setActiveOverlay={setActiveOverlay}
                      subFields={subFields?.map((subField) => ({
                        ...subField,
                        displayFieldNameKey:
                          `${accessor(index)}.offset_${subField?.displayFieldNameKey}` ||
                          '',
                        name: `${accessor(index)}.offset_${subField?.name}`,
                        ...(subField?.type === 'autocomplete' && {
                          idField: `${accessor(index)}.offset_${subField?.idField}`
                        })
                      }))}
                      autoCompleteSearchModalHandler={handleCOAfromSearchModal}
                    />
                  </div>
                </td>

                {/*------------- Offset Account Number -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '160px'
                    }}>
                    <CommonInputFields
                      noBottomMargin
                      errors={errors}
                      control={control}
                      type={'htmlTextarea'}
                      disabled={true}
                      name={`${accessor(index)}.offset_accNumber`}
                      value={getAccNameAccNumber(
                        `${accessor(index)}.offset_accNumber`,
                        `${accessor(index)}.offset_accName`
                      )}
                      rows={3}
                      placeholder="Account Number > Account Name"
                    />
                  </div>
                </td>

                {/*------------- Description -------------*/}
                <td className="p-1">
                  <div
                    style={{
                      minWidth: '300px'
                    }}>
                    <OverlayInput
                      rowHeight={4}
                      control={control}
                      errors={errors}
                      getValues={getValues}
                      resetField={setValue}
                      label={`Voucher ${currentIndex + 1} > General info > Description > Row: ${index + 1}`}
                      rowIndex={index}
                      colIndex={3}
                      voucherIndex={currentIndex}
                      activeOverlay={activeOverlay}
                      setActiveOverlay={setActiveOverlay}
                      subFields={descriptionFields?.map((descField) => ({
                        ...descField,
                        displayFieldNameKey: `${accessor(index)}.${descField?.displayFieldNameKey}`,
                        name: `${accessor(index)}.${descField?.name}`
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
                      name={`${accessor(index)}.budgetAmount`}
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
                      errors={errors}
                      type={'htmlTextarea'}
                      name={`${accessor(index)}.accParticular`}
                      control={control}
                      noBottomMargin
                      rows={3}
                      placeholder="Remarks / Note"
                    />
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
                name={`vouchers.${currentIndex}.totalDrAmount`}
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
                name={`vouchers.${currentIndex}.totalCrAmount`}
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
                name={`vouchers.${currentIndex}.amountInWords`}
                control={control}
                disabled={true}
                placeholder={'Amount in Words'}
                value={totalDrCrAmountInWords()}
                // rows={2}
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
                name={`vouchers.${currentIndex}.remainingDrAmount`}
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
                name={`vouchers.${currentIndex}.remainingCrAmount`}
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
    </div>
  );
}

export default Voucher365;

