// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import departmentInfoSchema from '@accounting/components/centralconfiguration/validation/departmentInfoSchema';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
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

/**
 * Department (`api/Department`) - moved here from the requisition module
 * 2026-11-16, when the Department controller moved from the requisition
 * service to the accounting service. Every call now goes through accounting's
 * hooks (accountingAxiosInstance -> ACCOUNTING_BASE_URL).
 *
 * Not the same thing as the older `DepartmentSetup` page
 * (centerSetup/department.jsx, route /department).
 */
const DepartmentInfo = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { CONFIG_TITLE_TXT, DEPT_INFO_TXT } = BREADCRUMB_TEXT.config;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // A new search starts from page 1. Shared by the list and the export.
  const isSearching = useIsSearching(searchValues);
  const pageNumber = isSearching ? 1 : page;

  const headings = [
    { label: 'Department Name', className: '', key: 'name' }
    // { label: 'Created Info', className: '', key: 'createdAt' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
  };

  // DepartmentFilterDto requires pageNumber + pageSize (and rejects unknown
  // keys), so the file is the page the table is showing, with its filter.
  const handleExport = () => {
    downloadExcel(
      API.DEPARTMENT_INFO_EXPORT,
      { ...searchValues, pageNumber, pageSize: size },
      'Departments'
    );
  };

  const searchFields = [
    {
      label: 'Department Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Department Name'
    }
  ];

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    // clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(departmentInfoSchema),
    // defaultValues: {
    //   isActive: true
    // },
    values: {
      departmentName: editableItem?.name
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  /**
   * CRUD via the hooks rather than hand-rolled axios + try/catch (the manual
   * versions reported errors with `notifyError(error?.response?.data?.message)`,
   * an empty toast when the response carries no message). Errors go through
   * `errorMessageHandler`, which falls back through the response's `data`
   * array and then `error.message` - passed explicitly to usePost/useDelete,
   * whose own default is a bare notifyError; usePut always uses it.
   */
  const { mutate: AddDepartment, isLoading: addDepartmentInProgress } = usePost(
    API.DEPARTMENT_INFO_ADD,
    onSuccess,
    errorMessageHandler
  );

  const { mutate: updateDepartment, isLoading: updateDepartmentInProgress } =
    usePut(API.DEPARTMENT_INFO_UPDATE, onSuccess);

  const { mutate: deleteDepartment, isLoading: deleteDepartmentInProgress } =
    useDelete(API.DEPARTMENT_INFO_DELETE, onSuccess, errorMessageHandler);

  // Guards the modal's Save/Update button against a double submission.
  const isSaving =
    addDepartmentInProgress ||
    updateDepartmentInProgress ||
    deleteDepartmentInProgress;

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteDepartment(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    const modifiedObject = { name: data.departmentName };

    if (isUpdating) {
      modifiedObject.id = editableItem?.id;
      updateDepartment(modifiedObject);
    } else {
      AddDepartment(modifiedObject);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('departmentName', editableItem?.departmentName);
      // setValue('bankShortName', editableItem?.bankShortName);
    } else {
      reset();
    }
  };

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };

  //actions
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

  // Department list
  const { data, isLoading, refetch } = useGET(
    `${API.DEPARTMENT_INFO_LIST}?PageNumber=${pageNumber}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={DEPT_INFO_TXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={DEPT_INFO_TXT}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>
                      {isUpdating
                        ? 'Update Department Info'
                        : 'Add Department Info'}
                    </h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-departmentName">
                          Department Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-departmentName"
                            name="val-departmentName"
                            placeholder="New Department"
                            {...register('departmentName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.departmentName?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}>
                          Reset
                        </button>

                        {/* The hooks give this for free - the commented-out
                            `disabled={isLoading}` here previously pointed at
                            the TABLE's loading flag, not the mutation's, so it
                            would have been wrong even if enabled. */}
                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={isSaving}>
                          {isUpdating ? 'Update' : 'Save'}
                        </button>
                      </div>
                    </>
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

export default DepartmentInfo;

