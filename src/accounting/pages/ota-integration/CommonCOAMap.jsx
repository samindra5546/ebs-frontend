import React, { Fragment, useState } from 'react';

import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CreateUpdateCommonCOAMap from '../../components/ota-integration/common-coa-map/CreateUpdateCommonCOAMap';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

// objects
const {
  GET_ALL_MAPPING_API,
  COMMON_COA_MAP_EXPORT_API,
  DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API,
  GetDropdownForAccTypes
} = API;

const { INTEGRATION_TITLE_TXT, COMMON_COA_MAP_TXT, COMMON_COA_MAP_LIST_TXT, COMMON_COA_MAP_CREATE_TXT } = BREADCRUMB_TEXT.otaIntegration;

// table headers
const headings = [
  {
    label: 'GL Code',
    className: 'w-25',
    key: 'accountNo'
  },
  {
    label: 'GL Name',
    className: 'w-25',
    key: 'accName'
  },
  {
    label: 'GL Type',
    className: 'w-25',
    key: 'accType'
  },
  {
    label: 'GL Set For',
    className: 'w-25',
    key: 'particularName'
  }
];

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

const CommonCOAMap = () => {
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

  const { data, isLoading, isError, error, refetch } = useGET(
    GET_ALL_MAPPING_API +
      `IsSupplierWise=false&PageNumber=${
        isSearching ? 1 : page
      }&PageSize=${size}`,
    searchValues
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
    const fileName = 'Common COA Map';
    downloadExcel(COMMON_COA_MAP_EXPORT_API, searchValues, fileName);
  };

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
        activeMenu={COMMON_COA_MAP_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addbtn ? COMMON_COA_MAP_CREATE_TXT : COMMON_COA_MAP_LIST_TXT}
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
              <CreateUpdateCommonCOAMap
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

export default CommonCOAMap;
