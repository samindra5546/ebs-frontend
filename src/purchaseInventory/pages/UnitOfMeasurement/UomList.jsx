// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { MdEdit, MdDelete, MdRemoveRedEye } from 'react-icons/md';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import UomFormModal from './UomFormModal';
import { UOM_LIST_HEADINGS, UOM_SEARCH_FIELDS } from './uomSetup.constants';

const UomList = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.uomManagement;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  // formMode: null (closed) | 'create' | 'update' | 'view'
  const [formMode, setFormMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.LIST_UOM + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const closeForm = () => {
    setFormMode(null);
    setSelectedRow(null);
  };

  const handleSaved = () => {
    refetch();
    closeForm();
  };

  const handleAddBtn = () => {
    setSelectedRow(null);
    setFormMode('create');
  };

  const handleEdit = (row) => {
    setSelectedRow(row);
    setFormMode('update');
  };

  const handleView = (row) => {
    setSelectedRow(row);
    setFormMode('view');
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Unit of measurement deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to delete unit of measurement'
    );
  };

  const { mutate: deleteUom } = useDelete(
    API.DEL_UOM,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (item) => {
    const confirmed = await checkForConfirmation({
      msg: "You want to delete this unit of measurement, you won't be able to revert this!",
      isWarning: true
    });
    if (confirmed) deleteUom(item?.id);
  };

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    },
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

            {formMode &&
              (formMode === 'view'
                ? hasViewPermission
                : hasAddPermission || hasUpdatePermission) && (
                <UomFormModal
                  show
                  mode={formMode}
                  record={selectedRow}
                  onClose={closeForm}
                  onSaved={handleSaved}
                />
              )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={UOM_SEARCH_FIELDS}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={UOM_LIST_HEADINGS}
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

export default UomList;
