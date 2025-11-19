import React, { Fragment, useMemo, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import CommonInputFields from '../common/CommonInputFields';
import { Button, Table } from 'react-bootstrap';

import { MdAddCircle, MdClose, MdRemoveCircle } from 'react-icons/md';
import OverlayInput from './Helpers365/OverlayInput';
import toWords from '../../utils/numberToWordsBD';
import CommonTooltip from '../common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import { singleTransaction } from './Helpers365/initialConfiguration';
import { reconGlTypes } from '../../utils/constants';

import './Helpers365/__common_styles_365.css';
import MultiVoucherAttachment from './Helpers365/MultiVoucherAttachment';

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

  const [reconGLdropDownURL, setReconGLdropDownURL] = useState(null);

  const { data: reconGLoptionsList } = useGET(
    reconGLdropDownURL?.url,
    null,
    !!reconGLdropDownURL?.url
  );
  const availableReconGLs =
    reconGLoptionsList?.data?.map((gl) => ({
      id: gl?.id,
      name: `${gl?.name} (${gl?.code})`
    })) || [];

  const {
    fields: transactionRow,
    append,
    remove,
    replace
  } = useFieldArray({
    control,
    name: `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  });

  const transactionDetailsGlobalsList = watch(
    `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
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

  const reconTypeHandler = (fieldName, id, code) => {
    const formIndex = fieldName?.split('scbId')[0] ?? '';
    const { type = null } = reconGLdropDownURL ?? {};

    const fieldMap = {
      [reconGlTypes.Vendor]: 'supplierId',
      [reconGlTypes.Customer]: 'customerId',
      [reconGlTypes.Bank]: 'bankAccountId'
    };

    Object.entries(fieldMap).forEach(([key, targetField]) => {
      setValue(
        `${formIndex}${targetField}`,
        key === String(type) ? parseInt(id) : null
      );
    });

    setValue(`${formIndex}code`, code || '');
  };

  const searchableDropdownHandler = (
    selectedItem = { id: null, name: '', code: null },
    formField = {}
  ) => {
    const { id = null, name = '', code = null } = selectedItem ?? {};
    const {
      displayFieldNameKey = null,
      name: fieldName,
      label
    } = formField ?? {};

    if (displayFieldNameKey) setValue(displayFieldNameKey, name);
    // setValue(fieldName, parseInt(id) || null);

    if (label === 'S / C / B') reconTypeHandler(fieldName, id, code);
  };

  const setDropdownURL = (reconGLType, reconGlId) => {
    const type = parseInt(reconGLType) || null;

    if (!!type && parseInt(reconGlId) > 0) {
      if (type === reconGlTypes.Vendor)
        setReconGLdropDownURL({
          url: `${API.SUPPLIER_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`,
          type
        });
      if (type === reconGlTypes.Customer)
        setReconGLdropDownURL({
          url: `${API.CUSTOMER_DD}?reconGlId=${reconGlId}&hasReconGL=true&active=true`,
          type
        });
      if (type === reconGlTypes.Bank)
        setReconGLdropDownURL({
          url: `${API.DROPDOWN_ACCOUNT}?reconGlId=${reconGlId}`,
          type
        });
    } else setReconGLdropDownURL(null);
  };

  const handleCOA_detail = (selectedItem, field) => {
    const reconGLType = selectedItem?.reconGLType;
    const formIndex = `${field?.name?.split('accNumber')[0]}`;

    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(`${formIndex}chartofAccountId`, selectedItem?.id || null);

    if (parseInt(reconGLType) > 0) {
      setDropdownURL(reconGLType, selectedItem?.id);
      setValue(`${formIndex}reconGlId`, selectedItem?.id || null);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      reconTypeHandler(`${formIndex}reconGlId`);
    }
  };

  const handleCOAfromSearchModal = (selectedItem, field) => {
    const reconGLType = reconGlTypes[selectedItem?.reconGLFor];
    const formIndex = `${field?.name?.split('accNumber')[0]}`;

    setValue(field?.name, selectedItem?.accountNo || '');
    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(`${formIndex}chartofAccountId`, selectedItem?.id || null);

    if (parseInt(reconGLType) > 0) {
      setDropdownURL(reconGLType, selectedItem?.id);
      setValue(`${formIndex}reconGlId`, selectedItem?.id || null);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      reconTypeHandler(`${formIndex}reconGlId`);
    }
  };

  const accountSubFields = useMemo(
    () => [
      {
        label: 'Account Number',
        name: 'accNumber',
        type: 'autocomplete',
        placeholder: 'Enter Number',
        required: true,
        options: allGLs?.length > 0 ? allGLs : [],
        handler: handleCOA_detail,
        displayFieldNameKey: 'accName',
        displayOrder: 2,
        placeholderLabel: 'Account Name'
      },
      {
        label: 'Account Name',
        name: 'accName',
        type: 'text',
        placeholder: 'Auto-filled',
        disabled: true,
        required: true,
        displayFieldNameKey: 'accNumber',
        displayOrder: 7,
        placeholderLabel: 'Account Number'
      },
      {
        label: 'S / C / B',
        name: 'scbId',
        // asyncOptionsUrl: reconGLdropDownURL?.url,
        options: availableReconGLs,
        disabled: !reconGLdropDownURL?.url,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        required: reconGLdropDownURL?.url,
        displayFieldNameKey: 'reconAccountName',
        displayOrder: 1
      },
      // {
      //   label: 'Code',
      //   name: 'code',
      //   type: 'text',
      //   placeholder: 'Auto-filled',
      //   disabled: true,
      //   required: reconGLdropDownURL?.url,
      //   displayOrder: 2,
      //   displayFieldNameKey: 'code'
      // },
      {
        label: 'SBU',
        name: 'profitCenterId',
        asyncOptionsUrl: `${API.GetDropdownForProfitCenters}`,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        required: false,
        displayFieldNameKey: 'profitCenterName',
        displayOrder: 3
      },
      {
        label: 'Service Line',
        name: 'businessCenterId',
        asyncOptionsUrl: `${API.GetDropdownForBusinessCenters}`,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        required: false,
        displayFieldNameKey: 'businessCenterName',
        displayOrder: 4
      },
      {
        label: 'Department',
        name: 'departmentSetupId',
        asyncOptionsUrl: `${API.GetDropdownForDepartmentSetup}`,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        required: false,
        displayFieldNameKey: 'departmentName',
        displayOrder: 5
      },
      {
        label: 'Financial Center',
        name: 'financialCenterId',
        asyncOptionsUrl: `${API.GetDropdownForFinancialSetups}`,
        type: 'searchableDropdown',
        handler: searchableDropdownHandler,
        required: false,
        displayFieldNameKey: 'financialCenterName',
        displayOrder: 6
      }
    ],
    [reconGLdropDownURL, allGLs, handleCOA_detail, searchableDropdownHandler]
  );

  const descriptionFields = [
    // {
    //   label: 'Profit Center',
    //   name: 'profitCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForProfitCenters}`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'profitCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Financial Center',
    //   name: 'financialCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForFinancialSetups}`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'financialCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Business Center',
    //   name: 'businessCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForBusinessCenters}`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'businessCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Department',
    //   name: 'departmentSetupId',
    //   asyncOptionsUrl: `${API.GetDropdownForDepartmentSetup}`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'departmentName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    {
      label: 'Reference Code',
      name: 'referenceCode',
      type: 'text',
      placeholder: 'Enter Reference',
      displayFieldNameKey: 'referenceCode',
      disabled: false,
      required: false
    },
    {
      label: 'P. O. Number',
      name: 'purchaseOrderNumber',
      type: 'text',
      placeholder: 'Enter number',
      displayFieldNameKey: 'purchaseOrderNumber',
      disabled: false,
      required: false
    },
    {
      label: 'Payment Mode',
      name: 'paymentMode',
      type: 'text',
      placeholder: 'Enter Mode',
      displayFieldNameKey: 'paymentMode',
      disabled: false,
      required: false
    }
    // {
    //   label: 'Narration',
    //   name: 'genParticular',
    //   type: 'textarea',
    //   placeholder: 'Enter Narration',
    //   disabled: false,
    //   required: true
    // },
    // {
    //   label: 'Invoice/Payment Date',
    //   name: 'invoiceDate',
    //   type: 'datePicker',
    //   disabled: false,
    //   required: false
    // },
  ];

  // const accessor = (rowIndex) => {
  //   return `moduleWiseTransactions.${currentIndex}`;
  // };

  const rowIndexKey = `moduleWiseTransactions.${currentIndex}`;

  const accessor = (transactionIndex) => {
    return `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails.${transactionIndex}`;
  };

  const handleNewRow = () => {
    append({ ...singleTransaction });
  };

  const totalMisMatchError =
    errors?.moduleWiseTransactions?.[currentIndex]?.moduleWiseTransactionDetails
      ?.message;

  const ErrorUI = ({ data = '' }) => {
    return <small className="text-danger form-text tex-wrap">{data}</small>;
  };

  return (
    <div className="custom-table-wrapper">
      <Table responsive={true} bordered={true}>
        <thead className="thead-primary">
          <tr>
            <th colSpan={3} className="text-center">
              Document Information
            </th>
            <th colSpan={3} className="text-center">
              Debit Information
            </th>
            <th colSpan={3} className="text-center">
              Credit Information
            </th>
            <th colSpan={5} className="text-center">
              General information
            </th>
          </tr>
          <tr>
            <th className="text-center">SL</th>
            <th className="text-center">Date</th>
            <th className="text-center">Type</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Remarks</th>
            <th className="text-center">Dr. Amount</th>
            <th className="text-center">Cr. Amount</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Remarks</th>
            <th className="text-center">Budget Amount</th>
            <th className="text-center">Narration</th>
            <th className="text-center">Other Info</th>
            <th className="text-center">Attachment</th>
            <th className="text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {transactionRow.map((item, index) => {
            const isFirstRow = index === 0;
            const rowSpan = transactionRow.length;

            const currentError =
              errors?.moduleWiseTransactions?.[currentIndex]
                ?.moduleWiseTransactionDetails?.[index] ?? {};

            const {
              message: rowErrorMessage = null,
              type: rowErrorType = null
            } = currentError;

            return (
              <Fragment key={item?.id}>
                <tr>
                  {/*------------- SL Number -------------*/}
                  <td className="p-1">{index + 1}</td>

                  {isFirstRow && (
                    <>
                      {/*------------- Document Date -------------*/}
                      <td className="p-1" rowSpan={rowSpan}>
                        <div
                          title={getValues(`${rowIndexKey}.transDate`)}
                          style={{
                            minWidth: '160px'
                          }}>
                          <CommonInputFields
                            noBottomMargin
                            errors={errors}
                            control={control}
                            type={'datePicker'}
                            canEdit={true}
                            name={`${rowIndexKey}.transDate`}
                            nestedData={true}
                          />
                        </div>
                      </td>

                      {/*-------------  Document Type -------------*/}
                      <td className="p-1" rowSpan={rowSpan}>
                        <div
                          style={{
                            minWidth: '220px'
                          }}>
                          <CommonInputFields
                            noBottomMargin
                            errors={errors}
                            control={control}
                            type={'searchableDropdown'}
                            name={`${rowIndexKey}.voucherCategoryId`}
                            asyncOptionsUrl={`${API.DOCUMENT_TYPES_DD}`}
                            isClearable={true}
                            // placeholder={'Select'}
                            nestedData={true}
                          />
                        </div>
                      </td>
                    </>
                  )}

                  {/*------------- Account Details -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '260px'
                      }}>
                      <OverlayInput
                        rowHeight={4}
                        control={control}
                        errors={errors}
                        errorCheckingKeys={['chartofAccountId']}
                        getValues={getValues}
                        resetField={setValue}
                        clearReset={true}
                        label={`Voucher ${currentIndex + 1} > Acc info > Details > Row: ${index + 1}`}
                        rowIndex={index}
                        colIndex={1}
                        voucherIndex={currentIndex}
                        activeOverlay={activeOverlay}
                        setActiveOverlay={setActiveOverlay}
                        subFields={accountSubFields?.map((subField) => ({
                          ...subField,
                          displayFieldNameKey:
                            `${accessor(index)}.${subField?.displayFieldNameKey}` ||
                            '',
                          name: `${accessor(index)}.${subField?.name}`
                          // ...(subField?.type === 'autocomplete' && {
                          //   idField: `${accessor(index)}.${subField?.idField}`
                          // })
                        }))}
                        autoCompleteSearchModalHandler={
                          handleCOAfromSearchModal
                        }
                      />
                    </div>
                  </td>

                  {/*-------------  Remarks / Note -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '160px'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={3}
                        placeholder="Remarks / Note"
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
                        placeholder={'0.00'}
                        control={control}
                        onChangeCustom={handleAmountInput}
                        // onKeyPress={allowOnlyNumber}
                        // disabled={watch(
                        //   `${accessor(index)}.crAmount`
                        // )}
                      />

                      {rowErrorMessage &&
                        rowErrorType !== 'offset-cr-link' &&
                        rowErrorType !== 'offset-recon-field' && (
                          <ErrorUI data={rowErrorMessage} />
                        )}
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
                        placeholder={'0.00'}
                        control={control}
                        onChangeCustom={handleAmountInput}
                        // disabled={watch(
                        //   `${accessor(index)}.drAmount`
                        // )}
                        // onKeyPress={allowOnlyNumber}
                      />

                      {rowErrorMessage &&
                        rowErrorType !== 'chart-dr-link' &&
                        rowErrorType !== 'recon-field' && (
                          <ErrorUI data={rowErrorMessage} />
                        )}
                    </div>
                  </td>

                  {/*------------- Offset Account Details -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '260px'
                      }}>
                      <OverlayInput
                        rowHeight={4}
                        control={control}
                        errors={errors}
                        errorCheckingKeys={['offset_chartofAccountId']}
                        clearReset={true}
                        getValues={getValues}
                        resetField={setValue}
                        label={`Voucher ${currentIndex + 1} > Offset Acc info > Details > Row: ${index + 1}`}
                        rowIndex={index}
                        colIndex={2}
                        voucherIndex={currentIndex}
                        activeOverlay={activeOverlay}
                        setActiveOverlay={setActiveOverlay}
                        subFields={accountSubFields?.map((subField) => ({
                          ...subField,
                          displayFieldNameKey:
                            `${accessor(index)}.offset_${subField?.displayFieldNameKey}` ||
                            '',
                          name: `${accessor(index)}.offset_${subField?.name}`
                          // ...(subField?.type === 'autocomplete' && {
                          //   idField: `${accessor(index)}.offset_${subField?.idField}`
                          // })
                        }))}
                        autoCompleteSearchModalHandler={
                          handleCOAfromSearchModal
                        }
                      />
                    </div>
                  </td>

                  {/*------------- Offset Remarks / Note -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '160px'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.offset_accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={3}
                        placeholder="Remarks / Note"
                      />
                    </div>
                  </td>

                  {isFirstRow && (
                    <>
                      {/*-------------  Budget Amount -------------*/}
                      <td className="p-1" rowSpan={rowSpan}>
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
                            name={`${rowIndexKey}.budgetAmount`}
                            style={{ textAlign: 'right' }}
                          />
                        </div>
                      </td>
                      
                      {/*------------- Narration -------------*/}
                      <td className="p-1" rowSpan={rowSpan}>
                        <div
                          style={{
                            minWidth: '160px'
                          }}>
                          <CommonInputFields
                            errors={errors}
                            type={'htmlTextarea'}
                            name={`${rowIndexKey}.genParticular`}
                            control={control}
                            noBottomMargin
                            rows={3}
                            placeholder="Enter Narration"
                            nestedData
                          />
                        </div>
                      </td>

                      {/*------------- Description -------------*/}
                      <td className="p-1" rowSpan={rowSpan}>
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
                            label={`Voucher ${currentIndex + 1} > General info > Description :`}
                            rowIndex={1}
                            colIndex={3}
                            voucherIndex={currentIndex}
                            activeOverlay={activeOverlay}
                            setActiveOverlay={setActiveOverlay}
                            subFields={descriptionFields?.map((descField) => ({
                              ...descField,
                              displayFieldNameKey: `${rowIndexKey}.${descField?.displayFieldNameKey}`,
                              name: `${rowIndexKey}.${descField?.name}`
                            }))}
                          />
                        </div>
                      </td>
                    </>
                  )}

                  {/*------------- Attachment -------------*/}
                  {isFirstRow && (
                    <td className="p-1" rowSpan={rowSpan}>
                      <div
                        style={{
                          minWidth: '260px'
                        }}>
                        <MultiVoucherAttachment
                          control={control}
                          name={`${rowIndexKey}.attachment`}
                        />
                      </div>
                    </td>
                  )}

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
              </Fragment>
            );
          })}

          {/*------------- total amount -------------*/}
          <tr>
            <td colSpan={5} className="p-1">
              <div className="text-end fs-5 fw-bold">Total Amount:</div>
            </td>

            <td className="p-1">
              <CommonInputFields
                // errors={errors}
                type={'number'}
                name={`${rowIndexKey}.totalDrAmount`}
                control={control}
                disabled={true}
                value={totalDrCrAmount()?.totalDrAmount}
                noBottomMargin
                // nestedData={true}
              />
            </td>

            <td className="p-1">
              <CommonInputFields
                // errors={errors}
                type={'number'}
                name={`${rowIndexKey}.totalCrAmount`}
                control={control}
                disabled={true}
                value={totalDrCrAmount()?.totalCrAmount}
                noBottomMargin
                // nestedData={true}
              />
            </td>

            {/*------------- amount in words -------------*/}
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Amount In Words:</div>
            </td>
            <td colSpan={5} className="p-1">
              <CommonInputFields
                errors={errors}
                type={'htmlTextarea'}
                name={`${rowIndexKey}.amountInWords`}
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
                    onClick={handleNewRow}>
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

          {totalMisMatchError && (
            <tr>
              <td colSpan={3}></td>
              <td colSpan={6} className="text-center">
                <small className="text-danger form-text">
                  {totalMisMatchError}
                </small>
              </td>
              <td colSpan={5}></td>
            </tr>
          )}

          {/*------------- remaining amount -------------*/}
          <tr>
            <td colSpan={5} className="p-1">
              <div className="text-end fs-5 fw-bold">Remaining Amount:</div>
            </td>
            <td className="p-1">
              <CommonInputFields
                errors={errors}
                type={'number'}
                name={`${rowIndexKey}.remainingDrAmount`}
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
                name={`${rowIndexKey}.remainingCrAmount`}
                control={control}
                disabled={true}
                value={remainingCrDrAmount()?.remainingCrAmount}
                noBottomMargin
              />
            </td>

            <td colSpan={7} className="p-1"></td>
          </tr>
        </tbody>
      </Table>
    </div>
  );
}

export default Voucher365;

