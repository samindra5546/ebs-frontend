import React, { useState } from 'react';
import { FaList } from 'react-icons/fa';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import {
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE
} from '../../utilities/pathName';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//CRUD HOOKS
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';

const BankBranchList = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission
    // hasUpdatePermission
  } = useAccessPermission();

  const { BANK_BRANCH_LIST, MOTHER_MENU, BANK_BRANCH } =
    BREADCRUMB_TEXT.chequeManagement;

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const navigate = useNavigate();

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleAddBtn = () => {
    setIsAdd(true);
    navigate(`${CHEQUE_MODIFY_CREATE}`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const navigateWithFilter = (item) => {
    navigate('/cheque-bank-acc', {
      state: {
        filtering: {
          bankId: item?.bankId,
          bankBranchId: item?.id
        },
        route: 'cheque-bank-branch'
      }
    });
  };

  const handleCloseBtn = () => {
    setIsAdd(false);
  };

  const handleEdit = (data) => {
    navigate(`${CHEQUE_MODIFY_UPDATE}`, { state: { data, mode: 'update' } });
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  //Delete Bank
  const branchDeleteEndpoint = API.DEL_BANK_BRANCH;
  const { mutate: DeleteBranch, isLoading: Loading } = useDelete(
    branchDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteBranch(id);
        }
      });
    }
  };

  const handleExport = () => {
    const fileName = 'Bank Branch';
    downloadExcel(API.EXCEL_BRANCH, searchValues, fileName);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all branch list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.BANK_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all bank dropdown list
  const { data: bankDropdown } = useGET(API.DROPDOWN_BANK);

  const headings = [
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Branch Name', className: '', key: 'branchName' },
    { label: 'Routing Number', className: '', key: 'routingNumber' },
    { label: 'Swift Code', className: '', key: 'swiftCode' },
    // { label: 'Mobile', className: '', key: 'mobileNo' },
    { label: 'Land Phone', className: '', key: 'landPhoneNo' },
    { label: 'Email', className: '', key: 'email' }
    // { label: 'Fax', className: '', key: 'fax' },
    // { label: 'Website', className: '', key: 'website' },
    // { label: 'Postal Code', className: '', key: 'postalCode' },
    // { label: 'Address', className: '', key: 'address' }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    },
    {
      icon: <FaList color="white" size={14} />, // Delete icon
      handler: navigateWithFilter,
      bgColor: 'btn-primary',
      tooltip: 'Details'
    }
  ];

  const searchFields = [
    {
      label: 'Bank Name',
      // name: 'bankName',
      placeholder: 'Choose a Bank',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'bankId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: bankDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Bank Branch Name',
      name: 'branchName',
      type: 'text',
      placeholder: 'Enter Branch Name'
    },
    {
      label: 'Postal Code',
      name: 'postalCode',
      type: 'text',
      placeholder: 'Enter Postal Code'
    },
    {
      label: 'Swift Code',
      name: 'swiftCode',
      type: 'text',
      placeholder: 'Enter Bank Swift Code'
    },
    {
      label: 'Routing Number',
      name: 'routingNumber',
      type: 'text',
      placeholder: 'Enter Bank Routing Number'
    }
  ];

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_BRANCH_LIST}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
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
                  isActionSticky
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

export default BankBranchList;

