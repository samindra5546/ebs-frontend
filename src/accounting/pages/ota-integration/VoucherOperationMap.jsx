// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import {
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE
} from '@accounting/utilities/pathName';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

const VoucherOperationMap = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const {
    VOUCHER_TYPE_OPERATION_MAP,
    INTEGRATION_TITLE_TXT,
    VOUCHER_TYPE_OPERATION_MAP_LIST
  } = BREADCRUMB_TEXT.otaIntegration;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const navigate = useNavigate();
  const location = useLocation();
  const externalFilter = location.state?.filtering;
  const callbackRoute = location.state?.route;
  // console.log(externalFilter);

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const { data: operationDropdown } = useGET(API.DROPDOWN_OPERATION);
  const { data: voucherTypeDropdown } = useGET(API.DROPDOWN_VOUCHER_TYPE);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  useEffect(() => {
    if (externalFilter) {
      setSearchValues({ ...externalFilter });
      setSearchLayout(true);
    }
  }, [externalFilter]);

  const handleAddBtn = () => {
    // alert(1);
    setIsAdd(true);
    navigate(`${CHEQUE_MODIFY_CREATE}`, {
      state: {
        data: {
          BankDropDown: operationDropdown,
          // AccountForDropDown: accountForDropdown,
          AccountDropDown: voucherTypeDropdown
        },
        mode: 'create'
      }
    });
  };

  const handleCloseBtn = () => {
    setIsAdd(false);
  };

  const handleEdit = (formData) => {
    navigate(`${CHEQUE_MODIFY_UPDATE}`, {
      state: {
        data: {
          ...formData,
          BankDropDown: operationDropdown,
          // AccountForDropDown: accountForDropdown,
          AccountDropDown: voucherTypeDropdown
        },
        mode: 'update'
      }
    });
  };

  const handleExport = () => {
    const fileName = 'Bank Account';
    downloadExcel(API.EXCEL_ACCOUNT, searchValues, fileName);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all account list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.VOUCHER_TYPE_OPERATION_MAP_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const headings = [
    { label: 'Voucher Type Name', className: '', key: 'voucherTypeName' },
    { label: 'Operation Name', className: '', key: 'operationName' }
  ];

  const searchFields = [
    {
      label: 'Operation Name',
      placeholder: 'Choose an Operation',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'operationId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: operationDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Voucher Type Name',
      placeholder: 'Select One',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'voucherTypeId',
      type: 'dropdown',
      options: voucherTypeDropdown?.data,
      isSearchable: true
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={VOUCHER_TYPE_OPERATION_MAP}
        isBack={!!callbackRoute}
        isBackCallback={
          !!callbackRoute ? () => navigate(`/${callbackRoute}`) : null
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={VOUCHER_TYPE_OPERATION_MAP_LIST}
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

export default VoucherOperationMap;
