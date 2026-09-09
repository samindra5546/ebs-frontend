import React, { useState } from 'react';
import { MdModeEditOutline, MdClose, MdDelete } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';

import styles from './common.module.css';
import PageTitle from '../components/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonModal from '../../accounting/components/common/CommonModal';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import { notifyError, notifySuccess } from '../../accounting/utils/customToast';
import { checkForConfirmation } from '../../accounting/utils/other-text';
import { API } from '../api/endpoints';
import useIsSearching from '../../accounting/hooks/useIsSearching';
import useGET from '../hooks/useGet';
import unitInfoSchema from '../validation/unitInfoSchema';
import requisitionAPI from '../helpers/requisitionAPI';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';

const RequisitionUnit = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { REQUISITION_TITLE__TXT, REQUISITION_UNIT } = BREADCRUMB_TEXT;

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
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

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  // Create Unit
  const AddUnit = async (payload) => {
    try {
      const resp = await requisitionAPI.post(API.CREATE_UNIT_URL, payload);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  // Update Unit
  const updateUnit = async (payload) => {
    try {
      const resp = await requisitionAPI.put(API.UPDATE_UNIT_URL, payload);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

  // Delete Unit
  const deleteUnit = async (id) => {
    try {
      const resp = await requisitionAPI.delete(`${API.DELETE_UNIT_URL}/${id}`);
      onSuccess(resp?.data?.message);
    } catch (error) {
      notifyError(error?.response?.data?.message);
    }
  };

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
      AddUnit(modifiedObject);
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

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all unit list
  const { data, isLoading, refetch } = useGET({
    apiEndpoint:
      API.UNIT_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    queryParams: searchValues,
    isEnable: hasViewPermission
  });

  return (
    <>
      <PageTitle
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

                        <button type="submit" className="btn btn-success">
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
