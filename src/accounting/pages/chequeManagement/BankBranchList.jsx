// --- third-party packages ---
import React, { useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { FaList } from 'react-icons/fa';
import {
  MdDelete,
  MdModeEditOutline,
  MdOutlineRemoveRedEye
} from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import {
  CHEQUE_BANK_ACCOUNT,
  CHEQUE_BANK_BRANCH,
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE
} from '@accounting/utilities/pathName';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { allowOnlyIntegerNumber } from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { convertToTitleCase } from '@/utilities/helperUtils';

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
  const [size, setSize] = useState(10);
  const [bankBranchId, setBankBranchId] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const location = useLocation();
  const highlightRow = location.state?.filtering?.bankBranchId;

  const navigate = useNavigate();

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleClose = () => setShowViewModal(false);

  const handleAddBtn = () => {
    setIsAdd(true);
    navigate(`${CHEQUE_MODIFY_CREATE}`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const navigateWithFilter = (item) => {
    navigate(`/${CHEQUE_BANK_ACCOUNT}`, {
      state: {
        filtering: {
          bankId: item?.bankId,
          bankBranchId: item?.id
        },
        route: CHEQUE_BANK_BRANCH
      }
    });
  };

  const {
    data: { data: bankBranchInfo } = {},
    isLoading: isBankBranchInfoLoading,
    refetch: isBankBranchInfoRefech
  } = useGET(`${API.BANK_BRANCH_ID}/${bankBranchId}`, {}, !!bankBranchId);

  const handleCloseBtn = () => {
    setIsAdd(false);
  };

  const handleView = ({ id } = {}) => {
    if (!id) return;

    setBankBranchId(id);
    setShowViewModal(true);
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
      icon: <MdOutlineRemoveRedEye color="white" size={16} />, // Edit icon
      handler: handleView,
      bgColor: 'btn-success',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View
    },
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
      label: 'Routing Number',
      name: 'routingNumber',
      type: 'text',
      placeholder: 'Enter Bank Routing Number',
      onKeyPress: allowOnlyIntegerNumber
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_BRANCH} />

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
                  highlightedRow={highlightRow}
                  hasScrollAnimation={false}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>

            <CommonModal
              onClose={handleClose}
              size={'xl'}
              show={showViewModal}
              showCloseButton
              title="Bank Branch Details">
              <Row>
                {Object.entries(bankBranchInfo || {})
                  ?.filter(([key]) => key !== 'id' && key !== 'bankId')
                  ?.map(([key, value]) => (
                    <Col key={key} lg={6} className="border rounded py-2 px-3">
                      <p className="fs-5 mb-0 text-dark">
                        <span className="font-w600">
                          {convertToTitleCase(key)}:{' '}
                        </span>
                        <span>{value || ''}</span>
                      </p>
                    </Col>
                  ))}
              </Row>
            </CommonModal>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankBranchList;

