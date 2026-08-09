// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { toast } from 'react-toastify';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { CreateorUpdateCurrency } from '@accounting/components/centralconfiguration';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '@accounting/utils/crudActionTypes';
import CurrencyList from '@accounting/utils/CurrencyList.json';
import { notifySuccess } from '@accounting/utils/customToast';
import renderUnicode from '@accounting/utilities/unicodeRenderer';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { deleteConfirmation } from '@/flight/helpers/swalConfirmations';

const {
  CONFIG_TITLE_TXT,
  CURRENCY_TXT,
  CURRENCY_LIST_TXT,
  CURRENCY_CREATE_TXT
} = BREADCRUMB_TEXT.config;

const CurrencySetup = () => {
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState({});
  const [title, setTitle] = useState();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  // Multi-currency gates the whole of CRUD — a single-currency company can
  // view its currency list but must not add, edit or delete entries.
  const { companyInfo } = useUserContext();
  const isMultiCurrency = Boolean(companyInfo?.isMultiCurrency);

  //table heading
  const headings = [
    { label: 'Currency Name', className: '', key: 'currencyName' },
    { label: 'Currency Code', className: 'text-center', key: 'currencyCode' },
    {
      label: 'Symbol',
      className: 'text-center',
      key: 'currencySymbol',
      render: (value) => <span className="fs-3">{renderUnicode(value)}</span>
    },
    { label: 'Unit', className: '', key: 'currencyUnitName' },
    { label: 'SubUnit', className: '', key: 'currencySubUnitName' },
    {
      label: 'Base Currency',
      className: 'text-center ',
      key: 'baseCurrYn',
      render: (value) => {
        if (value === false) {
          return <CommonTooltip text={'Inactive'}>❌</CommonTooltip>;
        } else {
          return <CommonTooltip text={'Active'}>✔️</CommonTooltip>;
        }
      }
    },
    {
      label: 'Status',
      className: 'text-center ',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return <CommonTooltip text={'Inactive'}>❌</CommonTooltip>;
        } else {
          return <CommonTooltip text={'Active'}>✔️</CommonTooltip>;
        }
      }
    }
  ];

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const currencyExport = API.CurrencyExport;

  const handleExport = () => {
    const fileName = 'Currency';
    downloadExcel(currencyExport, searchValues, fileName);
  };

  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
    setEditItem({});
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem({});
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrency +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const handleEdit = (item) => {
    setSearchLayout(false);

    if (!!item?.baseCurrYn) {
      toast.error('Cannot update Base Currency');
      setAddBtn(false);
      setEditItem({});
    } else {
      setAddBtn(true);
      setEditItem(item);
      setTitle(CRUD_ACTION_TYPE.UPDATE);
    }
  };

  const { mutate, isLoading: Loading } = useDelete(
    API.getDeleteCurrency,
    onSuccess
  );

  const handleDelete = (item) => {
    if (item?.baseCurrYn === true) {
      let id = null;
    } else {
      let id = item?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: isMultiCurrency
        ? 'Edit'
        : 'Multi-currency is disabled for this company',
      componentCode: AccountingComponentCode.Update,
      disableHandler: () => !isMultiCurrency
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: isMultiCurrency
        ? 'Delete'
        : 'Multi-currency is disabled for this company',
      componentCode: AccountingComponentCode.Delete,
      disableHandler: () => !isMultiCurrency
    }
  ];

  const searchFields = [
    {
      label: 'Currency code',
      name: 'CurrencyCode',
      type: 'dropdown',
      isSearchable: true,
      placeholder: 'Select currency',
      options: CurrencyList.map((cur) => ({
        name: `${cur.name} (${cur.code} ${cur.symbol})`,
        id: cur.code
      }))
    },
    {
      label: 'Base Currency',
      name: 'baseCurrency',
      type: 'status',
      placeholder: 'All'
    },
    {
      label: 'Status',
      name: 'Status',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={CURRENCY_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CURRENCY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? CURRENCY_CREATE_TXT : CURRENCY_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              addbtn={addBtn}
              disabledAdd={!hasAddPermission || !isMultiCurrency}
              handleExport={handleExport}
              enableExport={hasDownloadPermission}
              excelIsLoading={excelLoading}
            />

            {/* Last line of defence — the Add button and row actions are
                already gated, this covers any other path that sets addBtn. */}
            {addBtn &&
              isMultiCurrency &&
              (hasAddPermission || hasUpdatePermission) && (
                <CreateorUpdateCurrency
                  closebtn={handleCloseForm}
                  edititem={editItem}
                  title={title}
                  refetch={refetch}
                />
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
    </Fragment>
  );
};

export default CurrencySetup;
