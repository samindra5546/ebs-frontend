// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { MdDelete, MdEdit } from 'react-icons/md';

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
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import ProductCategoryFormModal from './ProductCategoryFormModal';
import { PRODUCT_CATEGORY_COLUMNS } from './productCategorySetup.constants';

const ProductCategoryManagementInfo = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } =
    BREADCRUMB_TEXT.productCategoryManagement;

  const {
    data: { data: tableData = [] } = {},
    isLoading,
    refetch
  } = useGET(API.PRODUCT_CATEGORY_TREE, null, hasViewPermission);

  // formMode: null (closed) | 'create' | 'update'
  const [formMode, setFormMode] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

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

  const handleEdit = (item) => {
    setSelectedRow(item);
    setFormMode('update');
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Product category deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to delete product category'
    );
  };

  const { mutate: deleteProductCategory } = useDelete(
    API.DEL_PRODUCT_CATEGORY,
    onDeleteSuccess,
    onDeleteError
  );

  // A parent ("P") category can only be deleted once it has no children left
  // - a child ("C") / leaf category is always deletable on its own.
  const handleDelete = async (item) => {
    if (item?.isParent === 'P' && item?.productCategoryTrees?.length > 0) {
      notifyError('Remove the child categories first!');
      return;
    }
    if (!item?.id) return;

    const confirmed = await checkForConfirmation({
      title: 'Are you sure?',
      msg: `Deleting "${item?.categoryName}", you won't be able to revert this!`,
      isWarning: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (confirmed) deleteProductCategory(item.id);
  };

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
      isShow: ({ original: item = {} }) =>
        hasDeletePermission &&
        (item?.isParent === 'C' || !item?.productCategoryTrees?.length)
    }
  ];

  return (
    <Fragment>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="card">
        <CommonCardHeader
          title={LIST}
          handleAdd={handleAddBtn}
          disabledAdd={!hasAddPermission}
          disabledFilter
        />

        <div className="card-body">
          {hasViewPermission ? (
            <DataTable
              columns={PRODUCT_CATEGORY_COLUMNS}
              data={tableData ?? []}
              isTree={true}
              childKey="productCategoryTrees"
              isLoading={isLoading}
              canPaginate={false}
              showColFilter={true}
              showColVisibilitySetting
              isHeaderSticky
              isExpanded
              actionIcons={actionIcons}
            />
          ) : (
            <UnauthorizedError />
          )}
        </div>
      </div>

      {formMode &&
        (formMode === 'update' ? hasUpdatePermission : hasAddPermission) && (
          <ProductCategoryFormModal
            show
            mode={formMode}
            record={selectedRow}
            onClose={closeForm}
            onSaved={handleSaved}
          />
        )}
    </Fragment>
  );
};

export default ProductCategoryManagementInfo;
