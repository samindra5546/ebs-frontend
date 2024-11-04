import React, { useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import SearchModal from '../../../components/common/SearchModal';
import { BiSearch } from 'react-icons/bi';
import { API } from '../../../api/endpoints';
import formatDate from '../../../utils/formatDate';

const GeneralFilters = ({ sections, setFields }) => {
  const [showModal, setShowModal] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    // resolver: yupResolver(
    //   yup
    //     .object({
    //       transDate: yup
    //         .date()
    //         .nullable()
    //         .transform((value) => (isNaN(value) ? undefined : value))
    //         .required('Document Date is required'),
    //       voucherCategoryId: yup.string().required('Document type is required'),
    //       // currencyInformationId: yup.string().required('Currency is required'),
    //       valueDate: yup
    //         .date()
    //         .nullable()
    //         .transform((value) => (isNaN(value) ? undefined : value))
    //         .required('Clearing Date is required'),
    //       genParticular: yup.string().required('Narration is required'),
    //       periodId: yup.string().required('Period Id is required.'),
    //       purchaseOrderNumber: yup.string().when('voucherCategoryId', {
    //         is: (val) =>
    //           Boolean(val) &&
    //           (currentPostingKeyCategoryId === 1 ||
    //             currentPostingKeyCategoryId === 2),
    //         then: (schema) =>
    //           schema.required('Purchase order number is required.'),
    //         otherwise: (schema) => schema.notRequired()
    //       })
    //     })
    //     .required()
    // ),
    defaultValues: {
      isSPGL: true
      // transactionDetailsGlobals: [
      //   { ...journalDetailSingleRow, serialNo: 1 },
      //   { ...journalDetailSingleRow, serialNo: 2 }
      // ],
      // amountInWords: '',
      // transDate:
      //   !!transDate?.data?.lastOpenDate &&
      //   new Date(transDate?.data?.lastOpenDate)
    }
    // values: {
    //   currencyInformationId: 1,
    //   transDate:
    //     !!transDate?.data?.lastOpenDate &&
    //     new Date(transDate?.data?.lastOpenDate)
    // }
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleFormReset = () => {
    reset();
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    console.log(filterFields);
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    // console.log(data);
    // console.log(field);

    if (field?.name === 'customerId') setValue('customerName', data?.name);
    if (field?.name === 'supplierId') setValue('supplierName', data?.name);
  };

  const getSelectedValue = (data) => {
    // console.log(data);
    // setTimeout(() => {
    //   setValue('accName', data?.accName);
    //   setValue('chartOfParentAccountId', data?.id);
    // }, 0);
    setValue('accountName', data?.accName);
    // setValue('chartOfParentAccountId', data?.id);
  };

  const getItemFromParentGlTable = (data) => {
    console.log(data);
  };

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitForm)}>
        {sections
          //   ?.filter((field) => {
          //     if (
          //       selectedDocumentType === 'KZ' ||
          //       selectedDocumentType === 'KB'
          //     ) {
          //       return field?.name === 'chequeInfo' || true;
          //     } else {
          //       return field?.name !== 'chequeInfo';
          //     }
          //   })
          ?.map((section) => (
            <fieldset
              key={section?.name}
              className="border rounded"
              style={{
                padding: '0.825rem',
                marginBottom: '0.825rem'
              }}>
              {section?.showLegend && (
                <legend className="float-none w-auto fs-4 fw-bold">
                  {section?.title}
                </legend>
              )}

              {/* {section?.name === 'generalInfo' && ( */}
              <Row>
                {section?.fields
                  // ?.filter((field) => {
                  //   if (selectedDocumentType === 'KZ') {
                  //     // Show paymentMode, referenceNumber, and common fields for KZ
                  //     return (
                  //       field?.name === 'paymentMode' ||
                  //       field?.name === 'referenceNumber' ||
                  //       !['purchaseOrderNumber'].includes(field?.name)
                  //     );
                  //   } else if (
                  //     selectedDocumentType === 'KA' ||
                  //     selectedDocumentType === 'KR'
                  //   ) {
                  //     // Show purchaseOrderNumber and common fields for KA or KR
                  //     return (
                  //       field?.name === 'purchaseOrderNumber' ||
                  //       !['paymentMode', 'referenceNumber'].includes(
                  //         field?.name
                  //       )
                  //     );
                  //   } else {
                  //     // Show only common fields for other document types
                  //     return ![
                  //       'paymentMode',
                  //       'referenceNumber',
                  //       'purchaseOrderNumber'
                  //     ].includes(field?.name);
                  //   }
                  // })
                  ?.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={6}
                      xl={6}
                      xxl={4}>
                      <div
                        className="position-relative"
                        // style={{ border: '1px solid red' }}
                      >
                        <CommonInputFields
                          errors={errors}
                          control={control}
                          type={field?.type}
                          name={field?.name}
                          label={field?.label}
                          placeholder={field?.placeholder}
                          disabled={field?.disabled}
                          required={field?.required}
                          floatingLabel={field?.floatingLabel}
                          noBottomMargin={field?.noBottomMargin}
                          {...(field?.type === 'datePicker' && {
                            readOnly: field?.disabled,
                            canEdit: true
                          })}
                          {...(field?.type === 'checkbox' && {
                            text: field?.text
                          })}
                          //   {...(field?.name === 'valueDate' && {
                          //     weekEnds: !yearInfo?.data?.weekendTransAllowed
                          //       ? yearInfo?.data?.weekends
                          //       : '',

                          //     holidays: !yearInfo?.data?.holidayTransAllowed
                          //       ? yearInfo?.data?.holidays
                          //       : '',
                          //     min: () => fnMinValueDate(yearInfo?.data),
                          //     max: () => fnMaxValueDate()
                          //   })}

                          {...(field?.type === 'dropdown' && {
                            dataLabel: field?.dataLabel,
                            dataValue: field?.dataValue,
                            options: field?.options
                          })}
                          {...(field?.type === 'searchableDropdown' && {
                            isClearable: field?.isClearable,
                            labelKey: field?.dataLabel,
                            valueKey: field?.dataValue,
                            options: field?.options,
                            onChangeHandler: (data) =>
                              handleSearchableDropdown(data, field)
                          })}
                          // {...(field?.type === 'autocomplete' && {
                          //   dataLabel: field?.dataLabel,
                          //   dataValue: field?.dataValue,
                          //   options: field?.options,
                          //   getSelectedValue: (data) => {
                          //     handleSearchableDropdown(data, field);
                          //   },
                          //   onPasteAutoFill: true
                          // })}
                          {...(field?.type === 'autocomplete' && {
                            // placeholder: field?.isParentGl
                            //   ? 'Enter GL Code'
                            //   : 'Enter Recon GL Code',
                            asyncOptionsUrl:
                              (field?.isParentGl
                                ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                : API.GlCode) + `?isActive=true&glCode=`,
                            getSelectedValue: getSelectedValue,
                            // inputDisable: true,
                            dataLabel: 'accountNo',
                            dataValue: 'accountNo',
                            onPasteAutoFill: true
                          })}
                        />
                        {field?.type === 'autocomplete' && (
                          <Button
                            className="position-absolute top-0 p-2"
                            variant="outline-primary"
                            style={{ right: 0 }}>
                            <BiSearch
                              size={25}
                              onClick={() => {
                                setShowModal(true);
                                // setModalName(
                                //   `transactionDetailsGlobals.${index}`
                                // );
                              }}
                            />
                          </Button>
                        )}
                      </div>
                    </Col>
                  ))}
              </Row>
              {/* )} */}
            </fieldset>
          ))}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <Button
            type="submit"
            variant="primary"
            className="mt-2"
            // disabled={templateUpdateInProgress}
          >
            Preview
          </Button>

          <button
            type="button"
            className="btn btn-danger mt-2"
            onClick={handleFormReset}
            // disabled={
            //   templateUpdateInProgress ||
            //   journalSubmitLoading ||
            //   attachmentLoading
            // }
          >
            Clear
          </button>
        </div>
      </form>

      <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        criteria={'c'}
        size={'lg'}
        getItemFromParentGlTable={getItemFromParentGlTable}
        status={true}
        hasScrollAnimation={false}
        allowedTransaction="M"
      />
    </div>
  );
};

export default GeneralFilters;

