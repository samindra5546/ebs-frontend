import { yupResolver } from '@hookform/resolvers/yup';
import { format } from 'date-fns';
import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import { Button, Col, Row, Table } from 'react-bootstrap';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { toast } from 'react-toastify';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { allowOnlyNumber } from '../../../utils/commonFunc';
import { FORM_TEXTS } from '../../../utils/formText';
import formatDate from '../../../utils/formatDate';
import toWords from '../../../utils/numberToWordsBD';
import VoucherEnterSchema from '../../centralconfiguration/validation/VocherEnterSchema';
import CommonInputFields, { Label } from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import Swal from "sweetalert2";

import styles from "./CreateVoucherEntry.module.css";
import { useNavigate } from 'react-router-dom';
import { voucher_list_route__path } from '../../../utilities/pathName';
import SearchableDropdown from '../../common/SearchableDropdown';
import CustomAttachment from '../../../../requisition/components/custom/CustomAttachment';
import useGETRe from './../../../../requisition/hooks/useGet';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import AccReactSelectInputController from '../../common/FormController/AccReactSelectInputController';
import axiosErrorHandler from '../../../../requisition/helpers/axiosErrorHandler';
import { replace } from 'lodash';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import { DeleteIdContext } from '../../../../requisition/context/DeleteIdContext';

