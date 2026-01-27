import React, { useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../../components/common/CommonCardHeader';
import CommonFilterFields from '../../../components/common/CommonFilterFields';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import { useUserContext } from '../../../../context/UserProvider';

//CRUD HOOKS
import { API } from '../../../api/endpoints';
import useDelete from '../../../hooks/use-delete';
import useGET from '../../../hooks/use-get.hook';
import useIsSearching from '../../../hooks/useIsSearching';

import UnauthorizedError from '../../../../common/pages/Error/UnauthorizedError';
import useAccessPermission from '../../../hooks/useAccessPermission';
import useExcelDownload from '../../../hooks/use-download-excel';

import { useLocation, useNavigate } from 'react-router-dom';
import DataTable from '../../../components/common/DataTable/DataTable';
import AccPageTitle from '../../../components/common/AccPageTitle';

const UserBranch = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { USER_BRANCH_LIST, USER_BRANCH, CONFIG_TITLE_TXT } =
    BREADCRUMB_TEXT.config;

  const { state } = useLocation();
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { downloadExcel } = useExcelDownload();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleExport = () => {
    const fileName = 'User Branches';
    downloadExcel(API.USER_BRANCH_EXPORT, searchValues, fileName);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const handleAddBtn = () => {
    navigate('mapping');
  };

  //Delete Map
  const userBranchDeleteEndpoint = API.DEL_USER_BRANCH_LIST;
  const { mutate: DeleteAccount } = useDelete(
    userBranchDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteAccount(id);
        }
      });
    }
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get user branch list
  const { data, isLoading, refetch } = useGET(
    API.USER_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const userBranchRoleMap =
    data?.data?.data?.length > 0
      ? data?.data?.data?.map((user) => ({
          ...user,
          userName: user?.userName ?? '',
          userEmail: user?.userEmail ?? '',
          branchName: '',
          role: '',
          isDefault: '',
          isParent: true,
          userId: user?.userId,
          id: null,

          userBranches:
            user.userBranches?.length > 0
              ? user.userBranches?.map((map) => ({
                  ...map,
                  isParent: false,
                  userName: '',
                  userEmail: '',
                  userId: null,
                  id: map?.id,
                  branchName: map?.branchName ?? '',
                  role: map?.role ?? '',
                  isDefault: !!map?.isDefault
                }))
              : []
        }))
      : [];

  // Get all branch dropdown list
  const { data: branchDropdown } = useGET(
    `${API.BranchByCompany}?includeHeadOffice=true&IsActive=true`
  );
  const branches = branchDropdown?.data;

  // Get all user dropdown list
  const { data: userDropdown } = useGET(API.GetDropdownForUsers);

  const users = userDropdown?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.code}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const handleEdit = (user) => {
    navigate(`${user?.userId}`, { state: { user } });
  };

  const columns = [
    {
      header: 'SL',
      accessorKey: 'sl',
      size: 50,
      cell: ({ row }) => row.index + 1 + size * (page - 1),
      enableSorting: false,
      enableGlobalFilter: false,
      enableColumnFilter: false
    },
    {
      header: 'User Name',
      accessorKey: 'userName',
      filterFn: 'customFilter',
      minSize: 200,
      meta: {
        fontWeight: 'bold'
      }
    },
    {
      header: 'User Email',
      accessorKey: 'userEmail',
      filterFn: 'customFilter',
      minSize: 300
      // meta: {
      //   fontWeight: 'bold'
      // }
    }
    // {
    //   header: 'Branch Name',
    //   accessorKey: 'branchName',
    //   filterFn: 'customFilter',
    //   rowBg: (row) => (!row.isParent ? '#f3f3f3' : ''),

    //   minSize: 200
    // },
    // {
    //   header: 'Is Default',
    //   accessorKey: 'isDefault',
    //   filterFn: 'customFilter',
    //   rowBg: (row) => (!row.isParent ? '#f3f3f3' : ''),
    //   cell: ({ getValue, row }) => {
    //     const value = getValue();
    //     return value
    //       ? !row.original.isParent && <span>🟢 YES</span>
    //       : !row.original.isParent && <span>🔴 NO</span>;
    //   },
    //   meta: {
    //     align: 'center'
    //   }
    // },
    // {
    //   header: 'Role',
    //   accessorKey: 'role',
    //   filterFn: 'customFilter',
    //   rowBg: (row) => (!row.isParent ? '#f3f3f3' : ''),
    //   meta: {
    //     align: 'center',
    //     fontStyle: 'italic'
    //   }
    // }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: (item) => hasUpdatePermission && !!item?.original?.isParent
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: (item) =>
        hasDeletePermission && Boolean(!item?.original?.isParent)
    }
  ];

  const searchFields = [
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BranchId',
      //type: 'reactInputDropDown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: branches,
      isSearchable: true
    },
    {
      label: 'User Name',
      placeholder: 'Enter User',
      dataLabel: 'label',
      dataValue: 'value',
      name: 'UserId',
      //type: 'reactInputDropDown',
      // asyncOptionsUrl: API.DROPDOWN_BANK_BRANCH,
      options: users,
      isSearchable: true
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={USER_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              refetch={refetch}
              title={USER_BRANCH_LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={true}
              handleExport={handleExport}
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
                <DataTable
                  columns={columns}
                  data={userBranchRoleMap}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  childKey="userBranches"
                  isLoading={isLoading}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  isHeaderSticky={true}
                  isTree={true}
                  actionIcons={
                    (hasUpdatePermission || hasDeletePermission) && actionIcons
                  }
                  highlightKey="userId"
                  highlightValue={state?.tableHighLightId}
                  canRenderSubComponent
                  subTableConfig={{
                    columns: [
                      { header: 'Branch Name', accessorKey: 'branchName' },
                      {
                        header: 'Role',
                        accessorKey: 'role',
                        customCss: (row) => ({
                          // ----- function that can be used later -----
                          textAlign: 'center',
                          fontStyle:
                            row?.role !== 'Super Admin' ? 'italic' : 'normal',
                          fontWeight: row?.role === 'Super Admin' ? 'bold' : ''
                        })
                      },
                      {
                        header: 'Is Default',
                        accessorKey: 'isDefault',
                        customCss: {
                          // ----- generally used like -----
                          textAlign: 'center'
                        },
                        cell: (v) =>
                          v ? <span>🟢 YES</span> : <span>🔴 NO</span>
                      }
                    ],
                    getData: (row) => row.userBranches || [],
                    showActions: true
                  }}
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

export default UserBranch;

