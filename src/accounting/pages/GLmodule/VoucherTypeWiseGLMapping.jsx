// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import authAxiosInstance from '@accounting/utils/authAxiosInstance';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';
import { FORM_TEXTS } from '@accounting/utils/formText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const VoucherTypeWiseGLMapping = () => {
  const { CONFIG_TITLE_TXT, VOUCHER_TYPE_WISE_GL_MAPPING } =
    BREADCRUMB_TEXT.glModule;

  const {
    GlCode,
    DOCUMENT_TYPES_DD,
    GetDropdownForUsers,
    GetVoucherTypeWiseGlMap,
    GetVoucherTypeWiseGlMapUnMappedGl,
    GetVoucherTypeWiseGlMapDelete,
    GetVoucherTypeWiseGlMapAdd,
    GetVoucherTypeWiseGlMapUpdate
  } = API;

  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const multiSelectClearAllRef = useRef(null);
  const roleClearAllRef = useRef(null);
  const userClearAllRef = useRef(null);

  const filterGlClearAllRef = useRef(null);
  const filterRoleClearAllRef = useRef(null);
  const filterUserClearAllRef = useRef(null);

  const listRequestIdRef = useRef(0);
  const addGlRequestIdRef = useRef(0);

  const skipAutoSearchRef = useRef(false);

  const [listData, setListData] = useState(null);
  const [addGlOptions, setAddGlOptions] = useState([]);
  const [searchLayout, setSearchLayout] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [editableItem, setEditableItem] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [filterSelection, setFilterSelection] = useState({
    voucherCategoryId: null,
    roleIds: [],
    userIds: [],
    chartofAccountId: []
  });

  const initialFormValues = {
    voucherCategoryId: null,
    chartofAccountId: [],
    roleIds: [],
    userIds: []
  };

  const validationSchema = yup
    .object()
    .shape({
      voucherCategoryId: yup.string().required('Voucher Type is required'),
      chartofAccountId: yup.array().min(1, 'At Least A GL is required'),
      roleIds: yup.array().nullable(),
      userIds: yup.array().nullable()
    })
    .required();

  const updateValidationSchema = yup
    .object({
      voucherCategoryId: yup.string().required('Voucher Type is required'),
      chartofAccountId: yup.string().required('GL is required'),
      roleId: yup.string().nullable(),
      userId: yup.string().nullable()
    })
    .required();

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: initialFormValues
  });

  const {
    handleSubmit: handleUpdateMap,
    reset: updateFormReset,
    control: updateFormControl,
    setValue: setUpdateFormValue,
    formState: { errors: updateFormErrors }
  } = useForm({
    resolver: yupResolver(updateValidationSchema),
    values: {
      ...editableItem,
      glCode: editableItem?.accountCode || '',
      glName: editableItem?.accountName || ''
    }
  });

  const handleReset = () => {
    reset();
    multiSelectClearAllRef.current?.clearAll();
    roleClearAllRef.current?.clearAll();
    userClearAllRef.current?.clearAll();
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setShowModal(false);
  };

  //#region all dropdown
  const { mutateAsync: fetchAddUnMappedGl, isLoading: addGlLoading } = usePost(
    GetVoucherTypeWiseGlMapUnMappedGl,
    () => {}
  );

  const mapGlOptions = (payload) => {
    const rows = Array.isArray(payload) ? payload : (payload?.data ?? []);

    return (Array.isArray(rows) ? rows : []).map((item) => ({
      name: item?.accName
        ? `${item?.accName} (${item?.accountNo})`
        : item?.name,
      id: item?.id?.toString()
    }));
  };

  const { data: { data: allGls = [] } = {}, isLoading: allGlsLoading } = useGET(
    `${GlCode}?&getAll=true&isActive=true`
  );

  const GLDropDown = mapGlOptions(allGls);

  const { data: { data: voucherTypes = [] } = {} } = useGET(DOCUMENT_TYPES_DD);

  const { data: { data: usersData = [] } = {} } = useGET(GetDropdownForUsers);

  const userDropDown =
    usersData?.map((item) => ({
      name: item?.name,
      id: item?.id?.toString()
    })) || [];

  const fetchExistingRoles = async () => {
    try {
      const response = await authAxiosInstance.get(
        `/api/Role/DropdownForRoles`
      );
      const allRoles = response?.data?.data;
      setAvailableRoles(allRoles?.length > 0 ? allRoles : []);
    } catch (error) {
      console.error('Error fetching existing roles:', error);
    }
  };

  useEffect(() => {
    fetchExistingRoles();
  }, []);
  //#endregion

  const toSelectedIds = (selected) =>
    (Array.isArray(selected) ? selected : [])
      .map((option) => option?.id ?? option)
      .filter(Boolean);

  const getSelectedValue = (selectedOption, fieldName) => {
    if (!fieldName) return;
    setValue(fieldName, toSelectedIds(selectedOption));
  };

  const fields = [
    {
      label: 'Voucher Type',
      name: 'voucherCategoryId',
      type: 'searchableDropdown',
      options: voucherTypes,
      isRequired: true,
      isClearable: true
    },
    {
      label: 'Select GL Account',
      name: 'chartofAccountId',
      type: 'accCustomSearchableMultiselectDropdown',
      options: [],
      isRequired: true
    },
    {
      label: 'Role',
      name: 'roleIds',
      type: 'accCustomSearchableMultiselectDropdown',
      options: availableRoles,
      isRequired: false
    },
    {
      label: 'User',
      name: 'userIds',
      type: 'accCustomSearchableMultiselectDropdown',
      options: userDropDown,
      isRequired: false
    }
  ];

  const clearAllRefs = {
    chartofAccountId: multiSelectClearAllRef,
    roleIds: roleClearAllRef,
    userIds: userClearAllRef
  };

  const disabledFieldClass = 'pe-none opacity-50';

  const addVoucherTypeId = watch('voucherCategoryId');
  const addRoleIds = watch('roleIds');
  const addUserIds = watch('userIds');

  const loadUnMappedGl = async ({
    requestBody,
    fetcher,
    requestIdRef,
    setOptions,
    clearSelectionRef
  }) => {
    const requestId = ++requestIdRef.current;

    clearSelectionRef?.current?.clearAll();

    try {
      const response = await fetcher(requestBody);

      if (requestId === requestIdRef.current) {
        setOptions(mapGlOptions(response?.data?.data));
      }
    } catch {
      if (requestId === requestIdRef.current) {
        setOptions([]);
      }
    }
  };

  const addGlRequestBody = useMemo(
    () =>
      withoutEmptyValues({
        voucherCategoryId: addVoucherTypeId ?? null,
        roleIds: addRoleIds ?? [],
        userIds: addUserIds ?? []
      }),
    [addVoucherTypeId, addRoleIds?.join(','), addUserIds?.join(',')]
  );

  useEffect(() => {
    if (!addBtn) return;

    if (!addGlRequestBody?.voucherCategoryId) {
      setAddGlOptions([]);
      multiSelectClearAllRef.current?.clearAll();
      return;
    }

    loadUnMappedGl({
      requestBody: addGlRequestBody,
      fetcher: fetchAddUnMappedGl,
      requestIdRef: addGlRequestIdRef,
      setOptions: setAddGlOptions,
      clearSelectionRef: multiSelectClearAllRef
    });
  }, [addBtn, addGlRequestBody]);

  const handleAddVoucherTypeChange = (option) => {
    if (option) return;

    setValue('roleIds', []);
    setValue('userIds', []);
    setValue('chartofAccountId', []);
    multiSelectClearAllRef.current?.clearAll();
    roleClearAllRef.current?.clearAll();
    userClearAllRef.current?.clearAll();
  };

  const addFormFields = [
    { ...fields[0], onChangeHandler: handleAddVoucherTypeChange },
    ...(addVoucherTypeId
      ? [
          { ...fields[2], isFieldDisabled: addUserIds?.length > 0 },
          { ...fields[3], isFieldDisabled: addRoleIds?.length > 0 },
          { ...fields[1], options: addGlOptions, isLoading: addGlLoading }
        ]
      : [])
  ];

  const toggleSearchLayout = (open) => {
    skipAutoSearchRef.current = open;
    setSearchLayout(open);
  };

  const clearFilterMultiselects = () => {
    filterGlClearAllRef.current?.clearAll();
    filterRoleClearAllRef.current?.clearAll();
    filterUserClearAllRef.current?.clearAll();
  };

  const handleFilterVoucherTypeChange = (option) => {
    setFilterSelection({
      voucherCategoryId: option?.id ?? null,
      roleIds: [],
      userIds: [],
      chartofAccountId: []
    });
    clearFilterMultiselects();
  };

  const handleFilterMultiChange = (fieldName) => (selected) => {
    setFilterSelection((prev) => ({
      ...prev,
      [fieldName]: toSelectedIds(selected)
    }));
  };

  const filterColClassName = ({ isHidden, isDisabled }) => {
    if (isHidden) return 'd-none';
    return isDisabled ? disabledFieldClass : undefined;
  };

  const buildFilterMultiselect = (
    field,
    { isDisabled, isHidden, options, clearRef }
  ) => ({
    ...field,
    ref: clearRef,
    propOptions: options ?? [],
    dataValue: 'id',
    dataLabel: 'name',
    onChangeCustom: handleFilterMultiChange(field?.name),
    col: {
      xs: 12,
      sm: 6,
      lg: 4,
      className: filterColClassName({ isHidden, isDisabled })
    }
  });

  const hasFilterVoucherType = Boolean(filterSelection?.voucherCategoryId);

  const filterFields = [
    {
      ...fields[0],
      onChangeHandler: handleFilterVoucherTypeChange,
      col: { xs: 12, sm: 6, lg: 4 }
    },
    buildFilterMultiselect(fields[2], {
      isHidden: !hasFilterVoucherType,
      isDisabled: filterSelection?.userIds?.length > 0,
      options: availableRoles,
      clearRef: filterRoleClearAllRef
    }),
    buildFilterMultiselect(fields[3], {
      isHidden: !hasFilterVoucherType,
      isDisabled: filterSelection?.roleIds?.length > 0,
      options: userDropDown,
      clearRef: filterUserClearAllRef
    }),
    {
      ...buildFilterMultiselect(fields[1], {
        isHidden: !hasFilterVoucherType,
        options: GLDropDown,
        clearRef: filterGlClearAllRef
      }),
      isLoading: allGlsLoading
    }
  ];

  const filterPanelValues = useMemo(
    () => ({ voucherCategoryId: filterSelection?.voucherCategoryId ?? null }),
    [filterSelection?.voucherCategoryId]
  );

  const updateFormFields = [
    {
      label: 'GL Code',
      name: 'glCode',
      type: 'text',
      disabled: true,
      isRequired: true
    },
    {
      label: 'GL Name',
      name: 'glName',
      type: 'text',
      disabled: true,
      isRequired: true
    },
    fields[0],
    ...(editableItem?.roleId
      ? [
          {
            label: 'Role',
            name: 'roleId',
            type: 'searchableDropdown',
            options: availableRoles,
            isClearable: true
          }
        ]
      : []),
    ...(editableItem?.userId
      ? [
          {
            label: 'User',
            name: 'userId',
            type: 'searchableDropdown',
            options: userDropDown,
            isClearable: true
          }
        ]
      : [])
  ];

  const handleFilterSearch = (values = {}) => {
    if (skipAutoSearchRef.current) {
      skipAutoSearchRef.current = false;
      return;
    }

    const isClearAll = !values || Object.keys(values).length === 0;

    if (isClearAll) {
      setSearchValues({});
      setFilterSelection({
        voucherCategoryId: null,
        roleIds: [],
        userIds: [],
        chartofAccountId: []
      });
      clearFilterMultiselects();
      return;
    }

    const roleIds = filterSelection?.roleIds ?? [];
    const userIds = filterSelection?.userIds ?? [];
    const chartofAccountId = filterSelection?.chartofAccountId ?? [];

    setSearchValues({
      voucherCategoryId: values?.voucherCategoryId ?? null,
      roleIds: roleIds?.length > 0 ? roleIds : null,
      userIds: userIds?.length > 0 ? userIds : null,
      chartofAccountId: chartofAccountId?.length > 0 ? chartofAccountId : null
    });
  };

  const isSearching = useIsSearching(searchValues);

  const listRequestBody = useMemo(
    () =>
      withoutEmptyValues({
        pageNumber: isSearching ? 1 : page,
        pageSize: size,
        voucherCategoryId: searchValues?.voucherCategoryId ?? null,
        roleIds: searchValues?.roleIds ?? null,
        userIds: searchValues?.userIds ?? null,
        chartofAccountIds: searchValues?.chartofAccountId ?? null
      }),
    [isSearching, page, size, searchValues]
  );

  const { mutateAsync: fetchMappingList, isLoading } = usePost(
    GetVoucherTypeWiseGlMap,
    () => {}
  );

  const loadMappingList = async (requestBody) => {
    const requestId = ++listRequestIdRef.current;

    try {
      const response = await fetchMappingList(requestBody);

      if (requestId === listRequestIdRef.current) {
        setListData(response?.data?.data ?? null);
      }
    } catch {
      if (requestId === listRequestIdRef.current) {
        setListData(null);
      }
    }
  };

  const refetch = () => loadMappingList(listRequestBody);

  useEffect(() => {
    if (!hasViewPermission) return;

    loadMappingList(listRequestBody);
  }, [listRequestBody, hasViewPermission]);

  const onSuccess = (message) => {
    notifySuccess(message);
    handleReset();
    updateFormReset();
    refetch();
    setAddBtn(false);
    setShowModal(false);
  };

  const headings = [
    { label: 'GL Code', className: '', key: 'chartOfAccountNo' },
    { label: 'GL Name', className: '', key: 'chartofAccountName' },
    {
      label: 'Voucher Type',
      className: '',
      key: 'voucherCategoryName'
    },
    { label: 'User Role', className: 'text-center', key: 'roleName' },
    { label: 'User', className: 'text-center', key: 'userName' }
    // {
    //   label: 'Status',
    //   className: 'text-center ',
    //   key: 'isActive',
    //   render: (value) =>
    //     value ? <span>🟢 Active</span> : <span>🔴 Inactive</span>
    // }
  ];

  const { mutate: addMap, isLoading: addInProgress } = usePost(
    GetVoucherTypeWiseGlMapAdd,
    onSuccess
  );

  const onSubmit = (data) => {
    const roleIds = toSelectedIds(data?.roleIds);
    const userIds = toSelectedIds(data?.userIds);

    const payload = data?.chartofAccountId?.map((glId) =>
      withoutEmptyValues({
        voucherCategoryId: data?.voucherCategoryId,
        chartofAccountId: glId,
        roleIds,
        userIds
      })
    );

    addMap(payload);
  };

  const { mutate: updateMap, isLoading: updateInProgress } = usePut(
    GetVoucherTypeWiseGlMapUpdate,
    onSuccess
  );

  const handleEdit = (item) => {
    setEditableItem(item);
    setShowModal(true);
    setSearchLayout(false);
  };

  const onUpdateFormSubmit = (data) => {
    const payload = withoutEmptyValues({
      id: editableItem?.id,
      voucherCategoryId: data?.voucherCategoryId,
      chartofAccountId: data?.chartofAccountId,
      roleId: data?.roleId ?? null,
      userId: data?.userId ?? null,
      isActive: true
    });

    updateMap(payload);
  };

  const { mutate: deleteMap, isLoading: Loading } = useDelete(
    GetVoucherTypeWiseGlMapDelete,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMap(id);
        }
      });
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  return (
    <>
      <AccPageTitle
        activeMenu={VOUCHER_TYPE_WISE_GL_MAPPING}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="card">
        <CommonCardHeader
          title={'Mapping with User & Role'}
          handleAdd={handleAddBtn}
          handleClose={handleCloseBtn}
          setSearchLayout={toggleSearchLayout}
          searchlayout={searchLayout}
          disabledFilter={false}
          addbtn={addBtn}
          disabledAdd={!hasAddPermission}
          //   handleExport={handleExport}
          //   enableExport={hasDownloadPermission}
          //   excelIsLoading={excelLoading}
        />

        {/* Add form */}
        {addBtn && (hasAddPermission || hasUpdatePermission) && (
          <div className="p-5">
            <form onSubmit={handleSubmit(onSubmit)}>
              <Row>
                {addFormFields.map((item) => (
                  <Col
                    md={6}
                    sm={12}
                    key={item?.name}
                    className={
                      item?.isFieldDisabled ? disabledFieldClass : undefined
                    }>
                    <CommonInputFields
                      label={item?.label}
                      name={item?.name}
                      placeholder={item?.placeholder}
                      required={item?.isRequired}
                      // disabled={item?.disabled}
                      type={item?.type}
                      control={control}
                      errors={errors}
                      // floatingLabel
                      {...(item?.type === 'searchableDropdown' && {
                        options: item?.options,
                        onChangeHandler: item?.onChangeHandler,
                        readOnly: item?.readOnly,
                        isMulti: item?.isMulti,
                        optionMaxWidth: '500px',
                        isClearable: true
                      })}
                      {...(item?.type ===
                        'accCustomSearchableMultiselectDropdown' && {
                        propOptions:
                          item?.options?.length > 0 ? item?.options : [],
                        ref: clearAllRefs[item?.name],
                        dataValue: 'id',
                        dataLabel: 'name',
                        isLoading: Boolean(item?.isLoading),
                        onChangeCustom: (data) =>
                          getSelectedValue(data, item?.name)
                        // preselectedIds:
                        //   customerGLlist
                        //     ?.filter((item) => !!item?.mapId)
                        //     ?.map((item) => item?.value) || [],
                        // isAllPreselected: false,
                        // showDisabledCount: true
                      })}
                    />
                  </Col>
                ))}

                <div className="d-flex align-items-center justify-content-center gap-3">
                  <Button
                    variant="danger"
                    onClick={handleReset}
                    disabled={addInProgress}>
                    {FORM_TEXTS.CLEAR}
                  </Button>

                  <Button
                    type="submit"
                    variant="success"
                    disabled={addInProgress}>
                    {FORM_TEXTS.SUBMIT}
                  </Button>
                </div>
              </Row>
            </form>
          </div>
        )}

        {/* Update form */}
        <CommonModal
          show={showModal}
          title="Update Map"
          onClose={handleCloseBtn}
          showCloseButton>
          <form onSubmit={handleUpdateMap(onUpdateFormSubmit)}>
            {updateFormFields.map((item) => (
              <CommonInputFields
                key={item?.name}
                label={item?.label}
                name={item?.name}
                placeholder={item?.placeholder}
                required={item?.isRequired}
                disabled={item?.disabled}
                type={item?.type}
                control={updateFormControl}
                errors={updateFormErrors}
                floatingLabel
                {...(item?.type === 'searchableDropdown' && {
                  options: item?.options,
                  // onChangeHandler: getSelectedValue,
                  // optionMaxWidth: '500px',
                  isClearable: true
                })}
              />
            ))}

            <div className="d-flex align-items-center justify-content-center gap-3">
              <Button
                variant="danger"
                onClick={() => updateFormReset()}
                disabled={updateInProgress}>
                {FORM_TEXTS.RESET}
              </Button>

              <Button
                type="submit"
                variant="success"
                disabled={updateInProgress}>
                {FORM_TEXTS.UPDATE}
              </Button>
            </div>
          </form>
        </CommonModal>

        {/* Filter Fields */}
        {searchLayout && hasViewPermission && (
          <CommonFilterFields
            fields={filterFields}
            getSearchFieldsValue={handleFilterSearch}
            searchValues={filterPanelValues}
            refetch={refetch}
          />
        )}

        {/* Display table */}
        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={listData}
              isLoading={isLoading}
              actionIcons={actionIcons}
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
    </>
  );
};

export default VoucherTypeWiseGLMapping;
