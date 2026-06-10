import React, { Fragment, useEffect, useMemo, useState } from 'react';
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

import MultiVoucherAttachment from './Helpers365/MultiVoucherAttachment';
import usePost from '../../hooks/use-post.hook';
import formatDate from '../../utils/formatDate';
import { toast } from 'react-toastify';

import './Helpers365/__common_styles_365.css';
import { getActiveBranch } from '../../../utilities/localStorage';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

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
  const branch = getActiveBranch();

  const { data: { data: allGLs } = {}, isSuccess: coaLoaded } =
    useGET(`${API.GlCode}?getAll=true&isActive=true&isReconGL=`) ?? {};

  const [reconGLdropDownURL, setReconGLdropDownURL] = useState(null);

  const { data: reconGLoptionsList, isSuccess } = useGET(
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
    remove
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

    let exTotalDrAmount = 0;
    let exTotalCrAmount = 0;

    transactionDetailsGlobalsList?.forEach((item) => {
      const drAmount = parseFloat(item?.drAmount) || 0;
      const crAmount = parseFloat(item?.crAmount) || 0;

      if (!isNaN(drAmount)) {
        totalDrAmount += drAmount;
      }

      if (!isNaN(crAmount)) {
        totalCrAmount += crAmount;
      }

      // Excluded totals (rows where isIgnore === true)
      if (item?.isIgnore) {
        if (!isNaN(drAmount)) {
          exTotalDrAmount += drAmount;
        }

        if (!isNaN(crAmount)) {
          exTotalCrAmount += crAmount;
        }
      }
    });

    return {
      totalDrAmount: parseFloat(totalDrAmount.toFixed(2)),
      totalCrAmount: parseFloat(totalCrAmount.toFixed(2)),
      exTotalDrAmount: parseFloat(exTotalDrAmount.toFixed(2)),
      exTotalCrAmount: parseFloat(exTotalCrAmount.toFixed(2))
    };
  };

  const calculateRemainingAmounts = (drAmount, crAmount) => {
    const diff = drAmount - crAmount;

    if (diff === 0) {
      return { remainingCrAmount: '0.00', remainingDrAmount: '0.00' };
    } else if (diff > 0) {
      return {
        remainingCrAmount: diff.toFixed(2),
        remainingDrAmount: '0.00'
      };
    } else {
      return {
        remainingCrAmount: '0.00',
        remainingDrAmount: Math.abs(diff).toFixed(2)
      };
    }
  };

  const remainingAmounts = () =>
    calculateRemainingAmounts(
      totalDrCrAmount().totalDrAmount,
      totalDrCrAmount().totalCrAmount
    );

  const exRemainingAmounts = () =>
    calculateRemainingAmounts(
      totalDrCrAmount().exTotalDrAmount,
      totalDrCrAmount().exTotalCrAmount
    );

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

    if (!id) setValue(`${formIndex}scbId`, null);
    const fieldMap = {
      [reconGlTypes.Vendor]: 'supplierId',
      [reconGlTypes.Customer]: 'customerId',
      [reconGlTypes.Bank]: 'bankAccountId'
    };

    Object.entries(fieldMap).forEach(([key, targetField]) => {
      setValue(`${formIndex}${targetField}`, key === String(type) ? id : null);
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

    if (!!type && reconGlId) {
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

  const documentDate = formatDate(
    getValues(`moduleWiseTransactions.${currentIndex}.transDate`)
  );

  const coaRows = getValues(
    `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails`
  );

  useEffect(() => {
    const fetchBudgetsFromEffect = async () => {
      toast.dismiss('no-date-toast');

      const coaSet =
        coaRows?.map((row, rowIndex) => ({
          formIndex: rowIndex,
          coaId: row?.chartofAccountId || null
        })) || [];

      const budgets = await getBudget(
        coaSet?.map((row) => row.coaId)?.filter(Boolean)
      );

      const budgetMap = new Map(
        budgets?.map((b) => [b.chartOfAccountId, b.amount])
      );

      coaSet.forEach(({ formIndex, coaId }) => {
        const amount = budgetMap.get(coaId) || '0.00';

        setValue(
          `moduleWiseTransactions.${currentIndex}.moduleWiseTransactionDetails.${formIndex}.budgetAmount`,
          amount
        );
      });
    };

    fetchBudgetsFromEffect();
    return () => {
      toast.dismiss('no-date-toast');
    };
  }, [documentDate]);

  const { mutateAsync } = usePost(API.FETCH_BUDGET_AMT, () => null);

  const getBudget = async (chartOfAccountIds = []) => {
    if (!chartOfAccountIds.length) return [];

    const documentDate = formatDate(
      getValues(`moduleWiseTransactions.${currentIndex}.transDate`)
    );

    if (!documentDate) {
      toast.error(`Provide Voucher Date to get Budget`, {
        autoClose: true,
        toastId: 'no-date-toast',
        closeButton: true
      });
      return [];
    } else {
      toast.dismiss('no-date-toast');
    }

    try {
      const res = await mutateAsync({ documentDate, chartOfAccountIds });
      return res?.data?.data ?? [];
    } catch (err) {
      console.error('Failed to fetch budget', err);
      return [];
    }
  };

  const handleCOA_detail = async (selectedItem, field) => {
    const reconGLType = selectedItem?.reconGLFor;
    const formIndex = `${field?.name?.split('accNumber')[0]}`;
    const isOffsetAcc = field?.name?.includes('offset_');
    const coaId = selectedItem?.id || null;

    if (!isOffsetAcc && coaId > 0) {
      const budgets = await getBudget([coaId]);
      const matchedBudget = budgets.find(
        (item) => item?.chartOfAccountId === coaId
      );

      setValue(`${formIndex}budgetAmount`, matchedBudget?.amount ?? '0.00');
    } else setValue(`${formIndex}budgetAmount`, '0.00');

    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(`${formIndex}chartofAccountId`, coaId);

    if (parseInt(reconGLType) > 0 && parseInt(reconGLType) < 4) {
      setDropdownURL(reconGLType, coaId);
      setValue(`${formIndex}reconGlId`, coaId);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      reconTypeHandler(`${formIndex}reconGlId`);
    }
  };

  const handleCOAfromSearchModal = async (selectedItem, field) => {
    const reconGLType = selectedItem?.reconGLFor;
    const formIndex = `${field?.name?.split('accNumber')[0]}`;
    const isOffsetAcc = field?.name?.includes('offset_');
    const coaId = selectedItem?.id || null;

    if (!isOffsetAcc && coaId > 0) {
      const budgets = await getBudget([coaId]);
      const matchedBudget = budgets.find(
        (item) => item?.chartOfAccountId === coaId
      );

      setValue(`${formIndex}budgetAmount`, matchedBudget?.amount ?? '0.00');
    } else setValue(`${formIndex}budgetAmount`, '0.00');

    setValue(`${formIndex}scbId`, null);
    setValue(`${formIndex}reconAccountName`, null);

    setValue(field?.name, selectedItem?.accountNo || '');
    setValue(field?.displayFieldNameKey, selectedItem?.accName || '');
    setValue(`${formIndex}chartofAccountId`, coaId);

    if (parseInt(reconGLType) > 0 && parseInt(reconGLType) < 4) {
      setDropdownURL(reconGLType, coaId);
      setValue(`${formIndex}reconGlId`, coaId);
      setValue(`${formIndex}reconGLType`, reconGLType || null);
    } else {
      setDropdownURL();
      setValue(`${formIndex}reconGlId`, null);
      reconTypeHandler(`${formIndex}reconGlId`);
    }
  };

  const {
    data: { data: availableDimensions = [] } = {},
    isLoading: dimensionLoading
  } = useGET(API.CompanyDimensions_DD);

  const {
    data: { data: availableDimensionItems = [] } = {},
    isLoading: dimensionItemsLoading
  } = useGET(
    `${API.CompanyDimensionsItems_DD}?dimensionId=9354516e-7b16-40df-ae86-310b866f9f1c&parentId=725e7c41-d08f-4a22-a82d-21db3ae67b90`
  );

  const dimensionsMap = useMemo(() => {
    return availableDimensions.reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }, [availableDimensions]);

  const rootDimensions = useMemo(
    () => availableDimensions.filter((x) => !x.parentId),
    [availableDimensions]
  );

  const dimensionFields = useMemo(() => {
    return availableDimensions.map((dimension, index) => ({
      label: dimension.name,
      name: `dimension_${dimension.id}`,
      dimensionId: dimension.id,
      parentDimensionId: dimension.parentId,
      type: 'searchableDropdown',
      handler: searchableDropdownHandler,
      required: false,
      displayFieldNameKey: 'name',
      displayOrder: 100 + index
    }));
  }, [availableDimensions]);

  // console.log(availableDimensions);
  // console.log(availableDimensionItems);
  console.log(dimensionFields);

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
      }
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
      // {
      //   label: 'Department',
      //   name: 'departmentSetupId',
      //   asyncOptionsUrl: `${API.GetDropdownForDepartmentSetup}?isActive=true`,
      //   type: 'searchableDropdown',
      //   handler: searchableDropdownHandler,
      //   required: false,
      //   displayFieldNameKey: 'departmentName',
      //   displayOrder: 5
      // },
      // {
      //   label: 'Airport',
      //   name: 'airportId',
      //   asyncOptionsUrl: `${API.DropdownForAirport}?isActive=true&branchId=${branch?.branchId}`,
      //   type: 'searchableDropdown',
      //   handler: searchableDropdownHandler,
      //   required: false,
      //   displayFieldNameKey: 'airportName',
      //   displayOrder: 7
      // },
      // {
      //   label: 'POS',
      //   name: 'posId',
      //   asyncOptionsUrl: `${API.DropdownForPOS}?isActive=true&branchId=${branch?.branchId}`,
      //   type: 'searchableDropdown',
      //   handler: searchableDropdownHandler,
      //   required: false,
      //   displayFieldNameKey: 'posName',
      //   displayOrder: 8
      // }
    ],
    [reconGLdropDownURL, allGLs, isSuccess]
  );

  const descriptionFields = [
    // {
    //   label: 'Profit Center',
    //   name: 'profitCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForProfitCenters}?isActive=true`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'profitCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Financial Center',
    //   name: 'financialCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForFinancialSetups}?isActive=true`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'financialCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Business Center',
    //   name: 'businessCenterId',
    //   asyncOptionsUrl: `${API.GetDropdownForBusinessCenters}?isActive=true`,
    //   type: 'searchableDropdown',
    //   displayFieldNameKey: 'businessCenterName',
    //   handler: searchableDropdownHandler,
    //   required: false
    // },
    // {
    //   label: 'Department',
    //   name: 'departmentSetupId',
    //   asyncOptionsUrl: `${API.GetDropdownForDepartmentSetup}?isActive=true`,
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

  const rowExcludedFromTax = (data) => {
    // Check if ANY row has isIgnore = true                                                                                       │
    const hasAnyChecked = transactionDetailsGlobalsList.some(
      (row) => row?.isIgnore === true
    );

    const voucherLevelIsIgnore = watch(
      `moduleWiseTransactions.${currentIndex}.isIgnore`
    );

    if (hasAnyChecked !== voucherLevelIsIgnore) {
      setValue(
        `moduleWiseTransactions.${currentIndex}.isIgnore`,
        hasAnyChecked
      );
    }
  };

  const { hasPermission: hasMultiVoucherExcludePermission } =
    useAccessPermission(AccountingComponentCode.TaxPermission);

  return (
    <div className="custom-table-wrapper">
      <Table responsive={true} bordered={true} className="mb-0">
        <thead className="thead-primary">
          <tr>
            <th className="text-center">SL</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Remarks</th>
            <th className="text-center">Budget</th>
            <th className="text-center">Dr. Amount</th>
            <th className="text-center">Cr. Amount</th>
            <th className="text-center">Account Details</th>
            <th className="text-center">Remarks</th>
            {hasMultiVoucherExcludePermission && (
              <th className="text-center">Ex. Tax</th>
            )}
            <th className="text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          {transactionRow.map((item, index) => {
            // const isFirstRow = index === 0;
            // const rowSpan = transactionRow.length;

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

                  {/*------------- Account Details -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '18rem'
                      }}>
                      <OverlayInput
                        rowHeight={3}
                        control={control}
                        errors={errors}
                        errorCheckingKeys={[
                          'chartofAccountId'
                          // 'airportId',
                          // 'posId'
                        ]}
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
                        minWidth: '7rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={2}
                        placeholder="Remarks / Note"
                      />
                    </div>
                  </td>

                  {/*-------------  Budget -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '10rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'text'}
                        style={{ textAlign: 'right' }}
                        name={`${accessor(index)}.budgetAmount`}
                        control={control}
                        noBottomMargin
                        placeholder="Auto-fill"
                        disabled
                      />
                    </div>
                  </td>

                  {/*------------- Dr. amount -------------*/}
                  <td className="p-1">
                    <div
                      style={{
                        minWidth: '10rem'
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
                        minWidth: '10rem'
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
                        minWidth: '18rem'
                      }}>
                      <OverlayInput
                        rowHeight={3}
                        control={control}
                        errors={errors}
                        errorCheckingKeys={[
                          'offset_chartofAccountId'
                          // 'offset_airportId',
                          // 'offset_posId'
                        ]}
                        clearReset={true}
                        getValues={getValues}
                        resetField={setValue}
                        label={`Voucher ${currentIndex + 1} > Acc info > Details > Row: ${index + 1}`}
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
                        minWidth: '8rem'
                      }}>
                      <CommonInputFields
                        errors={errors}
                        type={'htmlTextarea'}
                        name={`${accessor(index)}.offset_accountParticular`}
                        control={control}
                        noBottomMargin
                        rows={2}
                        placeholder="Remarks / Note"
                      />
                    </div>
                  </td>

                  {/*------------- tax checkbox -------------*/}
                  {hasMultiVoucherExcludePermission && (
                    <td>
                      <div
                        className="text-center mt-2"
                        // style={{
                        //   minWidth: '2rem'
                        // }}
                      >
                        <CommonInputFields
                          errors={errors}
                          type={'checkbox'}
                          name={`${accessor(index)}.isIgnore`}
                          control={control}
                          onChange={rowExcludedFromTax}
                          noBottomMargin
                        />
                      </div>
                    </td>
                  )}

                  {/*------------- Action Button -------------*/}
                  <td className="p-1">
                    <div
                      className="text-center"
                      style={{
                        minWidth: '3.5rem'
                      }}>
                      <CommonTooltip text={'Entry'}>
                        <Button
                          type="button"
                          className="p-0"
                          variant="none"
                          onClick={() => index > 0 && remove(index)}>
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

          <tr>
            {/*------------- attachments -------------*/}
            <td
              colSpan={3}
              rowSpan={hasMultiVoucherExcludePermission ? 4 : 3}
              className="p-1">
              <label
                className="fs-5 fw-bold"
                htmlFor={`${rowIndexKey}.attachment`}>
                Attachment
              </label>
              <MultiVoucherAttachment
                control={control}
                name={`${rowIndexKey}.attachment`}
                customStyle={{
                  minHeight: hasMultiVoucherExcludePermission
                    ? '120px'
                    : '100px'
                }}
              />
            </td>

            {/*------------- total amount -------------*/}
            <td className="p-1">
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

            {/*------------- Narration -------------*/}
            <td
              rowSpan={hasMultiVoucherExcludePermission ? 3 : 2}
              className="p-1">
              <label
                className="fs-5 fw-bold"
                htmlFor={`${rowIndexKey}.genParticular`}>
                Narration <span className="text-danger">*</span>
              </label>
              <CommonInputFields
                errors={errors}
                type={'htmlTextarea'}
                name={`${rowIndexKey}.genParticular`}
                control={control}
                noBottomMargin
                rows={2}
                placeholder="Enter Narration"
                nestedData
              />
            </td>

            {/*------------- other Info -------------*/}
            <td
              rowSpan={hasMultiVoucherExcludePermission ? 3 : 2}
              colSpan={hasMultiVoucherExcludePermission ? 2 : 1}
              className="p-1">
              <label className="fs-5 fw-bold" htmlFor={rowIndexKey}>
                Other Info
              </label>
              <OverlayInput
                rowHeight={hasMultiVoucherExcludePermission ? 5 : 4}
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
            </td>

            {/*------------- add new dr-cr pair -------------*/}
            <td className="p-1" rowSpan={4}>
              <div className="text-center">
                <CommonTooltip text={'Row'} placement={'top'}>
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

          {/*------------- remaining amount -------------*/}
          <tr>
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Remaining Amt:</div>
            </td>

            <td className="p-1">
              <CommonInputFields
                errors={errors}
                type={'number'}
                name={`${rowIndexKey}.remainingDrAmount`}
                control={control}
                disabled={true}
                value={remainingAmounts()?.remainingDrAmount}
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
                value={remainingAmounts()?.remainingCrAmount}
                noBottomMargin
              />
            </td>
          </tr>

          {/*------------- excluded remaining amount -------------*/}
          {hasMultiVoucherExcludePermission && (
            <tr>
              <td className="p-1">
                <div className="text-end fs-5 fw-bold">Ex. Remaining Amt:</div>
              </td>

              <td className="p-1">
                <CommonInputFields
                  errors={errors}
                  type={'number'}
                  name={`${rowIndexKey}.exRemainingDrAmount`}
                  control={control}
                  disabled={true}
                  value={exRemainingAmounts()?.remainingDrAmount}
                  noBottomMargin
                />
              </td>

              <td className="p-1">
                <CommonInputFields
                  errors={errors}
                  type={'number'}
                  name={`${rowIndexKey}.exRemainingCrAmount`}
                  control={control}
                  disabled={true}
                  value={exRemainingAmounts()?.remainingCrAmount}
                  noBottomMargin
                />
              </td>
            </tr>
          )}

          {/*------------- amount in words -------------*/}
          <tr>
            <td className="p-1">
              <div className="text-end fs-5 fw-bold">Amount In Words:</div>
            </td>

            <td
              className="p-1"
              colSpan={hasMultiVoucherExcludePermission ? 5 : 4}>
              <CommonInputFields
                errors={errors}
                type={'htmlTextarea'}
                name={`${rowIndexKey}.amountInWords`}
                control={control}
                disabled
                floatingLabel
                placeholder={'Amount in Words'}
                value={totalDrCrAmountInWords()}
                noBottomMargin
              />
            </td>
          </tr>

          {/*------------- amount mis-match error row -------------*/}
          {totalMisMatchError && (
            <tr>
              <td colSpan={3}></td>
              <td colSpan={3} className="text-center">
                <small className="text-danger form-text">
                  {totalMisMatchError}
                </small>
              </td>
              <td colSpan={hasMultiVoucherExcludePermission ? 4 : 3}></td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}

export default Voucher365;
