// --- third-party packages ---
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useDelete from '@accounting/hooks/use-delete';
// import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useLazyGet from '@accounting/hooks/use-lazy-get.hook';
import usePost from '@accounting/hooks/use-post.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import useListExcelExport from '@accounting/hooks/useListExcelExport';
import useSuggestedCode from '@accounting/hooks/useSuggestedCode';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { reconGlTypes } from '@accounting/utils/constants';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import {
  buildEmployeeColumns,
  buildEmployeeFormSections,
  buildEmployeeSearchFields,
  employeeInitialValues,
  // toEmployeeExportFilter,
  toEmployeeFormValues,
  toEmployeePayload
} from './employeeConfig';
import EmployeeFormModal from './EmployeeFormModal';
import employeeValidationSchema from './employeeValidationSchema';
import EmployeeViewModal from './EmployeeViewModal';

const Employee = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { TITLE_TEXT, EMPLOYEE_TITLE_TEXT, EMPLOYEE_LIST } =
    BREADCRUMB_TEXT.employee;

  const [isAdd, setIsAdd] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isView, setIsView] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const isSearching = useIsSearching(searchValues);
  // A new search starts from page 1. Shared by the list and the export.
  const pageNumber = isSearching ? 1 : page;
  const activeBranch = getActiveBranch();

  // ------------------------------ queries ------------------------------
  const { data, isLoading, refetch } = useGET(
    `${API.GET_LIST_EMPLOYEE}?PageNumber=${pageNumber}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Full record for edit/view — GetAll rows do not carry the recon GL map.
  const { data: employeeDetailsResponse, isLoading: isDetailsLoading } =
    useLazyGet(`${API.GET_EMPLOYEE}/${selectedId}`, selectedId);

  const employeeDetails = employeeDetailsResponse?.data;

  const { data: reconGLList } = useGET(
    API.SP_CODE_DD,
    {
      reconGLFor: reconGlTypes?.Employee,
      branchIds: activeBranch?.branchId ?? null
    },
    isAdd
  );

  const reconGlOptions = useMemo(
    () =>
      reconGLList?.data?.map((item) => ({
        label: `(${item?.code}) ${item?.name}`,
        value: item?.id
      })) ?? [],
    [reconGLList]
  );

  // ------------------------------ form ------------------------------
  const formValues = useMemo(
    () =>
      isUpdating && employeeDetails
        ? toEmployeeFormValues(employeeDetails)
        : employeeInitialValues,
    [isUpdating, employeeDetails]
  );

  const {
    handleSubmit,
    reset,
    control,
    trigger,
    resetField,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(employeeValidationSchema),
    defaultValues: employeeInitialValues,
    values: formValues
  });

  // Add mode only: pre-fill Employee Code with the backend's suggestion. It
  // stays editable - see useSuggestedCode.
  const { applySuggestion: applySuggestedCode } = useSuggestedCode({
    endpoint: API.GENERATE_EMPLOYEE_CODE,
    responseKey: 'employeeCode',
    fieldName: 'employeeCode',
    enabled: isAdd && !isUpdating,
    getValues,
    setValue
  });

  // ------------------------------ mutations ------------------------------
  const onSuccess = (message) => {
    closeModals();
    notifySuccess(message);
    refetch();
  };

  const { mutate: addEmployee, isLoading: addInProgress } = usePost(
    API.ADD_EMPLOYEE,
    onSuccess
  );

  const { mutate: updateEmployee, isLoading: updateInProgress } = usePut(
    API.UPDATE_EMPLOYEE,
    onSuccess
  );

  const { mutate: deleteEmployee } = useDelete(API.DELETE_EMPLOYEE, onSuccess);

  // Same filter and page as the list, so the file matches what is on screen.
  // const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  // const handleExport = () =>
  //   downloadExcel(
  //     API.EMPLOYEE_EXPORT,
  //     toEmployeeExportFilter(searchValues, { pageNumber, pageSize: size }),
  //     'Employee'
  //   );

  // ------------------------------ handlers ------------------------------
  function closeModals() {
    setIsAdd(false);
    setIsUpdating(false);
    setIsView(false);
    setSelectedId(null);
    reset(employeeInitialValues);
  }

  const handleAdd = () => {
    setSelectedId(null);
    setIsUpdating(false);
    setIsAdd(true);
  };

  const handleEdit = (item) => {
    setSelectedId(item?.id);
    setIsUpdating(true);
    setIsAdd(true);
    setSearchLayout(false);
  };

  const handleView = (item) => {
    setSelectedId(item?.id);
    setIsView(true);
  };

  const handleDelete = (item) => {
    if (!item?.id) return;

    deleteConfirmation().then((result) => {
      if (result.isConfirmed) deleteEmployee(item.id);
    });
  };

  const onSubmit = (formData) => {
    const payload = toEmployeePayload(formData);

    if (isUpdating) updateEmployee({ id: selectedId, ...payload });
    else addEmployee(payload);
  };

  // Clear returns the add form to how it opened, suggested code included -
  // but only when the code itself was one of the fields reset, so a partial
  // reset never overwrites a code the user typed.
  const clearCurrentStep = (fieldNames = []) => {
    if (!fieldNames?.length) {
      reset(formValues);
      applySuggestedCode();
      return;
    }
    fieldNames.forEach((fieldName) => resetField(fieldName));
    if (fieldNames.includes('employeeCode')) applySuggestedCode();
  };

  // ------------------------------ config ------------------------------
  const columns = useMemo(
    () => buildEmployeeColumns({ page, size }),
    [page, size]
  );

  const { handleExport, onFilteredDataChange, onVisibleColumnsChange } =
    useListExcelExport({
      columns,
      rows: data?.data?.data,
      slOffset: size * (page - 1),
      fileName: 'Employee'
    });

  const sections = useMemo(
    () => buildEmployeeFormSections({ reconGlOptions }),
    [reconGlOptions]
  );

  const searchFields = useMemo(() => buildEmployeeSearchFields(), []);

  // `isShow` is mandatory — DataTable renders nothing for an action without it.
  const actionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => true
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => true
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => true
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={TITLE_TEXT} activeMenu={EMPLOYEE_TITLE_TEXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={EMPLOYEE_LIST}
              handleAdd={handleAdd}
              handleClose={closeModals}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
              // excelIsLoading={excelLoading}
            />

            {/*...................... Add / Update ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <EmployeeFormModal
                isUpdating={isUpdating}
                sections={sections}
                control={control}
                errors={errors}
                isDirty={isDirty}
                isSubmitting={addInProgress || updateInProgress}
                isDetailsLoading={isUpdating && isDetailsLoading}
                trigger={trigger}
                onSubmit={handleSubmit(onSubmit)}
                onReset={clearCurrentStep}
                onClose={closeModals}
              />
            )}

            {/*...................... View ......................*/}
            {isView && (
              <EmployeeViewModal
                employee={employeeDetails ?? {}}
                isLoading={isDetailsLoading}
                onClose={closeModals}
              />
            )}

            {/*...................... Filter ......................*/}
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
                  actionIcons={actionIcons}
                  isHeaderSticky={true}
                  onFilteredDataChange={onFilteredDataChange}
                  onVisibleColumnsChange={onVisibleColumnsChange}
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

export default Employee;