// main component
function CreateVoucherEntry({ closebtn, voucherId, editItem, refetch, gotoVoucherList }) {
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState('');
  const [tempId, setTempId] = useState();
  const [requisitionNo, setRequisitionNo] = useState('')
  const [currentBalanceState, setCurrentBalanceState] = useState([]);
  const [templateId, setTemplateId] = useState('');

  const { deletedIds } = useContext(DeleteIdContext);
  const _deletedIds = deletedIds?.filter((item) => item !== '');

  const {
    data: { data: tempDropOptions } = {},
    refetch: tempDropOptionsRefetch
  } = useGET(API.DropDownListAccountingTemplate) ?? {};
  const { data: transDate, isLoading: isLoadingTransDate } = useGET(
    API.GetSetupDateOfParentGL
  );

  const {
    data: { data: requisitionList } = {},
  } = useGETRe({ apiEndpoint: API.get_requisition_dropdown__url })

  const _requisitionList = requisitionList?.map((data) => ({ name: data?.code, id: data?.code }))

  const navigate = useNavigate();

  const {
    handleSubmit,
    control,
    reset,
    register,
    trigger,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(VoucherEnterSchema),
    defaultValues: {
      transNo: null,
      clearingDate: null,
      requisitionNo: '',
      transactionDetailsGlobals: [
        {
          serialNo: 1,
          accountNo: '',
          accName: '',
          drAmount: '',
          crAmount: '',
          accountParticular: '',
          chartofAccountId: 0,
          currentBalance: '',
          remainingCrAmount: 0,
          remainingDrAmount: 0,
        },
        {
          serialNo: 2,
          accountNo: '',
          accName: '',
          drAmount: '',
          crAmount: '',
          accountParticular: '',
          chartofAccountId: 0,
          currentBalance: '',
          remainingCrAmount: 0,
          remainingDrAmount: 0,
        }
      ],
      amountInWords: ""
    },
    values: editItem
      ? {
        ...editItem,
        transactionDetailsGlobals: editItem?.transactionDetailsGlobals?.map(
          (item) => ({
            ...item,
            drAmount:
              parseFloat(item?.drCrAmount) > 0
                ? parseFloat(item?.drCrAmount)
                : 0,
            crAmount:
              parseFloat(item?.drCrAmount) < 0
                ? parseFloat(Math.abs(item?.drCrAmount))
                : 0
          })
        )
      }
      : null
  });


  // add transaction success function
  const onSuccess = async (message, data, payload) => {
    const formData = new FormData();
    // files
    for (let i = 0; i < payload?.files?.length; i++) {
      formData.append('files', payload?.files?.[i]);
    }
    // deleted ids
    for (let i = 0; i < payload?.files?.length; i++) {
      formData.append('deletedId', payload?.files?.[i]);
    }
    // transaction no
    formData.append('transactionNo', String(data?.refNo))

    try {
      await accountingAxiosInstance.post(API.create_voucher_attachment__url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      })
    } catch (error) {
      axiosErrorHandler(error)
    }

    // notifySuccess(message);
    Swal.fire({
      title: message,
      text: `Transaction No: ${data?.refNo ?? "-0-"}`,
      icon: 'success'
    });

    reset();
    closebtn();
    navigate(voucher_list_route__path);
  };


  const { mutate, isLoading } = usePost(API.AddTransaction, onSuccess);

  function onSuccessFileMutation() { }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'transactionDetailsGlobals'
  });

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const _handleSubmit = async (data) => {
    const total = totalDrCrAmount();
    if (total?.totalDrAmount <= 0 || total?.totalCrAmount <= 0) {
      toast.error('Error! Total amount must be more than zero.');
      return;
    }
    if (total?.totalDrAmount !== total?.totalCrAmount) {
      toast.error('Error! Total amount must be same.');
      return;
    }
    const transformtransactionDetails = data?.transactionDetailsGlobals?.map(
      (item, index) => ({
        serialNo: index + 1,
        accountNo: item?.accountNo,
        chartofAccountId: item?.chartofAccountId,
        drCrAmount:
          parseFloat(item?.drAmount) > 0
            ? parseFloat(item?.drAmount)
            : parseFloat(item?.crAmount) > 0
              ? -item?.crAmount
              : null,
        accountParticular: item?.accountParticular
      })
    );
    const payload = {
      ...data,
      transDate: formatDate(data?.transDate),
      clearingDate: formatDate(data?.clearingDate),
      transactionDetailsGlobals: transformtransactionDetails
    };

      // creating
      try {
        const voucherEntryResponse = await accountingAxiosInstance.post(API.AddTransaction, payload);

        // notifySuccess(message);
        Swal.fire({
          title: voucherEntryResponse?.data?.message,
          text: `Transaction No: ${voucherEntryResponse?.data?.data?.refNo ?? "-0-"}`,
          icon: 'success'
        });

        if (editItem?.id) {
          // common form-data
          const formData = new FormData();

          //-- files
          for (let i = 0; i < payload?.files?.length; i++) {
            formData.append('files', payload?.files?.[i]);
          }
          //-- deleted id's
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('deletedId', String(_deletedIds[i]));
          }

          //-- transaction no
          formData.append('transactionNo', String(voucherEntryResponse?.data?.data?.refNo))

          // deleted and new attachments
          if ((_deletedIds?.length > 0) || (payload?.files?.length > 0)) {
            try {
              await accountingAxiosInstance.post(API.create_voucher_attachment__url, formData, {
                headers: {
                  'Content-Type': 'multipart/form-data',
                }
              })
  
              reset();
              closebtn();
              navigate(voucher_list_route__path);
            } catch (error) {
              notifyError(error)
              axiosErrorHandler(error)
            }
          } 
        } else {
          if (payload?.files?.length > 0) {
            const formData = new FormData();
            // files
            for (let i = 0; i < payload?.files?.length; i++) {
              formData.append('files', payload?.files?.[i]);
            }
  
            // transaction no
            formData.append('transactionNo', String(voucherEntryResponse?.data?.data?.refNo))
  
            try {
              await accountingAxiosInstance.post(API.create_voucher_attachment__url, formData, {
                headers: {
                  'Content-Type': 'multipart/form-data',
                }
              })
  
              reset();
              closebtn();
              navigate(voucher_list_route__path);
            } catch (error) {
              notifyError(error)
              axiosErrorHandler(error)
            }
          } else {
            reset();
            closebtn();
            navigate(voucher_list_route__path);
          }
        }
      } catch (error) {
        axiosErrorHandler(error)
      }
  };

  // 
  const transactionDetailsGlobalsList = watch('transactionDetailsGlobals');

  const totalDrCrAmount = () => {
    let totalDrAmount = 0;
    let totalCrAmount = 0;

    transactionDetailsGlobalsList?.map((item) => {
      if (!item?.drAmount && !item?.crAmount) {
        return;
      }
      totalDrAmount += parseFloat(item?.drAmount ? item?.drAmount : 0);
      totalCrAmount += parseFloat(item?.crAmount ? item?.crAmount : 0);
    });

    if (totalDrAmount || totalCrAmount) {
      setValue(
        'amountInWords',
        toWords.convert(
          totalDrAmount > totalCrAmount ? totalDrAmount : totalCrAmount
        )
      );

      return {
        totalDrAmount,
        totalCrAmount
      };
    }

    // setValue('amountInWords', toWords.convert(0))
    return {
      totalDrAmount: 0,
      totalCrAmount: 0
    }
  };

  function remainingCrDrAmount() {
    const remainingCrDrAmount = totalDrCrAmount()?.totalDrAmount - totalDrCrAmount()?.totalCrAmount;

    // if (((totalDrCrAmount()?.totalDrAmount <= 0) || (totalDrCrAmount()?.totalCrAmount <= 0))) {
    //   console.log('d1: ', totalDrCrAmount()?.totalDrAmount);
    //   console.log('d2: ', totalDrCrAmount()?.totalCrAmount);
    // }

    if (remainingCrDrAmount === 0) {
      return {
        remainingCrAmount: 0,
        remainingDrAmount: 0,
      }
    } else if (remainingCrDrAmount > 0) {
      return {
        remainingCrAmount: remainingCrDrAmount,
        remainingDrAmount: 0,
      }
    } else {
      return {
        remainingCrAmount: 0,
        remainingDrAmount: Math.abs(remainingCrDrAmount),
      };
    }
  }

  function getCurrentBalance(index) {
    const currentDrAmount = transactionDetailsGlobalsList?.[index]?.drAmount ?? 0;
    const currentCrAmount = transactionDetailsGlobalsList?.[index]?.crAmount ?? 0;
    const currentBalance = transactionDetailsGlobalsList?.[index]?.currentBalance ?? 0;
    const currAccTypeId = parseInt(transactionDetailsGlobalsList?.[index]?.currentAccTypeId);

    const _currentBalance = parseFloat(currentBalance || 0) + ((parseFloat(currentDrAmount || 0)) - (parseFloat(currentCrAmount || 0)));

    if (currAccTypeId === 1 || currAccTypeId === 4) {
      if (_currentBalance >= 0) {
        return <span>c.b: {_currentBalance || 0}</span>
      }
      return <span className='text-danger'>c.b: ({Math.abs(_currentBalance) || 0})</span>
    } else {
      if (_currentBalance >= 0) {
        return <span className='text-danger'>c.b: {Math.abs(_currentBalance || 0)}</span>
      }
      return <span>c.b: ({Math.abs(_currentBalance || 0)})</span>
    }
  }

  const getItemFromParentGlTable = (item) => {
    setValue(`${modalName}.accountNo`, item?.accountNo);
    setValue(`${modalName}.accName`, item?.accName);
    clearErrors([`${modalName}.accountNo`, `${modalName}.accName`]);
  };

  const getSelectedValueGlName = (obj, index) => {
    if (!obj) return;
    setValue(`${index}.accountNo`, obj?.accountNo);
    setValue(`${index}.accName`, obj?.accName);
    setValue(`${index}.chartofAccountId`, obj?.id);
    setValue(`${index}.currentBalance`, obj?.currentBalance)
    setValue(`${index}.currentAccTypeId`, obj?.accTypeId)
  };

  const selectedTempId = watch('template');

  const _handleChangeTemplate = (tempInfo) => {
    const fetchTempData = async (id) => {
      try {
        const response = await accountingAxiosInstance.get(
          API.GetAccountingTemplateById + `Id=${id}`
        );
        const temp = response?.data?.data;
        setValue('templateName', temp?.templateName);
        setValue('genParticular', temp?.genParticular);
        setValue('additionalInfo', temp?.additionalInfo);
        const transformAccountingTemplateDetails =
          temp?.accountingTemplateDetails?.map((item) => ({
            serialNo: item?.serialNo,
            accountNo: item?.accountNo,
            chartofAccountId: 0,
            drAmount:
              parseFloat(item?.drCrAmount) > 0
                ? parseFloat(item?.drCrAmount)
                : 0,
            crAmount:
              parseFloat(item?.drCrAmount) < 0
                ? parseFloat(item?.drCrAmount)
                : 0,
            accountParticular: item?.accParticular
          }));
        setValue(
          'transactionDetailsGlobals',
          transformAccountingTemplateDetails
        );
      } catch (error) {
        throw new Error('Error fetching data from API');
      }
    };
    setTempId(tempInfo?.id);
    tempInfo?.id ? fetchTempData(tempInfo?.id) : setValue('templateName', '');
  };
  
  const fetchTempData = async (id) => {
    try {
      const response = await accountingAxiosInstance.get(
        API.GetAccountingTemplateById + `Id=${id}`
      );
      const temp = response?.data?.data;
      setValue('templateName', temp?.templateName);
      setValue('genParticular', temp?.genParticular);
      setValue('additionalInfo', temp?.additionalInfo);
      const transformAccountingTemplateDetails =
        temp?.accountingTemplateDetails?.map((item) => ({
          serialNo: item?.serialNo,
          accountNo: item?.accountNo,
          chartofAccountId: 0,
          drAmount:
            parseFloat(item?.drCrAmount) > 0
              ? parseFloat(item?.drCrAmount)
              : 0,
          crAmount:
            parseFloat(item?.drCrAmount) < 0
              ? parseFloat(item?.drCrAmount)
              : 0,
          accountParticular: item?.accParticular
        }));
      setValue(
        'transactionDetailsGlobals',
        transformAccountingTemplateDetails
      );
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  useEffect(() => {
    fetchTempData(selectedTempId)
  }, [selectedTempId])

  const _handleSaveTemplate = async () => {
    const templateName = watch('templateName');
    if (!templateName) {
      toast.error('Enter Template Name');
      return;
    }
    const genParticular = watch('genParticular');
    const additionalInfo = watch('additionalInfo');
    const transformTransactionDetails = watch('transactionDetailsGlobals')?.map(
      (item, index) => ({
        serialNo: item?.serialNo,
        accountNo: item?.accountNo,
        chartofAccountId: item?.chartofAccountId,
        accParticular: item?.accountParticular,
        accName: item?.accName
      })
    );

    let checkEmptyAccNo = false;
    transformTransactionDetails.filter((item) => {
      if (!item.accountNo) {
        checkEmptyAccNo = true;
        return;
      }
    });

    if (checkEmptyAccNo) {
      toast.error(`Enter Account No`);
      return;
    }

    try {
      const res = tempId
        ? await accountingAxiosInstance.put(API.UpdateAccountingTemplate, {
          id: tempId,
          templateName,
          genParticular,
          additionalInfo,
          accountingTemplateDetails: transformTransactionDetails
        })
        : await accountingAxiosInstance.post(API.AddAccountingTemplate, {
          templateName,
          genParticular,
          additionalInfo,
          accountingTemplateDetails: transformTransactionDetails
        });

      res?.data && toast.success('Successfully save template.');
      //refetch updated list
      tempDropOptionsRefetch();
    } catch (error) {
      toast.error('Something went wrong! Try again.');
    }
  };

  // form text
  const { CLEAR, UPDATE, SUBMIT } = FORM_TEXTS;

  // clear form state
  const fnClear = () => {
    if (editItem?.id) {
      reset({
        ...editItem,
        transactionDetailsGlobals: editItem?.transactionDetailsGlobals?.map(
          (item) => ({
            ...item,
            drAmount:
              parseFloat(item?.drCrAmount) > 0
                ? parseFloat(item?.drCrAmount)
                : 0,
            crAmount:
              parseFloat(item?.drCrAmount) < 0
                ? parseFloat(Math.abs(item?.drCrAmount))
                : 0
          })
        )
      }),
        _handleChangeTemplate();
    } else {
      reset({
        transDate: transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : '',
        clearingDate: transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : '',
        accountNo: '',
        accName: '',
        transactionDetailsGlobals: [
          {
            serialNo: 1,
            accountNo: '',
            accName: '',
            drAmount: '',
            crAmount: '',
            accountParticular: '',
            chartofAccountId: 0
          },
          {
            serialNo: 2,
            accountNo: '',
            accName: '',
            drAmount: '',
            crAmount: '',
            accountParticular: '',
            chartofAccountId: 0
          }
        ]
      });
    }
  };

  const fnMinValueDate = (transactionData) => {
    const { backdateTransAllowed, activeYearFromDate } = transactionData ?? {};

    if (backdateTransAllowed) {
      return new Date(activeYearFromDate);
    } else if (activeYearFromDate) {
      return new Date(getValues('transDate'));
    } else {
      return new Date();
    }
  };

  const fnMaxValueDate = () => {
    const transactionDate = getValues('transDate');

    if (transactionDate) {
      return new Date(transactionDate);
    } else {
      return new Date();
    }

    //? remove this after solve
    // transectiondate?.data?.activeYearToDate
    //                         ? new Date(transectiondate?.data?.activeYearToDate)
    //                         : new Date()
  };

  // Function to check if a date is weekend
  const isWeekend = (date, weekend) => {
    const abbreviatedDayName = format(date, 'EEE');
    return !weekend.includes(abbreviatedDayName);
  };

  useEffect(() => {
    !editItem?.id &&
      setValue(
        'transDate',
        transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : ''
      );
    !editItem?.id &&
      setValue(
        'clearingDate',
        transDate?.data?.lastOpenDate
          ? new Date(transDate?.data?.lastOpenDate)
          : ''
      );
  }, [transDate?.data?.lastOpenDate]);

  const {
    data: transectiondate,
    isLoading: IsLoading,
    isError: IsError
  } = useGET(API.FinancialDateTransection);

  const { data: voucherTypeDropdown } = useGET(API.get_dropdown_for_voucher_category)

  const voucherCategoryType = voucherTypeDropdown?.data?.map((voucherType) => ({
    label: voucherType?.name,
    value: voucherType?.id,
  }))

  const sections = [
    {
      id: 1,
      name: 'voucher',
      title: 'Voucher',
      fields: [
        {
          label: 'Voucher Type',
          name: 'voucherCategoryId',
          type: 'dropdown',
          placeholder: 'Select Voucher Type',
          options: voucherCategoryType,
          dataLabel: 'label',
          dataValue: 'value',
          required: false,
        },
        {
          label: 'TXN No',
          name: 'transNo',
          type: 'text',
          placeholder: 'Enter TXN code',
          required: false,
          disabled: true
        },
        {
          label: 'TXN Date',
          name: 'transDate',
          type: 'date',
          placeholder: 'Enter TXN Date',
          disabled: true,
          required: true
        },
        {
          label: 'Value Date',
          name: 'clearingDate',
          type: 'date',
          placeholder: 'Enter Value Date',
          required: true
        }
      ]
    },
    {
      id: 2,
      name: 'voucherDetails',
      title: 'Voucher Details',
      fields: []
    },
    {
      id: 3,
      name: 'templateInfo',
      title: 'Template Info',
      fields: [
        {
          label: 'Select Template',
          name: 'template',
          type: 'dropdown',
          placeholder: 'Select Template',
          options: tempDropOptions,
          dataLabel: 'name',
          dataValue: 'id'
        },
        {
          label: 'Template Name',
          name: 'templateName',
          type: 'text',
          placeholder: 'Enter Template Name'
        },
        {
          label: 'Save Template',
          type: 'templateSaveButton'
        }
      ]
    },
    {
      id: 4,
      name: 'generalInfo',
      title: 'General Info',
      fields: [
        {
          label: 'Amount In Words: ',
          name: 'amountInWords',
          type: 'labelText',
          placeholder: 'Total Amount In Words',
          disabled: true
        },
        {
          label: 'Requisition No ',
          name: 'requisitionNo',
          options: _requisitionList,
          type: 'searchableDropdown',
          placeholder: 'Select Requisition No',
          disabled: false,

        },
        {
          label: 'Attachments:',
          name: 'fiels',
          type: 'attachments',
        },
        {
          label: 'General Particulars',
          name: 'genParticular',
          type: 'textarea',
          placeholder: 'Enter General Particulars',
          style: { minHeight: '100px' },
          required: true
        },
        {
          label: 'Additional Info',
          name: 'additionalInfo',
          type: 'textarea',
          rows: 4,
          cols: 4,
          style: { minHeight: '200px' },
          placeholder: 'Enter Additional Info'
        }
      ]
    }

    // Add more field objects for other types (daterange, select, radio, checkbox) here
  ];

  const fnSetTemplatePlaceholder = (field) => {
    if (field?.type === 'dropdown') {
      const placeholder =
        tempDropOptions?.length > 0 ? field?.placeholder : 'No template found!';

      return placeholder;
    } else {
      return 'Enter Template Name';
    }
  };

  useEffect(() => {
    if (watch('template')) {
      setTemplateId(watch('template'))
    }
  }, [watch('template')]);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          {sections?.map((item, index) => (
            <fieldset
              key={index}
              className="border rounded"
              style={{ marginBottom: '2%', paddingLeft: '2%' }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                {item?.title}
              </legend>
              {item?.name === 'voucherDetails' && (
                <>
                  <div className="row">
                    <Table
                      responsive
                      className="primary-table-bordered table-bordered row">
                      <thead className="thead-primary">
                        <tr className="row bg-primary">
                          <th className="" style={{ maxWidth: '3rem' }}>
                            SL
                          </th>
                          <th className="col-md-2">Account No. </th>
                          <th className="col-md-4">Account Name</th>
                          <th
                            className="col-md-1"
                            style={{ minWidth: '140px' }}>
                            Dr. Amount
                          </th>
                          <th
                            className="col-md-1"
                            style={{ minWidth: '140px' }}>
                            Cr. Amount
                          </th>
                          <th
                            className="col-md-2 "
                          // style={{ maxWidth: "200px" }}
                          >
                            Particulars
                          </th>
                        </tr>
                      </thead>
                    </Table>

                    <div className="row">
                      {fields.map((item, index) => {
                        return (
                          <div key={item.id} className="row mt-2">
                            <div className="" style={{ maxWidth: '3rem', transform: 'translateY(10px)', whiteSpace: 'nowrap' }}>
                              {index + 1}
                            </div>

                            <div className="col-md-2 col-xxxl- p-0 ms-1">
                              <div className="position-relative">
                                <CommonInputFields
                                  errors={errors}
                                  type={'autocomplete'}
                                  name={`transactionDetailsGlobals.${index}.accountNo`}
                                  asyncOptionsUrl={API.GlCode + '?glCode='}
                                  dataLabel="accountNo"
                                  dataValue="accountNo"
                                  control={control}
                                  inputDisable={true}
                                  getSelectedValue={(obj) =>
                                    getSelectedValueGlName(
                                      obj,
                                      `transactionDetailsGlobals.${index}`
                                    )
                                  }
                                />
                                <Button
                                  className="position-absolute top-0 p-2"
                                  variant="outline-primary"
                                  style={{ right: 0 }}>
                                  <BiSearch
                                    size={25}
                                    onClick={() => {
                                      setShowModal(true);
                                      setModalName(
                                        `transactionDetailsGlobals.${index}`
                                      );
                                    }}
                                  />
                                </Button>
                              </div>

                              {/* current balance information */}
                              <div style={{ transform: 'translateY(-15px)' }}>
                                {transactionDetailsGlobalsList?.[index]?.currentAccTypeId && getCurrentBalance(index)}
                              </div>

                              {errors?.transactionDetailsGlobals && (
                                <div
                                  className="text-danger"
                                  style={{ marginTop: -15 }}>
                                  {
                                    errors?.transactionDetailsGlobals[index]
                                      ?.accountNo?.message
                                  }
                                </div>
                              )}
                            </div>
                            <div className="col-md-4 p-0 ms-1">
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accName`}
                                control={control}
                                disabled={true}
                              />
                            </div>

                            <div
                              className="col-md-1 p-0 ms-1"
                              style={{ minWidth: '140px' }}>
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                style={{ textAlign: 'right' }}
                                name={`transactionDetailsGlobals.${index}.drAmount`}
                                disabled={watch(
                                  `transactionDetailsGlobals.${index}.crAmount`
                                )}
                                control={control}
                                onKeyPress={allowOnlyNumber}
                                onChangeCustom={(e) => {
                                  const input = e.target.value;
                                  const decimalRegex = /^\d*\.?\d{0,2}$/; // Allows up to two decimal places

                                  if (!decimalRegex.test(input)) {
                                    // If the input doesn't match the pattern, remove the last character
                                    e.target.value = input.slice(
                                      0,
                                      input.length - 1
                                    );
                                  }
                                }}
                              />
                            </div>
                            <div
                              className="col-md-1 p-0 ms-1"
                              style={{ minWidth: '140px' }}>
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                style={{ textAlign: 'right' }}
                                name={`transactionDetailsGlobals.${index}.crAmount`}
                                disabled={watch(
                                  `transactionDetailsGlobals.${index}.drAmount`
                                )}
                                control={control}
                                onKeyPress={allowOnlyNumber}
                                onChangeCustom={(e) => {
                                  const input = e.target.value;
                                  const decimalRegex = /^\d*\.?\d{0,2}$/; // Allows up to two decimal places

                                  if (!decimalRegex.test(input)) {
                                    // If the input doesn't match the pattern, remove the last character
                                    e.target.value = input.slice(
                                      0,
                                      input.length - 1
                                    );
                                  }
                                }}
                              />
                            </div>
                            <div className="col-md-2 p-0 ms-1">
                              <CommonInputFields
                                errors={errors}
                                type={'text'}
                                name={`transactionDetailsGlobals.${index}.accountParticular`}
                                control={control}
                              />
                            </div>

                            <div className="position-relative">
                              <div
                                className={`${styles.removeBtnPositionStyle} position-absolute`}
                              >
                                <Button
                                  onClick={() => remove(index)}
                                  style={{
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    display: 'flex'
                                  }}
                                  variant="none"
                                  disabled={fields.length < 3}>
                                  <MdRemoveCircle
                                    style={{
                                      fontSize: '30px',
                                      color: fields.length < 3 ? 'gray' : 'red'
                                    }}
                                  />
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {/* total amount */}
                    <div className="row">
                      <div
                        className="col-xl-6 text-xl-end fs-4 fw-bold p-1  "
                        style={{ marginLeft: '2.55rem' }}>
                        Total Amount:
                      </div>
                      <div className="col-1 p-0 " style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`totalDrAmount`}
                          control={control}
                          disabled={true}
                          value={totalDrCrAmount()?.totalDrAmount?.toFixed(2)}
                        />
                      </div>

                      <div
                        className="col-1 p-0 ms-2"
                        style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`totalCrAmount`}
                          control={control}
                          disabled={true}
                          value={totalDrCrAmount()?.totalCrAmount?.toFixed(2)}
                        />
                      </div>
                    </div>

                    {/* remaining amount */}
                    <div className="row">
                      <div
                        className="col-xl-6 text-xl-end fs-4 fw-bold p-1  "
                        style={{ marginLeft: '2.55rem' }}>
                        Remaining Amount:
                      </div>

                      <div className="col-1 p-0 " style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`remainingDrAmount`}
                          control={control}
                          disabled={true}
                          value={remainingCrDrAmount()?.remainingDrAmount?.toFixed(2)}
                        />
                      </div>

                      <div
                        className="col-1 p-0 ms-2"
                        style={{ minWidth: '140px' }}>
                        <CommonInputFields
                          errors={errors}
                          type={'number'}
                          name={`remainingCrAmount`}
                          control={control}
                          disabled={true}
                          value={remainingCrDrAmount()?.remainingCrAmount?.toFixed(2)}
                        />
                      </div>
                      <div className="position-relative">
                        <div
                          className={`${styles.createBtnPositionStyle} position-absolute`}>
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
                                serialNo: fields?.length + 1,
                                accountNo: '',
                                accName: '',
                                drAmount: '',
                                crAmount: '',
                                accountParticular: '',
                                chartofAccountId: 0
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
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {item?.name === 'templateInfo' ? (
                <form>
                  <Row key={item?.name}>
                    {item?.fields?.map((field) => (
                      <Fragment key={field?.name}>
                        {field?.name === 'template' ? <Col
                          xs={12}
                          sm={field?.type === 'templateSaveButton' ? 2 : 5}
                        >
                          {field?.type === 'templateSaveButton' && (
                            <Button onClick={_handleSaveTemplate}>
                              {tempId ? 'Update Template' : field?.label}
                            </Button>
                          )}

                            <div className="row">
                              <div className="col-12 col-lg-4 col-xl-4">
                            <Label label={'Select Template: '} />
                            </div>

                            <div className="col-12 col-lg-8 col-xl-8">
                          <AccReactSelectInputController
                            control={control}
                            options={tempDropOptions}
                            name={'template'}
                            onInputChange={setTemplateId}
                          />
                          </div>
                            </div>
                        </Col>
                          : <Col
                            xs={12}
                            sm={field?.type === 'templateSaveButton' ? 2 : 5}
                          >
                            {field?.type === 'templateSaveButton' && (
                              <Button onClick={_handleSaveTemplate}>
                                {tempId ? 'Update Template' : field?.label}
                              </Button>
                            )}
                            <CommonInputFields
                              label={field?.label}
                              errors={errors}
                              type={field?.type}
                              name={field?.name}
                              control={control}
                              {...field}
                              getSelectedValue={_handleChangeTemplate}
                              placeholder={fnSetTemplatePlaceholder(field)}
                            // {...(field?.name === 'template' && {
                            //   getSelectedValue: _handleChangeTemplate,
                            // })}
                            />
                          </Col>}
                      </Fragment>
                    ))}
                  </Row>
                </form>
              ) : item?.name === 'generalInfo' ? (
                <Row>
                  {item?.fields?.map((field) => (
                    <Col 
                      xs={12}
                      lg={
                        field?.name === "amountInWords" ? 9 : field?.name === "requisitionNo" ? 3 : 12}
                      xxl={
                        field?.name === "amountInWords" ? 10 : field?.name === "requisitionNo" ? 2 : 12
                      } 
                    key={field?.name}>
                      {field?.name === "amountInWords"
                        ?
                        <div className='mb-3'>
                          <Label
                            label={field?.label}
                            required={field?.required}
                            className={'w-auto mb-3'}
                            style={{ transform: 'translateY(10px)' }}
                          />

                          <div className="w-100">
                            <Controller
                              name={field?.name}
                              control={control}
                              disabled={true}
                              render={({ field: rField }) => (
                                <input
                                  type={field?.type}
                                  className="form-control"
                                  placeholder={field?.placeholder}
                                  autoComplete='off'
                                  {...rField}
                                />
                              )}
                            />
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.field?.name?.message}
                            </p>
                          )}
                        </div>
                        :
                        (field?.type === 'searchableDropdown')
                          ?
                          <div className='row mb-3'>
                            <label
                              className="col-form-label mt-0"
                              htmlFor={field?.name}>
                              {field?.label}
                            </label>

                            <AccReactSelectInputController
                              control={control}
                              options={_requisitionList}
                              name="requisitionNo"
                              onInputChange={setRequisitionNo}
                            />
                          </div>

                          : field?.type === 'attachments'
                            ? <div className="row mb-3 ">
                              <div className="col-xs-12 col-sm-4 col-md-3 col-lg-2">
                                <Label
                                  label={field?.label}
                                  required={field?.required}
                                />
                              </div>
                              <div className="col-xs-12 col-sm-8 col-md-9 col-lg-10">
                                <CustomAttachment
                                  control={control}
                                  multiple={true}
                                  lenghtInfo={`(Width: 250px X Height: 250px)`}
                                  aspectRatioInfo={'100/100'}
                                  registerName={'files'}
                                  registerpath={(v) =>
                                    setValue(`files.path`, v?.path)
                                  }
                                  savedFiles={editItem?.voucherAttachments}
                                />
                              </div>
                            </div>
                            : <Fragment>
                              <Label label={field?.label} required={field?.required} />
                              <CommonInputFields
                                // label={field?.label}
                                errors={errors}
                                type={field?.type}
                                name={field?.name}
                                control={control}
                                {...(item?.name === 'generalInfo' && {
                                  ...field,
                                  label: ''
                                })}
                              />
                            </Fragment>}
                    </Col>
                  ))}
                </Row>
              ) : (
                <Row>
                  {item?.fields?.map((field) => (
                    <Col
                      xs={12}
                      sm={item?.name === 'generalInfo' ? 12 : 6}
                      key={field?.name}>
                      {field?.type === 'templateSaveButton' && (
                        <Button>{field?.label}</Button>
                      )}
                      <CommonInputFields
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        errors={errors}
                        control={control}
                        {...field}
                        {...(field?.name === 'clearingDate' && {
                          minDate: fnMinValueDate(transectiondate?.data),
                          maxDate: fnMaxValueDate(),
                          filterDate: (date) =>
                            !transectiondate?.data?.weekendTransAllowed
                              ? isWeekend(
                                date,
                                transectiondate?.data?.weekends.split(',')
                              )
                              : true
                        })}
                      />
                    </Col>
                  ))}
                </Row>
              )}
            </fieldset>
          ))}
          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={fnClear}>
              {CLEAR}
            </button>

            <button type="button" onClick={gotoVoucherList} className='btn btn-secondary mt-2'>
              Back
            </button>

            <Button type="submit" variant="primary" className="mt-2">
              {editItem?.id ? UPDATE : SUBMIT}
            </Button>
          </div>
        </form>
        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          criteria={'c'}
          size={'lg'}
          getItemFromParentGlTable={getItemFromParentGlTable}
          status={true}
        />
      </div>
    </div>
  );
}

export default CreateVoucherEntry;
