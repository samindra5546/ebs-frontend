import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import * as yup from 'yup';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import AccPageTitle from '../../components/common/AccPageTitle';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import authAxiosInstance from '../../utils/authAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { notifySuccess } from '../../utils/customToast';
import { FORM_TEXTS } from '../../utils/formText';

const VoucherTypeWiseGLMapping = () => {
  const { CONFIG_TITLE_TXT, VOUCHER_TYPE_WISE_GL_MAPPING } =
    BREADCRUMB_TEXT.glModule;

  const {
    GlCode,
    DOCUMENT_TYPES_DD,
    GetDropdownForUsers,
    GetVoucherTypeWiseGlMap,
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

  const [searchLayout, setSearchLayout] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [editableItem, setEditableItem] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [availableRoles, setAvailableRoles] = useState([]);

  const initialFormValues = {
    voucherCategoryId: null,
    chartofAccountId: [],
    roleId: null,
    userId: null
  };

  const validationSchema = yup
    .object()
    .shape({
      voucherCategoryId: yup.string().required('Voucher Type is required'),
      chartofAccountId: yup.array().min(1, 'At Least A GL is required'),
      roleId: yup.string().nullable(),
      userId: yup.string().nullable()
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
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setShowModal(false);
  };

  //#region all dropdown
  const { data: { data: allGls = [] } = {}, isLoading: allGlsLoading } = useGET(
    `${GlCode}?&getAll=true&isActive=true`
  );

  const GLDropDown =
    allGls?.map((item) => ({
      name: `${item?.accName} (${item?.accountNo})`,
      id: item?.id?.toString()
    })) || [];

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

  const getSelectedValue = (selectedOption, fieldName) => {
    if (fieldName === 'chartofAccountId') {
      const selectedGLIds = selectedOption?.map((option) => option.id) || [];
      setValue(fieldName, selectedGLIds);
    }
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
      options: GLDropDown,
      isRequired: true
    },
    {
      label: 'Role',
      name: 'roleId',
      type: 'searchableDropdown',
      options: availableRoles,
      isRequired: false,
      isClearable: true
    },
    {
      label: 'User',
      name: 'userId',
      type: 'searchableDropdown',
      options: userDropDown,
      isRequired: false,
      isClearable: true
    }
  ];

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
    ...(editableItem?.roleId ? [fields[2]] : []),
    ...(editableItem?.userId ? [fields[3]] : [])
  ];

  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, isError, error, refetch } = useGET(
    GetVoucherTypeWiseGlMap +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    handleReset();
    updateFormReset();
    refetch();
    setAddBtn(false);
    setShowModal(false);
  };

  const headings = [
    { label: 'GL Code', className: '', key: 'accountCode' },
    { label: 'GL Name', className: '', key: 'accountName' },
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
    const payload = data?.chartofAccountId?.map((glId) => ({
      voucherCategoryId: data?.voucherCategoryId,
      chartofAccountId: glId,
      roleId: data?.roleId,
      userId: data?.userId
    }));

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
    const payload = {
      id: editableItem?.id,
      voucherCategoryId: data?.voucherCategoryId,
      chartofAccountId: data?.chartofAccountId,
      roleId: data?.roleId ?? null,
      userId: data?.userId ?? null,
      isActive: true
    };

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
          setSearchLayout={setSearchLayout}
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
                {fields.map((item) => (
                  <Col md={6} sm={12} key={item?.name}>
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
                        onChangeHandler: getSelectedValue,
                        optionMaxWidth: '500px',
                        isClearable: true
                      })}
                      {...(item?.type ===
                        'accCustomSearchableMultiselectDropdown' && {
                        propOptions:
                          item?.options?.length > 0 ? item?.options : [],
                        ref: multiSelectClearAllRef,
                        dataValue: 'id',
                        dataLabel: 'name',
                        isLoading: allGlsLoading,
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
            fields={[
              fields[0],
              fields[2],
              fields[3],
              {
                label: 'GL Number',
                name: 'selectedGLcode',
                placeholder: 'Enter Account Number',
                type: 'autocomplete',
                inputDisable: true,
                dataLabel: 'accountNo',
                dataValue: 'accountNo',
                onPasteAutoFill: true,
                asyncOptionsUrl: `${API.GlCode}?isActive=true&glCode=`
              }
            ]}
            getSearchFieldsValue={({
              voucherCategoryId = null,
              reconGlId = null,
              roleId = null,
              userId = null
            } = data) => {
              setSearchValues({
                voucherCategoryId,
                roleId,
                userId,
                chartofAccountId: reconGlId
              });
            }}
            searchValues={searchValues}
            refetch={refetch}
          />
        )}

        {/* Display table */}
        <div className="card-body">
          {hasViewPermission ? (
            <CommonTable
              headings={headings}
              data={data?.data}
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
