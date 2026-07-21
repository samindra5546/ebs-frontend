import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { MdEdit, MdDelete } from 'react-icons/md';
import { BiSearch } from 'react-icons/bi';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import CommonModal from '../../../accounting/components/common/CommonModal';
import SearchModal from '../../../accounting/components/common/SearchModal';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';
import useGET from '../../../accounting/hooks/use-get.hook';
import usePost from '../../../accounting/hooks/use-post.hook';
import usePut from '../../../accounting/hooks/use-put.hook';
import useDelete from '../../../accounting/hooks/use-delete';
import useIsSearching from '../../../accounting/hooks/useIsSearching';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import {
  notifyError,
  notifySuccess
} from '../../../accounting/utils/customToast';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

import { API } from '../../api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import warehouseManagementAddSchema from './warehouseManagementAddSchema';

const FIELD_COL = 'col-12 col-sm-6 col-lg-4';

const SectionTitle = ({ children }) => (
  <h6
    className="text-secondary fw-semibold text-uppercase pb-2 mb-3 border-bottom"
    style={{
      fontSize: '0.82rem',
      letterSpacing: '0.03em',
      borderLeft: '4px solid var(--primary)',
      paddingLeft: '0.6rem'
    }}>
    {children}
  </h6>
);

const EMPTY_VALUES = {
  code: '',
  name: '',
  warehouseType: '',
  branchId: '',
  inCharge: '',
  phone: '',
  address: '',
  status: '',
  remarks: ''
};

