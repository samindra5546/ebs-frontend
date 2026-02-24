import React, { useState } from 'react';
import { BREADCRUMB_TEXT } from '../Utils/breadcrumbText';
import CommonTable from '../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import { MdModeEditOutline, MdClose, MdDelete } from 'react-icons/md';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import {
  notifyError,
  notifySuccess
} from '../../flight/components/SharedLayouts/Toaster';

//CRUD HOOKS
import { API } from '../api/endPoint';
import useIsSearching from '../hooks/useIsSearching';
import useDelete from '../hooks/use-delete';
import useGET from '../hooks/use-get.hook';

import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { useNavigate } from 'react-router-dom';
import CommonTooltip from '../../accounting/components/common/CommonTooltip';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import accountingAxiosInstance from '../../accounting/utils/accountingAxiosInstance';
import useAccessPermission from '../../accounting/hooks/useAccessPermission';
import { AccountingComponentCode } from '../../constants/PermissionComponentCode';
import UnauthorizedError from '../../common/pages/Error/UnauthorizedError';

const CategoryManagementInfo = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { CATEGORY_LIST, MOTHER_MENU, CATEGORY_INFO } =
    BREADCRUMB_TEXT.categoryManagement;

  // const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  // const [editData, setEditData] = useState();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const navigate = useNavigate();

  const headings = [
    { label: 'Name', className: '', key: 'name' },
    {
      label: 'Description',
      className: '',
      key: 'description'
    },
    { label: 'Parent Gl Code', className: '', key: 'parentGLId' },
    {
      label: 'Status',
      className: 'w-20 text-center',
      key: 'status',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  const handleEdit = async (data) => {
    const id = data.parentGLId;
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    let result;

    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      result = response?.data?.data;
    } catch (error) {
      notifyError('Something went wrong!');
      return;
    }

    const newData = {
      ...data,
      ...result
    };

    navigate(`update`, { state: { data: newData, mode: 'update' } });
  };

  const handleAddBtn = () => {
    navigate(`create`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const searchFields = [
    {
      label: 'Category Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter Category Name'
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Check Status',
      type: 'status'
    }
  ];

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  //Delete Category
  const categoryDeleteEndPoint = API.DEL_CATEGORY;
  const { mutate: deleteCategory, isLoading: Loading } = useDelete(
    categoryDeleteEndPoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteCategory(id);
        }
      });
    }
  };

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all Category list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.CATEGORY_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={CATEGORY_INFO} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CATEGORY_LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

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

export default CategoryManagementInfo;

