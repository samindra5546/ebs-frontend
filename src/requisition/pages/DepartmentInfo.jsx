import React, { useState } from 'react';
import { MdModeEditOutline, MdClose, MdDelete } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

import styles from './common.module.css';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonModal from '../../accounting/components/common/CommonModal';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import { notifySuccess } from '@accounting/utils/customToast';
import { API } from '../api/endpoints';
import useExcelDownload from '../hooks/useExcelDownload';
import useIsSearching from '../../accounting/hooks/useIsSearching';
import useDelete from '../hooks/useDelete';
import useGET from '../hooks/useGet';
import usePost from '../hooks/usePost';
import usePut from '../hooks/usePut';
import departmentInfoSchema from '../../accounting/components/centralconfiguration/validation/departmentInfoSchema';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';

const DepartmentInfo = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { REQUISITION_DEPARTMENT, REQUISITION_TITLE__TXT } = BREADCRUMB_TEXT;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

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

  const handleExport = () => {
    const fileName = 'Departments';
    downloadExcel(API.DEPARTMENT_DOWNLOAD, searchValues, fileName);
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
   * CRUD via the module hooks instead of hand-rolled axios + try/catch.
   *
   * These three calls were already sitting here commented out, waiting for
   * hooks that did not exist yet (usePut/useDelete were missing and usePost's
   * body had been commented out, so it issued no request). Each manual version
   * repeated the same try/catch and reported errors with
   * `notifyError(error?.response?.data?.message)`, which shows an empty toast
   * when the response carries no message; the hooks default to accounting's
   * `errorMessageHandler`, which falls back through the response's `data`
   * array and then `error.message`.
   */
  const { mutate: AddDepartment, isLoading: addDepartmentInProgress } = usePost({
    endpoint: API.CREATE_DEPARTMENT_URL,
    onSuccess
  });

  const { mutate: updateDepartment, isLoading: updateDepartmentInProgress } =
    usePut({ endpoint: API.UPDATE_DEPARTMENT_URL, onSuccess });

  const { mutate: deleteDepartment, isLoading: deleteDepartmentInProgress } =
    useDelete({ endpoint: API.DELETE_DEPARTMENT_URL, onSuccess });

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

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all bank list
  const { data, isLoading, refetch } = useGET({
    apiEndpoint:
      API.DEPARTMENT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams: searchValues,
    isEnable: hasViewPermission
  });

  return (
    <>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_DEPARTMENT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_DEPARTMENT}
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

