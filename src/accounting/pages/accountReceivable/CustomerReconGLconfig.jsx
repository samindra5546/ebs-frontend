import React, { useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { MdClose } from 'react-icons/md';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import SearchModal from '../../components/common/SearchModal';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { postingKeyTypes } from '../../utils/constants';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';

const CustomerReconGLconfig = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { CUSTOMER_RECON_TITLE_TEXT, TITLE_TEXT, CUSTOMER_RECON_LIST } =
    BREADCRUMB_TEXT.accReceivable;

  const [isAdd, setIsAdd] = useState(false);
  const [isReset, setIsReset] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Customer Number', className: '', key: 'customerNumber' },
    { label: 'Customer Name', className: '', key: 'customerName' },
    { label: 'Recon GL Number', className: '', key: 'reconGlNo' },
    { label: 'Recon GL Name', className: '', key: 'reconGlName' },
    { label: 'Indicator', className: '', key: 'glIndicatorName'}
  ];

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    resetFormHandler();
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const resetFormHandler = () => {
    reset();
    setIsReset((prev) => !prev);
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    //   resolver: yupResolver(SupplierValidationSchema),
    values: {
      spGlCode: '2002'
      // code: editableItem?.code ?? '',
      // chequeName: editableItem?.chequeName ?? '',
      // groupId: editableItem?.groupId,
    }
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add customer recon GL
  const customerReconGLAdd = API.CUSTOMER_RECON_GL_ADD;
  const { mutate, isLoading: addInProgress } = usePost(
    customerReconGLAdd,
    onSuccess
  );

  const onSubmit = (data) => {
    if (!data?.accName) {
      notifyWarning('Provide GL Information');
      return;
    }
    const alteredList = Object.values(data?.customerGLlist);
    const formData = prepareData(customerGLlist, alteredList, data);

    // console.log(formData);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
  };

  const handleRadioChange = (val, option) => {
    setValue('accName', '');
    setValue('accountNo', '');
    setValue('chartOfParentAccountId', '');
    setValue('customerGLlist', []);
  };

  const getSelectedValue = (data) => {
    setTimeout(() => {
      setValue('accName', data?.accName);
      setValue('chartOfParentAccountId', data?.id);
    }, 0);
    // setValue('accName', data?.accName);
    // setValue('chartOfParentAccountId', data?.id);
  };

  //export supplier list
  //   const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  //   const supplierDownload = API.DOWNLOAD_SUPPLIER;
  //   const handleExport = () => {
  //     const fileName = 'Suppliers';
  //     downloadExcel(supplierDownload, searchValues, fileName);
  //   };

  // function splitArrayById(arr) {
  //   const greaterThan2000 = [];
  //   const lessThan2000 = [];

  //   arr?.forEach((item) => {
  //     if (item.id > 2000) {
  //       greaterThan2000.push({
  //         label: item?.name,
  //         value: item?.id
  //       });
  //     } else if (item.id < 2000) {
  //       lessThan2000.push({
  //         label: item?.name,
  //         value: item?.id
  //       });
  //     }
  //   });

  //   return {
  //     greaterThan2000,
  //     lessThan2000
  //   };
  // }

  const { data, isLoading, isError, error, refetch } = useGET(
    API.CUSTOMER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all SPGL info
  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      spglTypeId: postingKeyTypes?.Customer,
      withRegular: isAdd || searchLayout ? true : false
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((data) => ({
    ...data,
    name: `${data?.name} (${data?.indicator})`,
    code: data?.reconGlId
  }));

  // const { greaterThan2000 } = splitArrayById(SPGLdata?.data);

  const { data: CustomerReconData, isLoading: customerGlLoading } = useGET(
    `${API.CUSTOMER_RECON_GL_MAP}/?reconGlId=${watch('chartOfParentAccountId') ?? ''}&spGlCode=${watch('spGlCode')}`,
    null,
    watch('chartOfParentAccountId') ? true : false
  );

  //transformed data
  const customerGLlist = CustomerReconData?.data?.map((item) => {
    let option = {
      value: false,
      label: '',
      id: '',
      chartOfAccountId: '',
      mapInfo: {}
    };

    if (item?.customerReconGlMapResponse?.id) {
      option = {
        ...option,
        value: true,
        label: item?.name,
        id: item?.id,
        chartOfAccountId: item?.chartOfAccountId,
        mapInfo: item?.customerReconGlMapResponse
      };
    } else {
      option = {
        ...option,
        value: false,
        label: item?.name,
        id: item?.id,
        chartOfAccountId: item?.chartOfAccountId
      };
    }
    return option;
  });

  const getSelectedValueFromDropDown = (data, field) => {
    // console.log(data);
    // console.log(field);
    if (field === 'branchId') setValue('bankAccountName', '');
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName);
  };

  function prepareData(initialData, finalData, formData) {
    const result = {
      addedItems: [],
      deletedItems: []
    };

    initialData?.forEach((initialItem) => {
      const finalItem = finalData.find((item) => item.id === initialItem.id);

      if (finalItem) {
        // Check if the value changed from false (initial) to true (final)
        if (initialItem.value === false && finalItem.value === true) {
          result.addedItems.push({
            id: 0,
            // customerGlId: finalItem.chartOfAccountId,
            customerId: finalItem?.id,
            reconGlId: formData?.chartOfParentAccountId,
            spGlCode: formData?.spGlCode
          });
        }

        // Check if the value changed from true (initial) to false (final)
        if (initialItem.value === true && finalItem.value === false) {
          result.deletedItems.push({
            ...initialItem.mapInfo
          });
        }
      }
    });

    return result;
  }

  const searchFields = [
    {
      label: 'Customer Name',
      name: 'customerName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    {
      label: 'Customer Number',
      name: 'customerNumber',
      type: 'text',
      placeholder: 'Enter Number'
    },
    {
      label: 'Recon-GL Number',
      name: 'rId',
      placeholder: 'Enter Account Number',
      type: 'autocomplete',
      inputDisable: true,
      dataLabel: 'accountNo',
      dataValue: 'accountNo',
      required: true,
      onPasteAutoFill: true,
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`,
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    },
    {
      label: 'Indicator',
      name: 'GLIndicatorId',
      type: 'dropdown',
      dataLabel: 'name',
      dataValue: 'id',
      options: SPGLdataList,
      placeholder: 'Select One'
    }
  ];

  const sections = [
    {
      id: 1,
      name: 'specialGL',
      title: 'SPGL Information',
      fields: [
        {
          type: 'radioGroup',
          name: 'spGlCode',
          dataLabel: 'name',
          dataValue: 'code',
          options: SPGLdataList
        }
      ]
    },
    {
      id: 2,
      name: 'glInfo',
      title: 'GL Information',
      fields: [
        {
          label: 'Recon GL Code',
          type: 'autocomplete',
          name: 'accountNo'
          //   required: true,
          //   isParentGl: true
        },
        {
          //   label: 'GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    },
    {
      id: 3,
      name: 'customerGL',
      title: 'Customer GL',
      fields: [
        {
          type: 'checkboxGroup',
          name: 'customerGLlist',
          dataLabel: 'label',
          dataValue: 'value',
          options: customerGLlist
          //   options: []
        }
      ]
    }
  ];

  return (
    <>
      <PageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={CUSTOMER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CUSTOMER_RECON_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              //   refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              //   enableExport={hasDownloadPermission}
              //   handleExport={handleExport}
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
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Customer Recon GL`}</h3>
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
                                <Col key={field?.name}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      //   required={field?.required}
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
                                      {...(field?.type === 'radioGroup' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        onChangeCallback: handleRadioChange
                                      })}
                                      {...(field?.type === 'checkboxGroup' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options,
                                        setValue: setValue,
                                        getValue: getValues,
                                        isReset: isReset,
                                        showSearch: true,
                                        isLoading:
                                          customerGlLoading &&
                                          !!watch('chartOfParentAccountId')
                                            ? true
                                            : false
                                      })}
                                      {...(field?.type === 'autocomplete' && {
                                        placeholder: field?.isParentGl
                                          ? 'Enter GL Code'
                                          : 'Enter Recon GL Code',
                                        asyncOptionsUrl:
                                          (field?.isParentGl
                                            ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                            : API.GlCode) +
                                          `?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`,
                                        getSelectedValue: getSelectedValue,
                                        inputDisable: true,
                                        dataLabel: 'accountNo',
                                        dataValue: 'accountNo'
                                      })}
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
                        <button
                          type="button"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}
                          disabled={addInProgress}>
                          {FORM_TEXTS.CLEAR}
                        </button>
                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2"
                          disabled={addInProgress}>
                          {FORM_TEXTS.SUBMIT}
                        </Button>
                      </div>
                    </form>
                  </div>
                </CommonModal>

                <SearchModal
                  show={showModal}
                  onClose={handleCloseModal}
                  size={'lg'}
                  criteria={'c'}
                  getItemFromParentGlTable={(data) => {
                    setValue('accName', data?.accName);
                    setValue('chartOfParentAccountId', data?.id);
                    setValue('accountNo', data?.accountNo);
                    clearErrors('accountNo');
                  }}
                  customQuery="&isReconGL=true&reconGLFor=customer"
                  status={true}
                  //   {...(currentTab !== SUPPLIER_TAB_NAME && {
                  //     allowedTransaction: 'A'
                  //   })}
                />
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                customQuery="&isReconGL=true&reconGLFor=customer"
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data?.data?.map((item) => {
                    return {
                      ...item,
                      glIndicatorName: `${item?.glIndicatorName} - (${item?.indicator || ''})`
                    };
                  })}
                  isLoading={isLoading}
                  // actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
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

export default CustomerReconGLconfig;