const WarehouseManagementInfo = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.warehouseManagement;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editableItem, setEditableItem] = useState({});

  const [showGlModal, setShowGlModal] = useState(false);
  const [linkedGlAccount, setLinkedGlAccount] = useState('');

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const { data: branchRes } = useGET(
    ACCOUNTING_API.DropdownForBranch,
    null,
    hasViewPermission
  );
  const { data: warehouseTypeRes } = useGET(
    API.TYPE_DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );
  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  const branchOptions = branchRes?.data ?? [];
  const warehouseTypeOptions = warehouseTypeRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.LIST_WAREHOUSE +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(warehouseManagementAddSchema),
    defaultValues: EMPTY_VALUES,
    values:
      isUpdating && editableItem?.id
        ? {
            code: editableItem?.code ?? '',
            name: editableItem?.name ?? '',
            warehouseType: editableItem?.warehouseType ?? '',
            branchId: editableItem?.branchId ?? '',
            inCharge: editableItem?.inCharge ?? '',
            phone: editableItem?.phone ?? '',
            address: editableItem?.address ?? '',
            status: editableItem?.status ?? '',
            remarks: editableItem?.remarks ?? ''
          }
        : EMPTY_VALUES
  });

  const handleAddBtn = () => {
    setIsUpdating(false);
    setEditableItem({});
    setLinkedGlAccount('');
    setIsFormOpen(true);
  };

  const handleEdit = (row) => {
    setIsUpdating(true);
    setEditableItem(row);
    setLinkedGlAccount('');
    setIsFormOpen(true);
  };

  const modalClose = () => {
    setIsFormOpen(false);
    setIsUpdating(false);
    setEditableItem({});
    setLinkedGlAccount('');
    reset(EMPTY_VALUES);
  };

  const onSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating
          ? 'Warehouse updated successfully'
          : 'Warehouse created successfully')
    );
    refetch();
    modalClose();
  };

  const onError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating
          ? 'Failed to update warehouse'
          : 'Failed to create warehouse')
    );
  };

  const { mutate: addWarehouse, isLoading: addInProgress } = usePost(
    API.ADD_WAREHOUSE,
    onSuccess,
    onError
  );

  const { mutate: updateWarehouse, isLoading: updateInProgress } = usePut(
    API.UPDATE_WAREHOUSE,
    onSuccess,
    false,
    { onError }
  );

  const inProgress = addInProgress || updateInProgress;

  const onSubmit = (formData) => {
    const selectedBranch = branchOptions.find(
      (branch) => branch?.id === formData.branchId
    );

    const payload = {
      code: formData.code?.trim(),
      name: formData.name?.trim(),
      warehouseType: Number(formData.warehouseType),
      branchId: formData.branchId,
      branchName: selectedBranch?.name ?? '',
      inCharge: formData.inCharge?.trim() ?? '',
      phone: formData.phone?.trim() ?? '',
      address: formData.address?.trim() ?? '',
      status: Number(formData.status),
      remarks: formData.remarks?.trim() ?? ''
    };

    if (isUpdating) {
      updateWarehouse({ id: editableItem?.id, ...payload });
    } else {
      addWarehouse(payload);
    }
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Warehouse deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(error?.response?.data?.message || 'Failed to delete warehouse');
  };

  const { mutate: deleteWarehouse } = useDelete(
    API.DEL_WAREHOUSE,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = (item) => {
    deleteConfirmation().then((result) => {
      if (result.isConfirmed) {
        deleteWarehouse(item?.id);
      }
    });
  };

  const headings = [
    { label: 'Warehouse Code', key: 'code' },
    { label: 'Warehouse Name', key: 'name' },
    { label: 'Warehouse Type', key: 'warehouseTypeName' },
    { label: 'Branch / Station', key: 'branchName' },
    { label: 'In-charge', key: 'inCharge' },
    { label: 'Phone', key: 'phone' },
    { label: 'Status', key: 'statusName', className: 'text-center' }
  ];

  const actionIcons = [
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission
    }
  ];

  const searchFields = [
    {
      label: 'Search',
      name: 'Search',
      type: 'text',
      placeholder: 'Search by code or name'
    },
    {
      label: 'Branch / Station',
      name: 'BranchId',
      type: 'dropdown',
      options: branchOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Branch / Station'
    },
    {
      label: 'Warehouse Type',
      name: 'WarehouseType',
      type: 'dropdown',
      options: warehouseTypeOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Warehouse Type'
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'dropdown',
      options: statusOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Status'
    }
  ];

  const warehouseInfoFields = [
    {
      label: 'Warehouse Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Warehouse Code',
      required: true
    },
    {
      label: 'Warehouse Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Warehouse Name',
      required: true
    },
    {
      label: 'Warehouse Type',
      name: 'warehouseType',
      type: 'dropdown',
      options: warehouseTypeOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Warehouse Type',
      required: true
    },
    {
      label: 'Branch / Station',
      name: 'branchId',
      type: 'dropdown',
      options: branchOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Branch / Station',
      required: true
    },
    {
      label: 'In-charge / Custodian',
      name: 'inCharge',
      type: 'text',
      placeholder: 'Enter In-charge / Custodian'
    },
    {
      label: 'Phone',
      name: 'phone',
      type: 'text',
      placeholder: 'Enter Phone'
    },
    {
      label: 'Status',
      name: 'status',
      type: 'dropdown',
      options: statusOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select Status',
      required: true
    }
  ];

  const renderField = (field) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        control={control}
        errors={errors}
        floatingLabel
        noBottomMargin
        {...field}
      />
    </div>
  );

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {isFormOpen && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal
                show={isFormOpen}
                onClose={modalClose}
                size="lg"
                title={isUpdating ? 'Update Warehouse' : 'Add New Warehouse'}
                showCloseButton>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <SectionTitle>Warehouse Information</SectionTitle>
                  <div className="row g-3 mb-4">
                    {warehouseInfoFields.map(renderField)}

                    <div className={FIELD_COL}>
                      <label
                        className="form-label mb-1"
                        htmlFor="linkedGlAccount">
                        Linked GL Account
                      </label>
                      <div className="position-relative">
                        <input
                          id="linkedGlAccount"
                          type="text"
                          className="form-control"
                          value={linkedGlAccount}
                          placeholder="Select Linked GL Account"
                          readOnly
                        />
                        <Button
                          type="button"
                          className="position-absolute top-0 p-2"
                          variant="outline-success"
                          style={{ right: 0 }}
                          onClick={() => setShowGlModal(true)}>
                          <BiSearch size={16} />
                        </Button>
                      </div>
                    </div>

                    <div className="col-12">
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        floatingLabel
                        noBottomMargin
                        label="Address"
                        name="address"
                        type="textarea"
                        placeholder="Enter Address"
                        rows={2}
                      />
                    </div>
                  </div>

                  <SectionTitle>Additional Information</SectionTitle>
                  <div className="row g-3 mb-3">
                    <div className="col-12">
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        floatingLabel
                        noBottomMargin
                        label="Remarks / Notes"
                        name="remarks"
                        type="textarea"
                        placeholder="Enter remarks or notes..."
                        rows={2}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label mb-1" htmlFor="attachments">
                        Attachments
                      </label>
                      <input
                        id="attachments"
                        type="file"
                        className="form-control"
                        multiple
                      />
                      <small className="text-muted">
                        Upload supporting documents (PDF, images, Excel).
                      </small>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-3 pt-3 border-top">
                    <Button
                      type="button"
                      variant="outline-secondary"
                      onClick={modalClose}
                      disabled={inProgress}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress || !isDirty}>
                      {isUpdating ? 'Update Warehouse' : 'Save Warehouse'}
                    </Button>
                  </div>
                </form>
              </CommonModal>
            )}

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

      <SearchModal
        show={showGlModal}
        onClose={() => setShowGlModal(false)}
        size="lg"
        criteria="p"
        getItemFromParentGlTable={(glData) => {
          setLinkedGlAccount(
            glData ? `${glData?.accName} (${glData?.accountNo})` : ''
          );
          setShowGlModal(false);
        }}
      />
    </>
  );
};

export default WarehouseManagementInfo;
