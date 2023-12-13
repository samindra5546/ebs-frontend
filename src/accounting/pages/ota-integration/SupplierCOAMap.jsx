import React, { Fragment, useState } from 'react'

import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '$flight/components/SharedLayouts/PageTitle';
import useExcelDownload from '../../hooks/use-download-excel';
import { API } from '../../api/endpoints';
import useIsSearching from '../../hooks/useIsSearching';
import useGET from '../../hooks/use-get.hook';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CreateUpdateSupplierCOAMap from '../../components/ota-integration/supplier-coa-map/CreateUpdateSupplierCOAMap';

// objects
const supplierCOAMapExportApi = API.SupplierCOAMapExport;

const { INTEGRATION_TITLE_TXT, SUPPLIER_COA_MAP_TXT } = BREADCRUMB_TEXT.otaIntegration;

// table headers
const headings = [
  {
    label: "GL Code",
    className: "w-25",
    key: ""
  },
  {
    label: "GL Name",
    className: "w-25",
    key: ""
  },
  {
    label: "GL Type",
    className: "w-10",
    key: "",
  },
  {
    label: "Parent GL",
    className: "w-10",
    key: "",
  },
  {
    label: "GL Set For",
    className: "w-25",
    key: "",
  },
  {
    label: "Supplier Name",
    className: "w-25",
    key: "",
  }
];

// search fields
const searchFields = [
  {
    label: "GL Code",
    name: "",
    type: "text",
    placeholder: "Enter GL Code",
  },
  {
    label: "GL Name",
    name: "",
    type: "text",
    placeholder: "Enter GL Name",
  },
  {
    label: "GL Type",
    name: "",
    type: "text",
    placeholder: "Enter GL Type",
  },
  {
    label: "Parent GL",
    name: "",
    type: "text",
    placeholder: "Enter GL Type",
  },
  {
    label: "Gl Set For",
    name: "",
    type: "text",
    placeholder: "Enter GL Set For",
  },
  {
    label: "Supplier Name",
    name: "",
    type: "text",
    placeholder: "Enter GL Set For",
  },
];

const SupplierCOAMap = () => {
  // local states
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState({});
  const [title, setTitle] = useState("");
  const [searchValues, setSearchValues] = useState({});

  // hooks
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallCurrencyRate +
    `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    {
      ...searchValues,
    },
  );

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  // functions
  const handleAddBtn = () => setAddBtn(true);

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditItem("");
    setTitle("");
  };

  const handleCloseForm = () => setAddBtn(false);

  const handleExport = () => {
    const fileName = "Supplier COA Map";
    downloadExcel(supplierCOAMapExportApi, searchValues, fileName);
  };

  return (
    <Fragment>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={SUPPLIER_COA_MAP_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={SUPPLIER_COA_MAP_TXT}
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
              <CreateUpdateSupplierCOAMap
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
                // actionIcons={actionIcons}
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
  )
}

export default SupplierCOAMap