import React, { Fragment, useState } from 'react';

import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CreateUpdateVoucherWiseParticularMap from './../../components/ota-integration/voucher-wise-particular-map/CreateUpdateVoucherWiseParticularMap';

// objects
const {
  GET_ALL_MAPPING_API,
  CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API,
  GetDropdownForAccTypes,
  DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API
} = API;

const { INTEGRATION_TITLE_TXT, CHART_OF_PARENT_ACCOUNT_MAP_TXT, CHART_OF_PARENT_ACCOUNT_MAP_LIST_TXT, CHART_OF_PARENT_ACCOUNT_MAP_CREATE_TXT } =
  BREADCRUMB_TEXT.otaIntegration;

// table headers
const headings = [
  {
    label: 'GL Code',
    className: 'w-25',
    key: 'parentAccountNo'
  },
  {
    label: 'GL Name',
    className: 'w-25',
    key: 'parentAccName'
  },
  {
    label: 'GL Type',
    className: 'w-25',
    key: 'parentAccType'
  },
  {
    label: 'GL Set For',
    className: 'w-25',
    key: 'particularName'
  }
];

const ChartOfParentAccountMap = () => {
  // local states
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState({});
  const [title, setTitle] = useState('');
  const [searchValues, setSearchValues] = useState({});

  // hooks
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, refetch } = useGET(
    GET_ALL_MAPPING_API +
      `IsSupplierWise=true&IsParent=true&PageNumber=${
        isSearching ? 1 : page
      }&PageSize=${size}`,
    {
      ...searchValues
    }
  );

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  // functions
  const handleAddBtn = () => setAddBtn(true);

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditItem('');
    setTitle('');
  };

  const handleCloseForm = () => setAddBtn(false);

  const handleExport = () => {
    const fileName = 'Vouche Wise Particular Map';
    downloadExcel(
      CHART_OF_PARENT_ACCOUNT_MAP_EXPORT_API,
      searchValues,
      fileName
    );
  };

  // search fields
  const searchFields = [
    {
      label: 'GL Code',
      name: 'ChartOfAccountNo',
      type: 'text',
      placeholder: 'Enter GL Code'
    },
    {
      label: 'GL Name',
      name: 'ChartOfAccountName',
      type: 'text',
      placeholder: 'Enter GL Name'
    },
    {
      label: 'GL Type',
      name: 'accTypeId',
      type: 'dropdown',
      asyncOptionsUrl: GetDropdownForAccTypes,
      placeholder: 'Select GL Type',
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'GL Set For',
      name: 'VoucherParticularId',
      type: 'dropdown',
      asyncOptionsUrl: DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API,
      placeholder: 'Select GL Set',
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

  const handleEdit = () => {};

  const handleDelete = () => {};

  // -- table actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={CHART_OF_PARENT_ACCOUNT_MAP_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addbtn ? CHART_OF_PARENT_ACCOUNT_MAP_CREATE_TXT : CHART_OF_PARENT_ACCOUNT_MAP_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />
            {addbtn && (
              <CreateUpdateVoucherWiseParticularMap
                closebtn={handleCloseForm}
                editItem={editItem}
                title={title}
                refetch={refetch}
              />
            )}

            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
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
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default ChartOfParentAccountMap;
