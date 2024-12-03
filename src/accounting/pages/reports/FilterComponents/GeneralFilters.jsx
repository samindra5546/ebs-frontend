import React, { useCallback, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
// import SearchModal from '../../../components/common/SearchModal';
// import { BiSearch } from 'react-icons/bi';
import { API } from '../../../api/endpoints';
import formatDate from '../../../utils/formatDate';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import useGET from '../../../hooks/use-get.hook';

const GeneralFilters = ({ sections, setFields }) => {
  const [showModal, setShowModal] = useState(false);

  const generateValidationSchema = (sections) => {
    const schemaFields = {};

    sections.forEach((section) => {
      section?.fields?.forEach((field) => {
        if (field?.required) {
          switch (field.type) {
            case 'text':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'searchableDropdown':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'datePicker':
              schemaFields[field.name] = yup
                .date()
                .required(`${field.label} is required`);
              break;
            // case 'checkbox':
            //   schemaFields[field.name] = yup.boolean().oneOf([true], `${field.text} must be checked`);
            //   break;

            default:
              schemaFields[field.name] = yup.mixed();
          }
        } else {
          schemaFields[field.name] = yup.mixed();
        }
      });
    });

    return yup.object().shape(schemaFields);
  };

  const validationSchema = generateValidationSchema(sections);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    // getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      isSPGL: true,
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate);
      clearErrors('toDate');
    }
  }, [fromDate, toDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleFormReset = () => {
    reset();
  };

  const convertStringToBoolean = (val) => {
    switch (val) {
      case 'yes':
        return true;
      case 'no':
        return false;

      default:
        return null;
    }
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      isSPGL: convertStringToBoolean(data?.isSPGL)
    };
    // console.log(filterFields);
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    // console.log(data);
    // console.log(field);

    if (field?.name === 'customerId') {
      setValue('customerName', data?.name);
      setValue('accountNumber', data?.number);
      clearErrors('customerName');
    }
    if (field?.name === 'supplierId') {
      setValue('supplierName', data?.name);
      setValue('accountNumber', data?.number);
      clearErrors('supplierName');
    }

    if (field?.name === 'bankId') {
      setValue('branchId', '');
      setValue('bankAccountId', '');
    }
    if (field?.name === 'branchId') {
      setValue('bankAccountId', '');
    }
    if (field?.name === 'bankAccountId') {
      setValue('accName', data?.bankAccountName);
      setValue('accNumber', data?.number);
    }
  };

  const handleSelectedDropdown = (data, field) => {
    return;
  };

  //   //deprecated
  //   const getSelectedValue = (data) => {
  //     // console.log(data);
  //     // setTimeout(() => {
  //     //   setValue('accName', data?.accName);
  //     //   setValue('chartOfParentAccountId', data?.id);
  //     // }, 0);
  //     setValue('accountName', data?.accName);
  //     // setValue('chartOfParentAccountId', data?.id);
  //   };
  //  //deprecated
  //   const getItemFromParentGlTable = (data) => {
  //     console.log(data);
  //   };

  const { data: BankDropDown } = useGET(API.DROPDOWN_BANK);
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    !!watch('bankId')
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    !!watch('branchId')
  );
  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name,
          number: acc.code
        }))
      : [];

  const optionsDecider = (fieldName) => {
    switch (fieldName) {
      case 'bankId':
        return BankDropDown?.data;
      case 'branchId':
        return BranchDropDown?.data;
      case 'bankAccountId':
        return BranchWiseAccountList;

      default:
        return [];
    }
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
                      {/* <div className="position-relative"> */}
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
                          canEdit: true,
                          min:
                            field?.name === 'toDate' ? new Date(fromDate) : ''
                        })}
                        {...(field?.type === 'checkbox' && {
                          text: field?.text
                        })}
                        {...(field?.type === 'dropdown' && {
                          dataLabel: field?.dataLabel,
                          dataValue: field?.dataValue,
                          options: field?.options,
                          getSelectedValue: (data) =>
                            handleSelectedDropdown(data, field)
                        })}
                        {...(field?.type === 'searchableDropdown' && {
                          isClearable: field?.isClearable,
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options:
                            field?.options?.length > 0
                              ? field?.options
                              : optionsDecider(field?.name),
                          onChangeHandler: (data) =>
                            handleSearchableDropdown(data, field)
                        })}

                        // {...(field?.type === 'autocomplete' && {
                        //   asyncOptionsUrl:
                        //     (field?.isParentGl
                        //       ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                        //       : API.GlCode) + `?isActive=true&glCode=`,
                        //   getSelectedValue: getSelectedValue,
                        //   // inputDisable: true,
                        //   dataLabel: 'accountNo',
                        //   dataValue: 'accountNo',
                        //   onPasteAutoFill: true
                        // })}
                      />
                      {/* {field?.type === 'autocomplete' && (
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
                        )} */}
                      {/* </div> */}
                    </Col>
                  ))}
              </Row>
            </fieldset>
          ))}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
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
          <Button
            type="submit"
            variant="primary"
            className="mt-2"
            // disabled={templateUpdateInProgress}
          >
            Preview
          </Button>
        </div>
      </form>

      {/* <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        criteria={'c'}
        size={'lg'}
        getItemFromParentGlTable={getItemFromParentGlTable}
        status={true}
        hasScrollAnimation={false}
        allowedTransaction="M"
      /> */}
    </div>
  );
};

export default GeneralFilters;

