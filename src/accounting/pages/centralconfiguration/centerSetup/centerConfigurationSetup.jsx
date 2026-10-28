// --- third-party packages ---
import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useRef
} from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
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
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
  
  // ---------------------- Modal Form ----------------------
  const CenterConfigurationModal = forwardRef(
    ({ isUpdating = false, modalClose, fields = [], editableItem, onSubmit }, ref) => {
      // ✅ Validation schema — update fields & messages as needed
      const CenterSchema = yup
      .object({
        type: yup
          .string()
          .trim()
          .required('API Consumer Type is required'),
        profitCenterId: yup
          .mixed()
          .nullable()
          .transform((v) => (v === '' ? null : v)),
        financialCenterId: yup
          .mixed()
          .nullable()
          .transform((v) => (v === '' ? null : v)),
        businessCenterId: yup
          .mixed()
          .nullable()
          .transform((v) => (v === '' ? null : v)),
        departmentSetupId: yup
          .mixed()
          .nullable()
          .transform((v) => (v === '' ? null : v))
      })
      .required();
    
    const {
      handleSubmit,
      reset,
      control,
      formState: { errors, isDirty }
    } = useForm({
      resolver: yupResolver(CenterSchema),
      defaultValues: {
        type: null,
        profitCenterId: null,
        financialCenterId: null,
        businessCenterId: null,
        departmentSetupId: null
      },
      values: {
        type: editableItem?.type ?? null,
        profitCenterId: editableItem?.profitCenterId ?? null,
        financialCenterId: editableItem?.financialCenterId ?? null,
        businessCenterId: editableItem?.businessCenterId ?? null,
        departmentSetupId: editableItem?.departmentSetupId ?? null
      }
    });
    
  
      useImperativeHandle(ref, () => ({
        resetForm: () => reset()
      }));
  
      return (
        <CommonModal show={true} size={'lg'}>
          <div>
            <div className="d-flex justify-content-between">
              <h3>{isUpdating ? `Update` : `Add`} Center Configuration</h3>
              <div onClick={modalClose} className={styles.hoverEffectPointer}>
                <MdClose size={16} />
              </div>
            </div>
  
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="row p-0 m-0">
                <div className="col-xs-12">
                  {fields?.map((field) => (
                    <CommonInputFields
                      type={field?.type}
                      name={field?.name}
                      label={field?.label}
                      placeholder={field?.placeholder}
                      disabled={field?.disabled}
                      required={field?.isRequired}
                      errors={errors}
                      control={control}
                      {...(field?.type === 'searchableDropdown' && {
                        dataLabel: field?.dataLabel,
                        dataValue: field?.dataValue,
                        options: field?.options,
                        isClearable: field?.isClearable
                      })}
                      key={field?.name}
                    />
                  ))}
                </div>
              </div>
  
              <div className="d-flex align-items-center justify-content-center mt-3 gap-3">
                <Button
                  type="button"
                  variant="danger"
                  className="mt-2"
                  onClick={() => reset()}
                  disabled={!isDirty}>
                  {isUpdating ? `Reset` : `Clear`}
                </Button>
  
                <Button
                  type="submit"
                  variant="primary"
                  className="mt-2"
                  disabled={!isDirty}>
                  Submit
                </Button>
              </div>
            </form>
          </div>
        </CommonModal>
      );
    }
  );

  CenterConfigurationModal.displayName = 'CenterConfigurationModal';

  // ---------------------- Main Component ----------------------
  const CenterConfigurationSetup = () => {
    const {
      hasViewPermission,
      hasAddPermission,
      hasUpdatePermission
    } = useAccessPermission();
  
    const { INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;
  
    const [isAdd, setIsAdd] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [editableItem, setEditableItem] = useState({});
    const [searchLayout, setSearchLayout] = useState(false);
    const [searchValues, setSearchValues] = useState({});
    const [page, setPage] = useState(1);
    const [size, setSize] = useState(20);
  
    const modalRef = useRef();
  
    const modalClose = () => {
      setIsAdd(false);
      setIsUpdating(false);
      setEditableItem({});
      if (modalRef.current) {
        modalRef.current.resetForm();
      }
    };
  
    const onSuccess = (message) => {
      notifySuccess(message);
      refetch();
      modalClose();
    };
  
    const handleAddBtn = () => setIsAdd(true);
  
    const handleEdit = (data) => {
        setEditableItem({
          id: data?.id,
          type: data?.type, // API Consumer Type
          profitCenterId: data?.profitCenterId,
          financialCenterId: data?.financialCenterId,
          businessCenterId: data?.businessCenterId,
          departmentSetupId: data?.departmentSetupId
        });
        setIsUpdating(true);
      };
  
    const handleDelete = (item) => {
      let id = item?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            DeleteCenterConfig(id);
          }
        });
      }
    }
  
    // ---------------------- API Hooks ----------------------
  
    // (🧠 Replace placeholders below with your real endpoints)
    const { data, isLoading, refetch } = useGET(
      `${API.CENTER_CONFIGURATION_LIST}?PageNumber=${page}&PageSize=${size}`,
      searchValues,
      hasViewPermission
    );
  
    const { mutate: CreateCenterConfig } = usePost(
      API.ADD_CENTER_CONFIGURATION,
      onSuccess
    );
  
    const { mutate: UpdateCenterConfig } = usePut(
      API.UPDATE_CENTER_CONFIGURATION,
      onSuccess
    );
  
    const { mutate: DeleteCenterConfig } = useDelete(
      API.DELETE_CENTER_CONFIGURATION,
      onSuccess
    );
  
    const isSearching = useIsSearching(searchValues);
  
    // ---------------------- Form Submit ----------------------
    const onSubmit = (formValues) => {
        const payload = {
          type: parseInt(formValues?.type),
          profitCenterId: formValues?.profitCenterId,
          financialCenterId: formValues?.financialCenterId,
          businessCenterId: formValues?.businessCenterId,
          departmentSetupId: formValues?.departmentSetupId
        };
      
        if (isUpdating) {
          payload.id = parseInt(editableItem?.id);
          UpdateCenterConfig(payload);
        } else {
          CreateCenterConfig(payload);
        }
      };
  
    // ---------------------- Table Columns ----------------------
    const headings = [
      { label: 'Profit Center Name', key: 'profitCenterName' },
      { label: 'Business Center Name', key: 'businessCenterName' },
      { label: 'Financial Center Name', key: 'financialCenterName' },
      { label: 'Department Setup Name', key: 'departmentSetupName'},
      { label: 'Type', key: 'typeName' }
    ];
  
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
  
    // ---------------------- Form Fields ----------------------
    const { data: profitCenterList } = useGET(
        `${API.GetDropdownForProfitCenters}`
      );
    const { data: financialCenterList } = useGET(
        `${API.GetDropdownForFinancialSetups}`
      );
    const { data: businessCenterList } = useGET(
        `${API.GetDropdownForBusinessCenters}`
     );
    const { data: departmentList } = useGET(
        `${API.GetDropdownForDepartmentSetup}`
      );
    const {data: {data: consumerTypes=[]}={}} = useGET(`${API.API_CONSUMER_TYPE_DD}`);
    
  
    const fields = [
        {
            label: 'API Consumer Type',
            placeholder: 'Choose a consumer type',
            dataLabel: 'name',
            dataValue: 'id',
            name: 'type',
            options: consumerTypes,
            isRequired: true,
            isClearable: true,
            isSearchable: true,
            type: 'searchableDropdown'
          },
        {
            label: 'Profit Center',
            name: 'profitCenterId',
            options: profitCenterList?.data,
            dataLabel: 'name',
            dataValue: 'id',
            required: false,
            disabled: true,
            floatingLabel: true,
            isClearable: true,
            isSearchable: true,
            type: 'searchableDropdown'
          },
          {
            label: 'Financial Center',
            name: 'financialCenterId',
            options: financialCenterList?.data,
            dataLabel: 'name',
            dataValue: 'id',
            required: false,
            disabled: true,
            floatingLabel: true,
            isClearable: true,
            isSearchable: true,
            type: 'searchableDropdown'
          },
          {
            label: 'Business Center',
            name: 'businessCenterId',
            options: businessCenterList?.data,
            dataLabel: 'name',
            dataValue: 'id',
            required: false,
            disabled: true,
            floatingLabel: true,
            isClearable: true,
            isSearchable: true,
            type: 'searchableDropdown'
          },
          {
            label: 'Department',
            name: 'departmentSetupId',
            options: departmentList?.data,
            dataLabel: 'name',
            dataValue: 'id',
            required: false,
            disabled: true,
            floatingLabel: true,
            isClearable: true,
            isSearchable: true,
            type: 'searchableDropdown'
          }
        ];
  
    return (
      <>
        <AccPageTitle motherMenu={INTEGRATION_TITLE_TXT} activeMenu="Center Configuration" />
  
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <CommonCardHeader
                title="Center Configuration List"
                handleAdd={handleAddBtn}
                handleClose={modalClose}
                setSearchLayout={setSearchLayout}
                searchlayout={searchLayout}
                addbtn={isAdd}
                refetch={refetch}
                disabledFilter={!hasViewPermission}
                disabledAdd={!hasAddPermission}
              />
  
              {isAdd && hasAddPermission && (
                <CenterConfigurationModal
                  modalClose={modalClose}
                  fields={fields}
                  editableItem={editableItem}
                  onSubmit={onSubmit}
                  isUpdating={false}
                  ref={modalRef}
                />
              )}
  
              {isUpdating && hasUpdatePermission && (
                <CenterConfigurationModal
                  modalClose={modalClose}
                  fields={fields}
                  editableItem={editableItem}
                  onSubmit={onSubmit}
                  isUpdating={true}
                  ref={modalRef}
                />
              )}
  
              {searchLayout && hasViewPermission && (
                <CommonFilterFields
                  fields={fields}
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
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                    isActionSticky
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
  
  export default CenterConfigurationSetup;
  