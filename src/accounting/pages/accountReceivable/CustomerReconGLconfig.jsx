import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { BiSearch } from 'react-icons/bi';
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
import { MultiSelect } from 'react-multi-select-component';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { FORM_TEXTS } from '../../utils/formText';
import styles from '../chequeManagement/common.module.css';
import DataTable from '../../components/common/DataTable/DataTable';
import { isEmptyObject } from '../../utils/commonFunc';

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
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const columns = [
    {
      id: 'sl',
      header: 'SL',
      size: 50,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => row.index + 1 + size * (page - 1)
    },
    {
      header: 'Customer Name',
      accessorKey: 'customerName',
      filterFn: 'customFilter'
    },
    {
      header: 'Recon GL Number',
      accessorKey: 'reconGlNo',
      filterFn: 'customFilter'
    },
    {
      header: 'Recon GL Name',
      accessorKey: 'reconGlName',
      filterFn: 'customFilter'
    }
  ];

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const resetFormHandler = () => {
    reset();
    setSelected([]);
    // setIsReset((prev) => !prev);
  };

  const initialValues = {
    reconGlId: ''
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: initialValues,
    values: initialValues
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

  const prepareFinalData = (initialArr, finalArr, reconGlId) => {
    const initialMap = new Map(initialArr.map((item) => [item.value, item]));
    const finalMap = new Map(finalArr.map((item) => [item.value, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ customerId: item?.value, reconGlId: reconGlId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        customerId: item?.value,
        id: item?.mapId,
        reconGlId: reconGlId
      }));
    // console.log({ addedItems, deletedItems });
    return {
      addedItems,
      deletedItems
    };
  };

  const onSubmit = (data) => {
    console.log(data);

    if (selected?.length === 0) {
      notifyWarning('Empty Selection');
      return;
    }

    const formData = prepareFinalData(
      initialSelectedItems,
      selected,
      parseInt(data?.reconGlId)
    );

    console.log(formData);

    // if (
    //   formData?.addedItems?.length === 0 &&
    //   formData?.deletedItems?.length === 0
    // ) {
    //   notifyWarning('No changes to submit!');
    // } else mutate(formData);
  };

  const handleDropdownChange = (val) => {
    setValue('reconGlId', val.id);
  };

  const handleRadioChange = (val, option) => {
    setValue('accName', '', { shouldDirty: true });
    setValue('accountNo', '', { shouldDirty: true });
    setValue('chartOfParentAccountId', '', { shouldDirty: true });
    // setValue('customerGLlist', []);
  };

  const { data, isLoading, refetch } = useGET(
    API.CUSTOMER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all SPGL info
  const { data: SPGLdata } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: 2
    },
    isAdd || searchLayout ? true : false
  );

  const SPGLdataList = SPGLdata?.data?.map((data) => ({
    ...data,
    name: `${data?.name}`,
    code: data?.id
  }));

  // const { greaterThan2000 } = splitArrayById(SPGLdata?.data);

  const {
    data: CustomerReconData,
    isLoading: customerGlLoading,
    isSuccess
  } = useGET(
    `${API.CUSTOMER_RECON_GL_MAP}?reconGlId=${watch('reconGlId')}`,
    null,
    watch('reconGlId') ? true : false
  );

  //transformed data
  const customerGLlist = CustomerReconData?.data?.customers?.map((item) => {
    const option = {
      label: item?.name,
      value: item?.id,
      disabled: item?.customerReconGlMap?.isEditable === false,
      mapId: item?.customerReconGlMap?.id ?? null
    };
    return option;
  });

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  useEffect(() => {
    const selectedCustomers = CustomerReconData?.data?.customers
      ?.map((item) => ({
        label: item?.name,
        value: item?.id,
        isSelected: !!item?.customerReconGlMap?.id,
        mapId: item?.customerReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedCustomers?.length > 0 ? selectedCustomers : []);
    setInitialSelectedItems(
      selectedCustomers?.length > 0 ? selectedCustomers : []
    );
  }, [isSuccess, CustomerReconData]);

  const searchFields = [
    {
      label: 'Customer Name',
      name: 'customerName',
      type: 'text',
      placeholder: 'Enter Name'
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
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=customer&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    }
  ];

  const sections = useMemo(
    () => [
      {
        id: 2,
        name: 'glInfo',
        title: 'Recon GL',
        fields: [
          {
            label: 'Recon GL',
            name: 'reconGlId',
            type: 'searchableDropdown',
            options: SPGLdataList
          }, //customerGLlist
          {
            label: 'Customer',
            name: 'customerIds',
            type: 'accCustomSearchableMultiselectDropdown',
            options: customerGLlist
          } //customerGLlist
        ]
      }
    ],
    [SPGLdataList, customerGLlist]
  );

  const handleSelection = (data) => {
    // const filtered = data?.filter((item) => !item?.disabled);
    setSelected(data);
  };

  const multiSelectClearAllRef = useRef(null);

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
              <CommonModal show={true}>
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div className="d-flex justify-content-between">
                      <h3 className="mb-3">{`Modify Customer Recon GL`}</h3>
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
                                <div>
                                  <CommonInputFields
                                    type={field?.type}
                                    name={field?.name}
                                    placeholder={field?.placeholder}
                                    disabled={field?.disabled}
                                    errors={errors}
                                    control={control}
                                    {...(field?.type ===
                                      'searchableDropdown' && {
                                      dataLabel: field?.dataLabel,
                                      dataValue: field?.dataValue,
                                      options: field?.options,
                                      onChangeHandler: handleDropdownChange,
                                      isClearable: true,
                                      optionMaxWidth: '400px'
                                    })}
                                    {...(field?.type ===
                                      'accCustomSearchableMultiselectDropdown' && {
                                      propOptions:
                                        field?.options?.length > 0
                                          ? field?.options
                                          : [],
                                      ref: multiSelectClearAllRef,
                                      dataValue: 'value',
                                      dataLabel: 'label',

                                      onChangeCustom: (data) => {
                                        console.log(data);
                                        // setValue('accountIds', data);
                                      },
                                      // asyncUrl: `${API.CUSTOMER_DD}`, //`${API.SP_CODE_DD}?reconGlFor=2`,
                                      preselectedIds: [],
                                      // CustomersDropDown?.filter((item) =>
                                      //   filteringParams?.accountIds?.includes(
                                      //     item?.value
                                      //   )
                                      // )?.map((item) => item?.value) || [],
                                      isAllPreselected: false
                                    })}
                                  />
                                </div>
                              </Col>
                            ))}
                          </Row>
                        </fieldset>
                      ))}
                    </div>

                    {/* <fieldset
                      className="border rounded"
                      style={{
                        marginBottom: '2%',
                        paddingLeft: '2%',
                        paddingRight: '2%'
                      }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        Customer
                      </legend>
                      <MultiSelect
                        options={
                          customerGLlist?.length > 0 ? customerGLlist : []
                        }
                        // isOpen={true}
                        className={`mb-3 ${styles.rmsc}`}
                        value={selected}
                        onChange={handleSelection}
                        // isCreatable={true}
                        overrideStrings={{
                          selectSomeItems: 'Select one or more',
                          allItemsAreSelected: 'All are selected'
                        }}
                        ClearSelectedIcon={null}
                        valueRenderer={() => {
                          if (
                            selected?.length > 0 &&
                            customerGLlist?.length > 0 &&
                            selected?.length !== customerGLlist?.length
                          )
                            return `${selected?.length} Selected out of ${customerGLlist?.length}`;
                          else return;
                        }}
                      />
                    </fieldset> */}

                    <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                      <Button
                        type="reset"
                        variant="danger"
                        onClick={resetFormHandler}
                        disabled={addInProgress || !isDirty}>
                        {FORM_TEXTS.CLEAR}
                      </Button>

                      <Button
                        type="submit"
                        variant="primary"
                        disabled={addInProgress || !isDirty}>
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                    </div>
                  </form>
                </div>
              </CommonModal>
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
                <DataTable
                  columns={columns}
                  data={data?.data?.data ?? []}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  isLoading={isLoading}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  isHeaderSticky={true}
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

