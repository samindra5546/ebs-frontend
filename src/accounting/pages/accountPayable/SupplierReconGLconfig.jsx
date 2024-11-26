import React, { useEffect, useState } from 'react';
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

const SupplierReconGLconfig = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { SUPPLIER_RECON_TITLE_TEXT, TITLE_TEXT, SUPPLIER_RECON_LIST } =
    BREADCRUMB_TEXT.accPayable;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [isReset, setIsReset] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'Number', className: '', key: 'supplierNumber' },
    { label: 'Name', className: '', key: 'supplierName' },
    { label: 'Recon GL Number', className: '', key: 'reconGlNo' },
    { label: 'Recon GL Name', className: '', key: 'reconGlName' },
    { label: 'Indicator', className: '', key: 'indicatorName' }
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
  } = useForm();

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    refetch();
  };

  //add supplier recon GL
  const supplierReconGlAdd = API.SUPPLIER_RECON_GL_ADD;
  const { mutate, isLoading: addInProgress } = usePost(
    supplierReconGlAdd,
    onSuccess
  );

  //   //update supplier
  //   const supplierUpdate = API.UPDATE_SUPPLIER;
  //   const { mutate: SupplierUpdate, isLoading: isSupplierUpdating } = usePut(
  //     supplierUpdate,
  //     onSuccess
  //   );

  //   //delete supplier
  //   const deleteSupplier = API.DELETE_SUPPLIER;
  //   const { mutate: SupplierDelete } = useDelete(deleteSupplier, onSuccess);

  const onSubmit = (data) => {
    if (!data?.accName) {
      notifyWarning('Provide GL Information');
      return;
    }

    const alteredList = Object.values(data?.supplierGLlist);
    const formData = prepareData(supplierGLlist, alteredList, data);
    console.log(formData);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
  };

  const handleRadioChange = (val, option) => {
    setValue('accName', null);
    setValue('accountNo', null);
    setValue('chartOfParentAccountId', null);
    // setValue('supplierGLlist', []);
  };

  // const getSelectedValue = (data) => {
  //   setTimeout(() => {
  //     setValue('accName', data?.accName);
  //     setValue('chartOfParentAccountId', data?.id);
  //   }, 0);
  //   // setValue('accName', data?.accName);
  //   // setValue('chartOfParentAccountId', data?.id);
  // };

  // Get all supplier recon GL list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.SUPPLIER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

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

  // Get all SPGL info
  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      spglTypeId: postingKeyTypes?.Vendor,
      withRegular: isAdd || searchLayout ? true : false
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((data) => ({
    name: `${data?.name} (${data?.indicator})`,
    code: data?.id
  }));

  // const { lessThan2000 } = splitArrayById(SPGLdata?.data);

  //all drop downs
  //   const { data: BankDropDown } = useGET(
  //     API.DROPDOWN_BANK,
  //     null,
  //     isAdd ? true : false
  //   );

  const {
    data: SupplierReconData,
    isLoading: supplierGlLoading,
    isSuccess
  } = useGET(
    `${API.SUPPLIER_RECON_GL_MAP}?glIndicatorId=${watch('glIndicatorId')}`,
    null,
    watch('glIndicatorId') ? true : false
  );

  //transformed data
  const supplierGLlist = SupplierReconData?.data?.suppliers?.map((item) => {
    let option = {
      value: false,
      label: '',
      id: '',
      // chartOfAccountId: '',
      mapInfo: {}
    };

    if (item?.supplierReconGlMap?.id) {
      option = {
        ...option,
        value: true,
        label: item?.name,
        id: item?.id,
        // chartOfAccountId: item?.chartOfAccountId,
        mapInfo: item?.supplierReconGlMap
      };
    } else {
      option = {
        ...option,
        value: false,
        label: item?.name,
        id: item?.id,
        // chartOfAccountId: item?.chartOfAccountId,
        mapInfo: {}
      };
    }
    return option;
  });

  useEffect(() => {
    if (isSuccess) {
      // console.log(SupplierReconData?.data);
      setValue('accName', SupplierReconData?.data?.reconGlName);
      setValue('accountNo', SupplierReconData?.data?.reconGlNo);
      setValue('chartOfParentAccountId', SupplierReconData?.data?.reconGlId);
      // setValue('supplierGLlist', []);
    }
  }, [isSuccess, SupplierReconData]);

  //   const { data: AccountDropDown } = useGET(
  //     `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
  //     null,
  //     isAdd ? true : false
  //   );

  //   const BranchWiseAccountList =
  //     AccountDropDown?.data?.length > 0
  //       ? AccountDropDown?.data?.map((acc) => ({
  //           name: `${acc.code} (${acc.name})`,
  //           id: acc.id,
  //           bankAccountName: acc.name
  //         }))
  //       : [];

  //   const { data: BranchDetails } = useGET(
  //     `${API.BANK_BRANCH_ID}/${watch('branchId') ?? ''}`,
  //     null,
  //     watch('branchId') ? true : false
  //   );

  //   const { data: CurrencyList } = useGET(
  //     `${API.currencydropdownyear}`,
  //     null,
  //     isAdd ? true : false
  //   );

  //   const CurrencyDropDown =
  //     CurrencyList?.data?.length > 0
  //       ? CurrencyList?.data?.map((cur) => ({
  //           name: `${cur.name} (${cur.code})`,
  //           id: cur.id
  //         }))
  //       : [];

  const getSelectedValueFromDropDown = (data, field) => {
    // console.log(data);
    // console.log(field);
    if (field === 'branchId') setValue('bankAccountName', '');
    if (field === 'bankAccountId')
      setValue('bankAccountName', data?.bankAccountName);
  };

  // const handleEdit = (data) => {
  //   setIsAdd(true);
  //   setIsUpdating(true);
  //   setEditableItem(data);
  //   setSearchLayout(false);
  // };

  // const handleDelete = (item) => {
  //   console.log(item);
  //   // let id = item?.id;
  //   // if (id) {
  //   //   deleteConfirmation().then((result) => {
  //   //     if (result.isConfirmed) {
  //   //       SupplierDelete(id);
  //   //     }
  //   //   });
  //   // }
  // };

  // const actionIcons = [
  //   {
  //     icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
  //     handler: handleEdit,
  //     bgColor: 'btn-primary',
  //     tooltip: 'Edit',
  //     componentCode: AccountingComponentCode.Update
  //   },
  //   {
  //     icon: <MdDelete color="white" size={16} />, // Delete icon
  //     handler: handleDelete,
  //     bgColor: 'btn-danger',
  //     tooltip: 'Delete',
  //     componentCode: AccountingComponentCode.Delete
  //   }
  // ];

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
            supplierId: finalItem?.id,
            reconGlId: formData?.chartOfParentAccountId,
            indicatorId: parseInt(formData?.glIndicatorId)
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

  const sections = [
    {
      id: 1,
      name: 'specialGL',
      title: 'SPGL Information',
      fields: [
        {
          type: 'radioGroup',
          name: 'glIndicatorId',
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
          type: 'text',
          name: 'accountNo',
          placeholder: 'Code',
          disabled: true
        },
        {
          // label: 'Recon GL Name',
          name: 'accName',
          type: 'text',
          placeholder: 'GL Name',
          disabled: true
        }
      ]
    },
    {
      id: 3,
      name: 'supplierGL',
      title: 'Supplier GL',
      fields: [
        {
          type: 'checkboxGroup',
          name: 'supplierGLlist',
          dataLabel: 'label',
          dataValue: 'value',
          options: supplierGLlist
        }
      ]
    }
  ];

  const searchFields = [
    {
      label: 'Supplier Number',
      name: 'supplierNumber',
      type: 'text',
      placeholder: 'Enter Number'
    },
    {
      label: 'Supplier Name',
      name: 'supplierName',
      type: 'text',
      placeholder: 'Enter Name'
    },
    // {
    //   label: 'Recon GL Name',
    //   name: 'reconGlName',
    //   type: 'text',
    //   placeholder: 'Enter Name'
    // },
    // {
    //   label: 'Recon GL Number',
    //   name: 'reconGlNumber',
    //   type: 'text',
    //   placeholder: 'Enter Number'
    // },
    {
      label: 'Indicator',
      name: 'indicatorId',
      type: 'dropdown',
      placeholder: 'Select One',
      dataLabel: 'name',
      dataValue: 'code',
      options: SPGLdataList
    }
  ];

  return (
    <>
      <PageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={SUPPLIER_RECON_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_RECON_LIST}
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
                        <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Supplier Recon GL`}</h3>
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
                                          supplierGlLoading &&
                                          !!watch('chartOfParentAccountId')
                                            ? true
                                            : false
                                      })}
                                      // {...(field?.type === 'autocomplete' && {
                                      //   placeholder: field?.isParentGl
                                      //     ? 'Enter GL Code'
                                      //     : 'Enter Recon GL Code',
                                      //   asyncOptionsUrl:
                                      //     (field?.isParentGl
                                      //       ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                      //       : API.GlCode) +
                                      //     `?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`,
                                      //   getSelectedValue: getSelectedValue,
                                      //   inputDisable: true,
                                      //   dataLabel: 'accountNo',
                                      //   dataValue: 'accountNo'
                                      // })}
                                      //   {...field}
                                    />
                                    {/* {field?.type === 'autocomplete' && (
                                      <Button
                                        className="position-absolute top-0 p-2"
                                        variant="outline-primary"
                                        style={{ right: 0 }}
                                        onClick={() => {
                                          setShowModal(true);
                                        }}>
                                        <BiSearch size={25} />
                                      </Button>
                                    )} */}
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

                {/* <SearchModal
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
                  customQuery="&isReconGL=true&reconGLFor=vendor"
                  status={true}
                /> */}
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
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

export default SupplierReconGLconfig;

