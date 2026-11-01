// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdClose } from 'react-icons/md';
import { MultiSelect } from 'react-multi-select-component';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { postingKeyTypes } from '@accounting/utils/constants';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { getActiveBranch } from '@/utilities/localStorage';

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
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);

  const apiSearchValues = useMemo(() => {
    // eslint-disable-next-line no-unused-vars
    const { rId, reconGlName, ...rest } = searchValues ?? {};
    return rest;
  }, [searchValues]);

  const columns = useMemo(
    () => [
      {
        id: 'sl',
        header: 'SL',
        size: 50,
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => row.index + 1 + size * (page - 1)
      },
      {
        header: 'Supplier Name',
        accessorKey: 'supplierName',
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
    ],
    [page, size]
  );

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    resetFormHandler();
  };

  const resetFormHandler = () => {
    // setIsReset((prev) => !prev);
    reset();
    setSelected([]);
  };

  const initialValues = {
    reconGlId: '',
    groupId: ''
  };

  const {
    handleSubmit,
    reset,
    watch,
    control,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: initialValues
  });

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

  const prepareFinalData = (initialArr, finalArr, reconGlId) => {
    const initialMap = new Map(initialArr.map((item) => [item.value, item]));
    const finalMap = new Map(finalArr.map((item) => [item.value, item]));

    const addedItems = Array.from(finalMap.values())
      .filter((item) => !initialMap.has(item.value))
      .map((item) => ({ supplierId: item?.value, reconGlId: reconGlId }));

    const deletedItems = Array.from(initialMap.values())
      .filter((item) => !finalMap.has(item.value))
      .map((item) => ({
        supplierId: item?.value,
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
    // if (selected?.length === 0) {
    //   notifyWarning('Empty Selection');
    //   return;
    // }

    const formData = prepareFinalData(
      initialSelectedItems,
      selected,
      data?.reconGlId
    );

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('No changes to submit!');
    } else mutate(formData);
    // console.log(formData);
  };

  const handleDropdownChange = (val) => {
    setValue('reconGlId', val?.id ?? '');
    // The supplier list belongs to a Recon GL + Group pair, so a new Recon GL
    // starts over at Group.
    setValue('groupId', '');
  };

  const { data, isLoading, refetch } = useGET(
    API.SUPPLIER_RECON_GL_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    apiSearchValues,
    hasViewPermission
  );

  const activeBranch = getActiveBranch();

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}`,
    {
      reconGLFor: 1,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd || searchLayout ? true : false
  );

  const sanitizedReconList = reconGLList?.data?.map((data) => ({
    ...data,
    name: `(${data?.code}) ${data?.name}`,
    code: data?.id
  }));

  const handleSearchFieldsValue = (values) => {
    const selectedReconGl = reconGLList?.data?.find(
      (item) => String(item?.id) === String(values?.reconGlId)
    );

    setSearchValues(
      selectedReconGl
        ? {
            ...values,
            rId: selectedReconGl?.code,
            reconGlName: selectedReconGl?.name
          }
        : values
    );
  };

  const { data: { data: groupOptions = [] } = {} } = useGET(
    API.PARTNER_GROUP_DROPDOWN,
    { partnerType: postingKeyTypes.Vendor },
    isAdd
  );

  const selectedReconGlId = watch('reconGlId');
  const selectedGroupId = watch('groupId');

  // Nothing is fetched on picking the Recon GL - the supplier list loads only
  // once a Group is chosen as well.
  const {
    data: SupplierReconData,
    isLoading: supplierGlLoading,
    isSuccess
  } = useGET(
    API.SUPPLIER_RECON_GL_MAP,
    { reconGlId: selectedReconGlId, groupId: selectedGroupId },
    Boolean(selectedReconGlId && selectedGroupId)
  );

  //transformed data
  const supplierGLlist = SupplierReconData?.data?.suppliers?.map((item) => {
    const option = {
      label: `${item?.name} (${item?.code})`,
      value: item?.id,
      disabled: item?.supplierReconGlMap?.isEditable === false,
      mapId: item?.supplierReconGlMap?.id
    };
    return option;
  });

  const [selected, setSelected] = useState([]);
  const [initialSelectedItems, setInitialSelectedItems] = useState([]);

  useEffect(() => {
    if (isSuccess) {
      setValue('accName', SupplierReconData?.data?.reconGlName);
      setValue('accountNo', SupplierReconData?.data?.reconGlNo);
      setValue('chartOfParentAccountId', SupplierReconData?.data?.reconGlId);
    }

    const selectedSuppliers = SupplierReconData?.data?.suppliers
      ?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        isSelected: !!item?.supplierReconGlMap?.id,
        mapId: item?.supplierReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedSuppliers?.length > 0 ? selectedSuppliers : []);
    setInitialSelectedItems(
      selectedSuppliers?.length > 0 ? selectedSuppliers : []
    );
  }, [isSuccess, SupplierReconData]);

  const sections = [
    {
      id: 2,
      name: 'glInfo',
      title: 'Recon GL',
      fields: [
        {
          label: 'Recon GL',
          name: 'reconGlId',
          type: 'searchableDropdown',
          options: sanitizedReconList,
          isClearable: true,
          onChangeHandler: handleDropdownChange
        },
        {
          label: 'Group',
          name: 'groupId',
          type: 'searchableDropdown',
          options: groupOptions,
          labelKey: 'name',
          valueKey: 'id',
          // Locked until a Recon GL is picked, rather than left looking empty.
          readOnly: !selectedReconGlId,
          placeholder: selectedReconGlId
            ? 'Select Group'
            : 'Select a Recon GL first',
          isClearable: true
        }
      ]
    }
  ];

  const searchFields = [
    {
      label: 'Supplier Name',
      name: 'supplierName',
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
      asyncOptionsUrl: `${API.GlCode}?isActive=true&isReconGL=true&reconGLFor=vendor&glCode=`
    },
    {
      label: 'Recon-GL Name',
      name: 'reconGlName',
      type: 'text',
      disabled: true
    }
  ];

  const handleSelection = (data) => {
    // const filtered = data?.filter((item) => !item?.disabled);
    setSelected(data);
  };

  return (
    <>
      <AccPageTitle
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
                <CommonModal show={true}>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      action="#"
                      method="post"
                      onSubmit={handleSubmit(onSubmit)}>
                      <div className="d-flex justify-content-between">
                        <h3 className="mb-3">{`Modify Supplier Recon GL`}</h3>
                        {/* <h3 className="mb-3">{`${isUpdating ? 'Update' : 'Add'} Supplier Recon GL`}</h3> */}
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
                              {item?.fields?.map((field) => (
                                <Col key={field?.name}>
                                  <div
                                    //   style={{ border: '1px solid red' }}
                                    className={`${field?.type === 'autocomplete' ? 'position-relative' : ''}`}>
                                    <CommonInputFields
                                      type={field?.type}
                                      name={field?.name}
                                      //label={field?.label}
                                      placeholder={field?.placeholder}
                                      disabled={field?.disabled}
                                      //   required={field?.required}
                                      errors={errors}
                                      control={control}
                                      isClearable={true}
                                      {...(field?.type ===
                                        'searchableDropdown' && {
                                        dataLabel: field?.dataLabel,
                                        dataValue: field?.dataValue,
                                        labelKey: field?.labelKey,
                                        valueKey: field?.valueKey,
                                        options: field?.options,
                                        readOnly: field?.readOnly,
                                        isClearable: field?.isClearable,
                                        onChangeHandler: field?.onChangeHandler,
                                        optionMaxWidth: '400px'
                                      })}
                                    />
                                  </div>
                                </Col>
                              ))}
                            </Row>
                          </fieldset>
                        ))}
                      </div>

                      <fieldset
                        className="border rounded"
                        style={{
                          marginBottom: '2%',
                          paddingLeft: '2%',
                          paddingRight: '2%'
                        }}>
                        <legend className="float-none w-auto fs-4 fw-bold">
                          Supplier
                        </legend>
                        <MultiSelect
                          // isOpen={true}
                          options={
                            supplierGLlist?.length > 0 ? supplierGLlist : []
                          }
                          className={`mb-3 ${styles.rmsc}`}
                          value={selected}
                          onChange={handleSelection}
                          // Stays locked until a Group is picked - the list
                          // only loads for a Recon GL + Group pair.
                          disabled={!(selectedReconGlId && selectedGroupId)}
                          // isCreatable={true}
                          overrideStrings={{
                            selectSomeItems: 'Select one or more',
                            allItemsAreSelected: 'All are selected'
                          }}
                          ClearSelectedIcon={null}
                          valueRenderer={() => {
                            if (
                              selected?.length > 0 &&
                              supplierGLlist?.length > 0 &&
                              selected?.length !== supplierGLlist?.length
                            )
                              return `${selected?.length} Selected out of ${supplierGLlist?.length}`;
                            else return;
                          }}
                        />
                      </fieldset>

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
                          variant="success"
                          disabled={addInProgress || !isDirty}>
                          {FORM_TEXTS.SUBMIT}
                        </Button>
                      </div>
                    </form>
                  </div>
                </CommonModal>
              </>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
                customQuery="&isReconGL=true&reconGLFor=vendor"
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

export default SupplierReconGLconfig;
