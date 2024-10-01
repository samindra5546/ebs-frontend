import React, { useState } from 'react';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import useIsSearching from '../../hooks/useIsSearching';
import { useForm } from 'react-hook-form';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../api/endpoints';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonModal from '../../components/common/CommonModal';
import { Button, Col, Row } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import CommonTable from '../../components/common/CommonTable';
import styles from '../chequeManagement/common.module.css';
import CommonInputFields from '../../components/common/CommonInputFields';
import { FORM_TEXTS } from '../../utils/formText';
import SearchModal from '../../components/common/SearchModal';
import useGET from '../../hooks/use-get.hook';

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
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [showModal, setShowModal] = useState(false);

  const isSearching = useIsSearching(searchValues);

  const headings = [
    { label: 'SPGL', className: '', key: 'spgl' },
    { label: 'GL Account', className: '', key: 'accountNo' },
    { label: 'GL Name', className: '', key: 'accName' },
    { label: 'Supplier GL', className: '', key: 'supplierGL' }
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
    //   resolver: yupResolver(SupplierValidationSchema),
    values: {
      spGlCode: '1200'
      // code: editableItem?.code ?? '',
      // chequeName: editableItem?.chequeName ?? '',
      // groupId: editableItem?.groupId,
    }
  });

  const onSuccess = (message) => {
    modalClose();
    notifySuccess(message);
    // refetch();
  };

  //   //add supplier
  //   const supplierAdd = API.ADD_SUPPLIER;
  //   const { mutate, isLoading: addInProgress } = usePost(supplierAdd, onSuccess);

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
    console.log(data);
    console.log(supplierGLlist);
    // console.log(data?.supplierGLlist);
    console.log(prepareData(supplierGLlist, data?.supplierGLlist, data));

    // const formData = {
    //   name: data?.name ?? '',
    //   chequeName: data?.chequeName ?? '',
    //   groupId: parseInt(data?.groupId)
    // };
    // console.log(formData);

    // if (isUpdating) {
    //   SupplierUpdate({ id: editableItem?.id, ...formData });
    // } else mutate(formData);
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

  function splitArrayById(arr) {
    const greaterThan2000 = [];
    const lessThan2000 = [];

    arr?.forEach((item) => {
      if (item.id > 2000) {
        greaterThan2000.push({
          label: item?.name,
          value: item?.id
        });
      } else if (item.id < 2000) {
        lessThan2000.push({
          label: item?.name,
          value: item?.id
        });
      }
    });

    return {
      greaterThan2000,
      lessThan2000
    };
  }

  // Get all SPGL info
  const { data: SPGLdata } = useGET(API.SP_CODE_DD, null, !!isAdd);
  const { lessThan2000 } = splitArrayById(SPGLdata?.data);

  //all drop downs
  //   const { data: BankDropDown } = useGET(
  //     API.DROPDOWN_BANK,
  //     null,
  //     isAdd ? true : false
  //   );

  const { data: SupplierReconData } = useGET(
    `${API.SUPPLIER_RECON_GL_MAP}/?reconGlId=${watch('chartOfParentAccountId') ?? ''}&spGlCode=${watch('spGlCode')}`,
    null,
    watch('chartOfParentAccountId') ? true : false
  );

  //transformed data
  const supplierGLlist = SupplierReconData?.data?.map((item) => {
    let option = {
      value: false,
      label: '',
      id: '',
      chartOfAccountId: '',
      mapInfo: {}
    };

    if (item?.supplierReconGlMap?.id) {
      option = {
        ...option,
        value: true,
        label: item?.name,
        id: item?.id,
        chartOfAccountId: item?.chartOfAccountId,
        mapInfo: item?.supplierReconGlMap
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

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
    setSearchLayout(false);
  };

  const handleDelete = (item) => {
    console.log(item);
    // let id = item?.id;
    // if (id) {
    //   deleteConfirmation().then((result) => {
    //     if (result.isConfirmed) {
    //       SupplierDelete(id);
    //     }
    //   });
    // }
  };

  //   useEffect(() => {
  //     setValue('routingNumber', BranchDetails?.data?.routingNumber);
  //   }, [BranchDetails]);

  // useEffect(() => {
  //   setValue('bankAccountName', '');
  // }, [watch('branchId')]);

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  function prepareData(initialData, finalData, formData) {
    const result = {
      addedItems: [],
      deletedItems: []
    };

    initialData?.forEach((initialItem) => {
      // Find the corresponding item in finalData by id
      const finalItem = finalData.find((item) => item.id === initialItem.id);

      if (finalItem) {
        // Check if the value changed from false (initial) to true (final)
        if (initialItem.value === false && finalItem.value === true) {
          result.addedItems.push({
            id: 0,
            supplierGlId: finalItem.chartOfAccountId,
            reconGlId: formData?.chartOfParentAccountId,
            spGlCode: formData?.spGlCode
          });
        }

        // Check if the value changed from true (initial) to false (final)
        if (initialItem.value === true && finalItem.value === false) {
          result.deletedItems.push({
            ...initialItem.mapInfo,
            id: initialItem.id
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
          name: 'spGlCode',
          dataLabel: 'label',
          dataValue: 'value',
          options: lessThan2000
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
      name: 'supplierGL',
      title: 'Supplier GL',
      fields: [
        {
          type: 'checkboxGroup',
          name: 'supplierGLlist',
          dataLabel: 'label',
          dataValue: 'value',
          options: supplierGLlist
          //   options: []
        }
      ]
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
                                        options: field?.options
                                      })}
                                      {...(field?.type === 'checkboxGroup' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        options: field?.options
                                        // emptyOptionMsg: ''
                                      })}
                                      {...(field?.type === 'autocomplete' && {
                                        placeholder: field?.isParentGl
                                          ? 'Enter GL Code'
                                          : 'Enter Sub Ledger Code',
                                        asyncOptionsUrl:
                                          (field?.isParentGl
                                            ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                                            : API.GlCode) +
                                          `?isActive=true&isReconGL=true&glCode=`,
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
                          //   disabled={addInProgress || isSupplierUpdating}
                        >
                          {FORM_TEXTS.SUBMIT}
                        </Button>
                        <button
                          type="button"
                          className="btn btn-danger mt-2"
                          onClick={resetFormHandler}
                          //   disabled={addInProgress || isSupplierUpdating}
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
                  criteria={'c'}
                  getItemFromParentGlTable={(data) => {
                    setValue('accName', data?.accName);
                    setValue('chartOfParentAccountId', data?.id);
                    setValue('accountNo', data?.accountNo);
                    clearErrors('accountNo');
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
                  actionIcons={actionIcons}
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

export default SupplierReconGLconfig;

// const apiSupplierGL = [
//   {
//     supplier: {
//       id: 1,
//       name: 'ABC Supplies Co.',
//       chartOfAccountId: 101,
//       supplierReconGlMap: {
//         id: 1,
//         supplierGlId: 101,
//         reconGlId: 201,
//         spGlCode: 'SPGL-1001'
//       }
//     }
//   },
//   {
//     supplier: {
//       id: 2,
//       name: 'XYZ Components Ltd.',
//       chartOfAccountId: 102,
//       supplierReconGlMap: {
//         id: 2,
//         supplierGlId: 102,
//         reconGlId: 202,
//         spGlCode: 'SPGL-1002'
//       }
//     }
//   },
//   {
//     supplier: {
//       id: 3,
//       name: 'Quality Goods Inc.',
//       chartOfAccountId: 103,
//       supplierReconGlMap: null
//     }
//   }
// ];

//expected data

const finalData = {
  addedItems: [
    {
      reconGlId: 5, // recon gl id => coaId
      spGlCode: '2022', //1201
      supplierGlId: 6 // supplier Id
    },
    {
      reconGlId: 5,
      spGlCode: '2033',
      supplierGlId: 7
    }
  ],

  deletedItems: [
    {
      id: 6, // map id
      reconGlId: 5,
      spGlCode: '2011',
      supplierGlId: 5
    },
    {
      id: 7,
      reconGlId: 5,
      spGlCode: '2022',
      supplierGlId: 6
    }
  ]
};

