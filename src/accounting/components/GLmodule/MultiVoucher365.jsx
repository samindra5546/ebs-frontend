import React, { useState } from 'react';
import AccPageTitle from '../common/AccPageTitle';
import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { checkForConfirmation } from '../../utils/other-text';
import CommonInputFields from '../common/CommonInputFields';
import { Accordion, Button } from 'react-bootstrap';
import { MdAddCircle, MdDelete } from 'react-icons/md';
import CommonTooltip from '../common/CommonTooltip';
import Voucher365 from './Voucher365';
import {
  mapTransactionsForApi,
  multiFormInitialValue,
  newVoucher
} from './Helpers365/initialConfiguration';
import { multiVoucherValidation } from './Helpers365/multiVoucherValidation';

import usePost from '../../hooks/use-post.hook';
import Swal from 'sweetalert2';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import formatDate from '../../utils/formatDate';
import './Helpers365/__common_styles_365.css';

const MultiVoucher365 = () => {
  const [activeOverlay, setActiveOverlay] = useState(null);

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
    resolver: yupResolver(multiVoucherValidation),
    defaultValues: multiFormInitialValue
  });

  const {
    fields: voucherForms,
    append: appendVoucher,
    remove: removeVoucher
  } = useFieldArray({
    control,
    name: 'moduleWiseTransactions'
  });

  const { mutate: journalSubmitMutation, isLoading: journalSubmitLoading } =
    usePost(
      'api/Transaction/ModuleWiseTransactionMultipleAdd',
      (msg, res) => {
        console.log(res);
        // setValue('submit-txno', res?.documentNumber || '', {
        //   shouldDirty: true
        // });

        // Swal.fire({
        //   title: msg,
        //   text: `Document No: ${res?.documentNumber ?? '-0-'}`,
        //   icon: 'success'
        // }).then(() => {
        //   if (res?.documentNumber) {
        //     if (files?.length > 0) {
        //       // common form-data
        //       const formData = new FormData();

        //       //-- files
        //       for (let i = 0; i < files?.length; i++) {
        //         formData.append('Files', files?.[i]);
        //       }

        //       //-- transaction no
        //       formData.append('TransactionNo', String(res?.documentNumber));

        //       attachmentMutation(formData);
        //     }
        //     cleanForm();
        //   }
        // });

        setActiveOverlay(null);
        reset();
      },
      errorMessageHandler
    );

  const submitJournal = async (data) => {
    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to submit all entries?',
      isWarning: false
    });

    if (confirmation) {
      const formattedPayload = {
        ...data,
        batchDate: formatDate(data?.batchDate),
        moduleWiseTransactions: data?.moduleWiseTransactions?.map(
          (item = {}) => ({
            profitCenterId: item?.profitCenterId || null,
            financialCenterId: item?.financialCenterId || null,
            businessCenterId: item?.businessCenterId || null,
            departmentSetupId: item?.departmentSetupId || null,
            referenceCode: item?.referenceCode || '',
            purchaseOrderNumber: item?.purchaseOrderNumber || '',
            paymentMode: item?.paymentMode || '',
            genParticular: item?.genParticular || '',
            voucherCode: item?.voucherCode || '', //auto-generated
            voucherCategoryId: item?.voucherCategoryId || null,
            transDate: formatDate(item?.transDate),

            currencyInformationId: 1,
            requisitionNo: null,
            // periodId: null,
            bookingCode: null,
            paymentGatewayTrackingId: null,
            isAutoPosted: false,

            moduleWiseTransactionDetails: mapTransactionsForApi(
              item?.moduleWiseTransactionDetails
            )
          })
        )
      };
      // console.log(formattedPayload);

      journalSubmitMutation(formattedPayload);
    }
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

      if (confirmation) {
        setActiveOverlay(null);
        reset();
      }
    } else {
      setActiveOverlay(null);
      reset();
    }
  };

  //   position: 'fixed',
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
            className="row tiles-card p-3"
            // className="grid gap-3 tiles-card p-3"
            // style={{
            //   display: 'grid',
            //   gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))'
            // }}
          >
            {batchFields?.map((field, index) => (
              <div
                className="col-sm-6 col-lg-4"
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
                  // noBottomMargin={true}
                  // noBottomMargin={field?.noBottomMargin}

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
                <Accordion defaultActiveKey={0}>
                  <Accordion.Item
                    eventKey={voucherIndex}
                    style={{
                      marginBottom: 0,
                      paddingBottom: 0
                    }}>
                    <Accordion.Header
                      style={{
                        lineHeight: '0.8'
                      }}>
                      Voucher {voucherIndex + 1}
                    </Accordion.Header>
                    <Accordion.Body>
                      <div className="d-flex align-items-center justify-content-between pb-1">
                        <h4 className="fw-bold m-0">
                          Voucher {voucherIndex + 1}
                        </h4>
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
                        control={control}
                        errors={errors}
                        watch={watch}
                        getValues={getValues}
                        setValue={setValue}
                        currentIndex={voucherIndex}
                        activeOverlay={activeOverlay}
                        setActiveOverlay={setActiveOverlay}
                      />
                    </Accordion.Body>
                  </Accordion.Item>
                </Accordion>
              </div>
            );
          })}

          <div className="tiles-card multi-voucher-buttons">
            <div
              className="d-flex align-items-center justify-content-end p-3 gap-3"
              style={{ width: '55%' }}>
              <Button
                type="button"
                variant="danger"
                onClick={handleFormReset}
                disabled={journalSubmitLoading}>
                {'Clear'}
              </Button>

              <Button
                type="submit"
                variant="primary"
                disabled={journalSubmitLoading}>
                {'Submit'}
              </Button>
            </div>

            <div
              className="d-flex align-items-center justify-content-end pe-3"
              style={{ width: '45%' }}>
              <CommonTooltip text={'Voucher'} placement={'top'}>
                <Button
                  type="button"
                  className="p-0"
                  variant="none"
                  onClick={() => {
                    appendVoucher(...newVoucher);
                  }}
                  disabled={journalSubmitLoading}>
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
    required: true
  }
];

export default MultiVoucher365;

