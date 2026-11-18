// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdClose } from 'react-icons/md';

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
import { buildReconGlMapUrl, toGroupIds } from '@accounting/utils/reconGlMap';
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

  const multiSelectClearAllRef = useRef(null);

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
    multiSelectClearAllRef.current?.clearAll();
  };

  const initialValues = {
    reconGlId: '',
    // Group option objects from the multi-select (one or more).
    groupIds: []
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
    const filterSelectable = (arr = []) =>
      arr.filter((item) => !item?.isDisabled);

    const initialMap = new Map(
      filterSelectable(initialArr).map((item) => [item.value, item])
    );
    const finalMap = new Map(
      filterSelectable(finalArr).map((item) => [item.value, item])
    );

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
    // The supplier list belongs to a Recon GL + Groups pair, so a new Recon GL
    // starts over at Group.
    setValue('groupIds', []);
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
  const selectedGroups = watch('groupIds');
  const selectedGroupIds = useMemo(
    () => toGroupIds(selectedGroups),
    [selectedGroups]
  );
  const hasMapScope = Boolean(selectedReconGlId) && selectedGroupIds.length > 0;

  // Nothing is fetched on picking the Recon GL - the supplier list loads only
  // once at least one Group is chosen as well.
  const {
    data: SupplierReconData,
    isLoading: supplierGlLoading,
    isSuccess
  } = useGET(
    buildReconGlMapUrl(API.SUPPLIER_RECON_GL_MAP, {
      reconGlId: selectedReconGlId,
      groupIds: selectedGroupIds
    }),
    null,
    hasMapScope
  );

  //transformed data
  const supplierGLlist = SupplierReconData?.data?.suppliers?.map((item) => {
    const option = {
      label: `${item?.name} (${item?.code})`,
      value: item?.id,
      isDisabled: item?.supplierReconGlMap?.isEditable === false,
      mapId: item?.supplierReconGlMap?.id ?? null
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
        isDisabled: item?.supplierReconGlMap?.isEditable === false,
        mapId: item?.supplierReconGlMap?.id
      }))
      ?.filter((item) => item?.isSelected === true);

    setSelected(selectedSuppliers?.length > 0 ? selectedSuppliers : []);
    setInitialSelectedItems(
      selectedSuppliers?.length > 0 ? selectedSuppliers : []
    );
  }, [isSuccess, SupplierReconData]);

  const fields = [
    {
      label: 'Recon GL',
      name: 'reconGlId',
      type: 'searchableDropdown',
      options: sanitizedReconList,
      onChangeHandler: handleDropdownChange
    },
    {
      label: 'Group',
      name: 'groupIds',
      type: 'searchableDropdown',
      isMulti: true,
      options: groupOptions,
      labelKey: 'name',
      valueKey: 'id',
      // Locked until a Recon GL is picked, rather than left looking empty.
      readOnly: !selectedReconGlId,
      placeholder: selectedReconGlId
        ? 'Select one or more Groups'
        : 'Select a Recon GL first'
    },
    {
      label: 'Supplier',
      name: 'supplierIds',
      type: 'accCustomSearchableMultiselectDropdown',
      options: supplierGLlist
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
              <CommonModal show={true}>
                <div className="form-validation">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="d-flex justify-content-between">
                      <h3 className="mb-3">{`Modify Supplier Recon GL`}</h3>
                      <div
                        onClick={modalClose}
                        className={styles.hoverEffectPointer}>
                        <MdClose size={20} />
                      </div>
                    </div>

                    {/* --- form body --- */}
                    <Row>
                      {fields?.map((field) => (
                        <Col
                          key={field?.name}
                          xs={12}
                          // The shared multiselect has no `disabled` prop, so
                          // it is locked from here until a Group is picked:
                          // no clicks, greyed, not-allowed cursor.
                          {...(field?.type ===
                            'accCustomSearchableMultiselectDropdown' &&
                            !hasMapScope && {
                              'aria-disabled': true,
                              style: {
                                pointerEvents: 'none',
                                opacity: 0.6,
                                cursor: 'not-allowed'
                              }
                            })}>
                          <CommonInputFields
                            // Remounts the multiselect when the recon GL or
                            // group set changes, so its internal selection
                            // can't carry over from the previous pair.
                            key={
                              field?.type ===
                              'accCustomSearchableMultiselectDropdown'
                                ? `supplier-${selectedReconGlId}-${selectedGroupIds.join(',')}`
                                : `supplier-${selectedReconGlId}`
                            }
                            type={field?.type}
                            name={field?.name}
                            label={field?.label}
                            placeholder={field?.placeholder}
                            disabled={field?.disabled}
                            errors={errors}
                            control={control}
                            floatingLabel
                            {...(field?.type === 'searchableDropdown' && {
                              isMulti: field?.isMulti,
                              dataLabel: field?.dataLabel,
                              dataValue: field?.dataValue,
                              labelKey: field?.labelKey,
                              valueKey: field?.valueKey,
                              options: field?.options,
                              readOnly: field?.readOnly,
                              onChangeHandler: field?.onChangeHandler,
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
                              // Same as the Customer/Employee/Feeder pages. Until
                              // a Group is picked the query is disabled, and a
                              // disabled React Query v4 query reports isLoading,
                              // so the spinner doubles as the "waiting for
                              // Group" indicator once a Recon GL is chosen.
                              isLoading:
                                !!selectedReconGlId && supplierGlLoading,
                              onChangeCustom: handleSelection,
                              preselectedIds:
                                supplierGLlist
                                  ?.filter((item) => !!item?.mapId)
                                  ?.map((item) => item?.value) || [],
                              isAllPreselected: false,
                              showDisabledCount: true
                            })}
                          />
                        </Col>
                      ))}
                    </Row>

                    {/* --- buttons --- */}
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
