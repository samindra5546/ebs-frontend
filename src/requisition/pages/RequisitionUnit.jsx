// --- third-party packages ---
import React, { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import useDelete from '@requisition/hooks/useDelete';
import useGET from '@requisition/hooks/useGet';
import usePost from '@requisition/hooks/usePost';
import usePut from '@requisition/hooks/usePut';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import unitInfoSchema from '@requisition/validation/unitInfoSchema';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportToExcel } from '@accounting/utils/exportToExcel';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import styles from './common.module.css';

const RequisitionUnit = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { REQUISITION_TITLE__TXT, REQUISITION_UNIT } = BREADCRUMB_TEXT;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [isExporting, setIsExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const headings = [{ label: 'Unit Name', className: '', key: 'name' }];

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

  const searchFields = [
    {
      label: 'Unit Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Unit Name'
    }
  ];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(unitInfoSchema),
    values: {
      unitName: editableItem?.name
    }
  });

  const onMutationSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  // Get all unit list
  const isSearching = useIsSearching(searchValues);
  const { data, isLoading, refetch } = useGET({
    apiEndpoint:
      API.UNIT_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams: searchValues,
    isEnable: hasViewPermission
  });

  // Create Unit
  const { mutate: addUnit, isLoading: addInProgress } = usePost({
    endpoint: API.CREATE_UNIT_URL,
    onSuccess: onMutationSuccess
  });

  // Update Unit
  const { mutate: updateUnit, isLoading: updateInProgress } = usePut({
    endpoint: API.UPDATE_UNIT_URL,
    onSuccess: onMutationSuccess
  });

  // Delete Unit
  const { mutate: deleteUnit } = useDelete({
    endpoint: API.DELETE_UNIT_URL,
    onSuccess: onMutationSuccess
  });

  const handleDelete = async (item) => {
    if (!item?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${item?.name}", you won't be able to revert this!`,
      isWarning: true
    });
    if (confirmed) {
      deleteUnit(item.id);
    }
  };

  const onSubmit = (data) => {
    const modifiedObject = { name: data.unitName };

    if (isUpdating) {
      modifiedObject.id = editableItem?.id;
      updateUnit(modifiedObject);
    } else {
      addUnit(modifiedObject);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('unitName', editableItem?.name);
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

  const handleExport = () => {
    const rows = data?.data?.data ?? [];
    if (!rows.length) {
      notifyError('No data to download');
      return;
    }
    const transformProperties = (obj) => {
      return {
        'Unit Name': obj?.name ?? ''
      };
    };
    exportToExcel(
      rows,
      'Requisition Unit',
      setIsExporting,
      transformProperties,
      true
    );
  };

  // actions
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
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_UNIT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_UNIT}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
              excelIsLoading={isExporting}
            />
            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? 'Update Unit Info' : 'Add Unit Info'}</h3>
                    <div onClick={modalClose} className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="val-unitName">
                          Unit Name
                          <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="val-unitName"
                            name="val-unitName"
                            placeholder="New Unit"
                            {...register('unitName')}
                            onChange={handleKeyPress}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.unitName?.message}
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

                        <button
                          type="submit"
                          className="btn btn-success"
                          disabled={addInProgress || updateInProgress}>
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

export default RequisitionUnit;
