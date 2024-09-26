import React, { useEffect, useState } from 'react';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import CommonTable from '../../components/common/CommonTable';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useAccessPermission from '../../hooks/useAccessPermission';
import styles from '../chequeManagement/common.module.css';
import { MdClose } from 'react-icons/md';
import CommonInputFields from '../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import { Button, Col, Row } from 'react-bootstrap';
import { API } from '../../api/endpoints';
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../../components/common/SearchModal';
import { FORM_TEXTS } from '../../utils/formText';
import useGET from '../../hooks/use-get.hook';
import { yupResolver } from '@hookform/resolvers/yup';
import SupplierValidationSchema from '../../components/centralconfiguration/validation/supplierValidationSchema';

const Supplier = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { SUPPLIER_TITLE_TEXT, TITLE_TEXT, SUPPLIER_LIST } =
    BREADCRUMB_TEXT.accPayable;

  const [isAdd, setIsAdd] = useState(false);
  //   const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  //   const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const headings = [
    { label: 'Supplier Name', className: '', key: 'supplierName' },
    { label: 'code', className: '', key: 'code' }
  ];

  //   const handleEdit = (data) => {
  //     setIsAdd(true);
  //     setIsUpdating(true);
  //     setEditableItem(data);
  //   };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    // setEditableItem({});
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(SupplierValidationSchema)
    // values: {
    //   operationName: editableItem?.operationName,
    //   serviceId: editableItem?.serviceId
    // }
  });

  const onSubmit = (data) => {
    const formData = {
      name: data?.name ?? '',
      chequeName: data?.chequeName ?? '',
      groupId: parseInt(data?.groupId),
      chartOfParentAccountId: parseInt(data?.chartOfParentAccountId),
      bankAccountId: parseInt(data?.bankAccountId),
      address: data?.address ?? '',
      mobileNumber: data?.mobileNumber ?? '',
      emailAddress: data?.emailAddress ?? '',
      contactPerson: data?.contactPerson ?? '',
      tinNumber: data?.tinNumber ?? '',
      withHoldingTaxType: data?.withHoldingTaxType ?? '',
      withHoldingTaxCode: data?.withHoldingTaxCode ?? '',
      currencyInformationId: parseInt(data?.currencyInformationId),
      binNumber: data?.binNumber ?? ''
    };
    console.log(formData);
  };

  const getSelectedValue = (data) => {
    setValue('accName', data?.accName);
    setValue('chartOfParentAccountId', data?.id);
  };

  //all drop downs
  const { data: BankDropDown } = useGET(
    API.DROPDOWN_BANK,
    null,
    isAdd ? true : false
  );
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    watch('bankId') ? true : false
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    watch('branchId') ? true : false
  );

  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name
        }))
      : [];

  const { data: BranchDetails } = useGET(
    `${API.BANK_BRANCH_ID}/${watch('branchId') ?? ''}`,
    null,
    watch('branchId') ? true : false
  );

  //   const { data: AccountDetails } = useGET(
  //     `${API.BANK_ACCOUNT_ID}/${watch('bankAccountId') ?? ''}`,
  //     null,
  //     watch('bankAccountId') ? true : false
  //   );

  const { data: CurrencyList } = useGET(
    `${API.currencydropdownyear}`,
    null,
    isAdd ? true : false
  );

  const CurrencyDropDown =
    CurrencyList?.data?.length > 0
      ? CurrencyList?.data?.map((cur) => ({
          name: `${cur.name} (${cur.code})`,
          id: cur.id
        }))
      : [];

  const getSelectedValueFromDropDown = (data, field) => {
    // console.log(data);
    // console.log(field);
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName);
  };

  useEffect(() => {
    setValue('routingNumber', BranchDetails?.data?.routingNumber);
  }, [BranchDetails]);

  useEffect(() => {
    setValue('bankAccountName', '');
  }, [watch('branchId')]);

  //   useEffect(() => {
  //     console.log('acc changed');
  //     setValue('bankAccountName', AccountDetails?.data?.bankAccountName);
  //     console.log(AccountDetails);
  //   }, [AccountDetails]);

  const sections = [
    {
      id: 1,
      name: 'supplierInfo',
      title: 'Supplier Information',
      fields: [
        {
          label: 'Group',
          name: 'groupId',
          type: 'dropdown',
          placeholder: 'Select Group',
          options: groups,
          dataLabel: 'label',
          dataValue: 'value',
          required: true
        },
        {
          label: 'Code',
          name: 'code',
          type: 'text',
          placeholder: 'Auto generated',
          required: false,
          disabled: true
        },
        {
          label: 'Name',
          name: 'name',
          type: 'text',
          placeholder: 'Enter Name',
          required: true
        },
        {
          label: 'Cheque Name',
          name: 'chequeName',
          type: 'text',
          placeholder: 'Enter Cheque Name',
          required: true
        }
        // {
        //   label: 'TXN Date',
        //   name: 'transDate',
        //   type: 'date',
        //   placeholder: 'Enter TXN Date',
        //   disabled: true,
        //   required: true
        // },
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'GL Information',
      fields: [
        {
          label: 'Parent GL Code',
          type: 'autocomplete',
          name: 'accountNo',
          required: true,
          isParentGl: true
        },
        {
          label: 'GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    },
    {
      id: 3,
      name: 'contactInfo',
      title: 'Contact Information',
      fields: [
        {
          label: 'Address',
          name: 'address',
          type: 'textarea',
          placeholder: 'Enter Address'
        },
        {
          label: 'Mobile Number',
          name: 'mobileNumber',
          type: 'number',
          placeholder: 'Enter Mobile Number',
          required: true
        },
        {
          label: 'Contact Person',
          name: 'contactPerson',
          type: 'text',
          placeholder: 'Enter Contact Name'
        },
        {
          label: 'E-mail',
          name: 'emailAddress',
          type: 'text',
          placeholder: 'Enter E-mail',
          required: true
        }
      ]
    },
    {
      id: 4,
      name: 'bankInfo',
      title: 'Bank Information',
      fields: [
        {
          label: 'Bank',
          name: 'bankId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BankDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Branch',
          name: 'branchId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchDropDown?.data,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Account',
          name: 'bankAccountId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: BranchWiseAccountList,
          dataLabel: 'name',
          dataValue: 'id'
          // required: true
        },
        {
          label: 'Routing Number',
          name: 'routingNumber',
          type: 'text',
          placeholder: 'Select Account',
          disabled: true
        },
        {
          label: 'Account Name',
          name: 'bankAccountName',
          type: 'text',
          placeholder: 'Select Account',
          disabled: true
        }
      ]
    },
    {
      id: 5,
      name: 'taxPaymentInfo',
      title: 'Tax Payment Information',
      fields: [
        //   {
        //     label: 'Amount In Words: ',
        //     name: 'amountInWords',
        //     type: 'labelText',
        //     placeholder: 'Total Amount In Words',
        //     disabled: true
        //   },
        // {
        //   label: 'Attachments:',
        //   name: 'files',
        //   type: 'attachments'
        // },
        {
          label: 'TIN Number',
          name: 'tinNumber',
          type: 'text',
          placeholder: 'Enter TIN Number'
          // required: true,
        },
        {
          label: 'Withholding Tax Type',
          name: 'withHoldingTaxType',
          type: 'dropdown',
          placeholder: 'Select One',
          options: [],
          dataLabel: 'label',
          dataValue: 'value'
          // required: true
        },
        {
          label: 'Payment Terms',
          name: 'paymentTerms',
          type: 'dropdown',
          placeholder: 'Select One',
          options: [],
          dataLabel: 'label',
          dataValue: 'value'
          // required: true
        },
        {
          label: 'Withholding Tax Code',
          name: 'withHoldingTaxCode',
          type: 'text',
          placeholder: 'Enter Code'
          // required: true,
        },
        {
          label: 'BIN Number',
          name: 'binNumber',
          type: 'text',
          placeholder: 'Enter BIN Number'
          // required: true,
        },
        {
          label: 'Currency',
          name: 'currencyInformationId',
          type: 'dropdown',
          placeholder: 'Select One',
          options: CurrencyDropDown,
          dataLabel: 'name',
          dataValue: 'id',
          required: true
        }
      ]
    }
  ];

  return (
    <>
      <PageTitle motherMenu={TITLE_TEXT} activeMenu={SUPPLIER_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              //   refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              // enableExport={hasDownloadPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <>
                <CommonModal show={true} size={'xl'}>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      action="#"
                      method="post"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div className="d-flex justify-content-between">
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Supplier`}</h3>
                        <div
                          onClick={modalClose}
                          className={styles.hoverEffectPointer}>
                          <MdClose size={20} />
                        </div>
                      </div>
                      <div
                      // style={{ border: '1px solid red' }}
                      >
                        {sections?.map((item, index) => (
                          <fieldset
                            key={item?.id}
                            className="border rounded"
                            style={{
                              marginBottom: '2%',
                              paddingLeft: '2%',
                              paddingRight: '2%'
                            }}>
                            <legend className="float-none w-auto fs-4 fw-bold">
                              {item?.title}
                            </legend>

                            <Row>
                              {item?.fields?.map((field, filedIndex) => (
                                <Col
                                  xs={12}
                                  sm={12}
                                  md={12}
                                  lg={6}
                                  key={field?.name}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      required={field?.required}
                                      errors={errors}
                                      control={control}
                                      {...(field?.type === 'dropdown' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        getSelectedValue: (data) =>
                                          getSelectedValueFromDropDown(
                                            data,
                                            field?.name
                                          )
                                      })}
                                      {...(field?.type === 'autocomplete' && {
                                        placeholder: field?.isParentGl
                                          ? 'Enter GL Code'
                                          : 'Enter Sub Ledger Code',
                                        asyncOptionsUrl:
                                          (field?.isParentGl
                                            ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                            : API.GlCode) +
                                          `?isActive=true&glCode=`,
                                        getSelectedValue: getSelectedValue,
                                        inputDisable: true,
                                        dataLabel: 'accountNo',
                                        dataValue: 'accountNo'
                                      })}
                                      //   {...field}
                                    />
                                    {field?.type === 'autocomplete' && (
                                      <Button
                                        className="position-absolute top-0 p-2"
                                        variant="outline-primary"
                                        style={{ right: 0 }}
                                        onClick={() => {
                                          setShowModal(true);
                                        }}>
                                        <BiSearch size={25} />
                                      </Button>
                                    )}
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </fieldset>
                        ))}
                      </div>
                      <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          // disabled={isLoading}
                        >
                          {FORM_TEXTS.SUBMIT}
                        </Button>
                        <button
                          type="button"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}

                          // disabled={isLoading}
                        >
                          {FORM_TEXTS.CLEAR}
                        </button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'p'}
                  getItemFromParentGlTable={(data) => {
                    setValue('accName', data?.accName);
                    setValue('chartOfParentAccountId', data?.id);
                    setValue('accountNo', data?.accountNo);
                    clearErrors('accountNo')
                  }}
                  status={true}
                  //   {...(currentTab !== SUPPLIER_TAB_NAME && {
                  //     allowedTransaction: 'A'
                  //   })}
                />
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {/* {searchLayout && hasViewPermission && (
            <CommonFilterFields
              fields={searchFields}
              getSearchFieldsValue={setSearchValues}
              searchValues={searchValues}
              refetch={refetch}
            />
          )} */}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={[]}
                  //   isLoading={isLoading}
                  //   actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  //   refetch={refetch}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Supplier;

const groups = [
  { label: 'B2B', value: 1 },
  { label: 'B2C', value: 2 },
  { label: 'B2E', value: 3 },
  { label: 'Vendor-Customer', value: 4 },
  { label: 'Vendor-Employee', value: 5 }
];

