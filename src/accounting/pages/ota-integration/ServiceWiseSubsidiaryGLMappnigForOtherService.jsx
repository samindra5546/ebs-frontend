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
import { MdModeEditOutline } from 'react-icons/md';
import { MdDelete } from 'react-icons/md';
import CreateUpdateVoucherWiseParticularMap from './../../components/ota-integration/voucher-wise-particular-map/CreateUpdateVoucherWiseParticularMap';
import CommonTooltip from './../../components/common/CommonTooltip';
import CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService from './../../components/ota-integration/service-wise-subsidiary-gl-mapping-for-other-service/CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService';

// objects
const {
  VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API,
  GET_VOUCHER_WISE_PARTICULAR_MAP_API,
  DROPDOWN_FOR_OPERATIONS_MAP_API,
  DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API,
  DROPDOWN_FOR_VOUCHER_TYPES_MAP_API
} = API;

const { INTEGRATION_TITLE_TXT, SERVICE_WISE_SUBSIDIARY_GL_MAPPING_FOR_OTHER_SERVICE_TXT } = BREADCRUMB_TEXT.otaIntegration;

// table headers
const headings = [
  {
    label: "Operation Name",
    className: "w-10",
    key: "operationName"
  },
  {
    label: "Voucher Type Code",
    className: "w-10 text-end",
    key: "voucherTypeCode"
  },
  {
    label: "Voucher Type Name",
    className: "w-20",
    key: "voucherType"
  },
  {
    label: "Particular Code",
    className: "w-10 text-end",
    key: "voucherParticularCode",
  },
  {
    label: "Particular Name",
    className: "w-20",
    key: "voucherParticularName",
  },
  {
    label: "Dr",
    className: "w-10 text-center",
    key: "isDebit",
    render: (value) => {
      if (value) {
        return (
          <CommonTooltip text={"Debit"}>
            <span className="text-white p-2 rounded">
              ✔️
            </span>
          </CommonTooltip>
        )
      }
    }
  },
  {
    label: "Cr",
    className: "w-10 text-center",
    key: "isDebit",
    render: (value) => {
      if (value === false) {
        return (
          <CommonTooltip text={"Credit"}>
            <span className="text-white p-2 rounded">
              ✔️
            </span>
          </CommonTooltip>
        )
      }
    }
  },
  {
    label: "Supplier Wise Map",
    className: "w-10 text-center",
    key: "isSupplierWise",
    render: (value) => {
      if (value) {
        return ('🟢 Yes')
      } else {
        return ('🟤 No')
      }
    }
  }
];

const ServiceWiseSubsidiaryGLMappnigForOtherService = () => {
  // local states
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(true);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(100);
  const [editItem, setEditItem] = useState({});
  const [title, setTitle] = useState("");
  const [searchValues, setSearchValues] = useState({});

  // hooks
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    GET_VOUCHER_WISE_PARTICULAR_MAP_API +
    `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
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
    const fileName = "Vouche Wise Particular Map";
    downloadExcel(VOUCHER_WISE_PARTICULAR_MAP_EXPORT_API, searchValues, fileName);
  };

  // search fields
  const searchFields = [
    {
      label: "Operation Name",
      name: "OperationId",
      type: "dropdown",
      asyncOptionsUrl: DROPDOWN_FOR_OPERATIONS_MAP_API,
      placeholder: "Select Operation Name",
      dataLabel: "name",
      dataValue: "id",
    },
    {
      label: "Voucher Type",
      name: "VoucherTypeId",
      type: "dropdown",
      asyncOptionsUrl: DROPDOWN_FOR_VOUCHER_TYPES_MAP_API,
      placeholder: "Select Voucher Type",
      dataLabel: "name",
      dataValue: "id",
    },
    {
      label: "Particular Name",
      name: "VoucherParticularId",
      type: "dropdown",
      asyncOptionsUrl: DROPDOWN_FOR_VOUCHER_PARTICULARS_MAP_API,
      placeholder: "Select Particular Name",
      dataLabel: "name",
      dataValue: "id",
    },
    {
      label: "Transaction Type",
      name: "isDebit",
      type: "dropdown",
      options: [
        {
          label: 'Debit',
          value: true,
        },
        {
          label: 'Credit',
          value: false,
        },
      ],
      placeholder: "Select Transaction Type",
      dataLabel: "label",
      dataValue: "value",
    },
    {
      label: "Supplier Map",
      name: "IsSupplierWise",
      type: "dropdown",
      options: [
        {
          label: 'Yes',
          value: true,
        },
        {
          label: 'No',
          value: false,
        },
      ],
      placeholder: "Select Supplier Map",
      dataLabel: "label",
      dataValue: "value",
    },
  ];

  
  // {
  //   label: "GL Code",
  //   name: "accNo",
  //   placeholder: "GL code",
  //   required: true,
  // },
  // {
  //   label: "GL Name",
  //   name: "accParentName",
  //   type: "text",
  //   placeholder: "GL Name",
  //   required: false,
  //   disabled: true,
  // },

  const fieldList = [
    {
      groupName: 'Tour',
      fields: [
        {
          tourPackageCost: [
            {
              label: "Tour Package Cost",
              name: "accParent",
              type: "autocomplete",
              inputDisable: true,
              dataLabel: "accountNo",
              dataValue: "accountNo",
              placeholder: "Enter Tour Package Cost",
              required: true,
            },
          ],
          tourPackageSales: [
            {
              label: "Tour Package Sales",
              name: "accParent",
              type: "autocomplete",
              inputDisable: true,
              dataLabel: "accountNo",
              dataValue: "accountNo",
              placeholder: "Enter Tour Package Sales",
              required: true,
            },
            {
              label: "GL Code",
              name: "accNo",
              placeholder: "GL code",
              required: true,
            },
            {
              label: "GL Name",
              name: "accParentName",
              type: "text",
              placeholder: "GL Name",
              required: false,
              disabled: true,
            },
          ],
          tourPackageSupplierPayable: [
            {
              label: "Tour Package-Supplier Payable",
              name: "accParent",
              type: "autocomplete",
              inputDisable: true,
              dataLabel: "accountNo",
              dataValue: "accountNo",
              placeholder: "Enter Tour Package-Supplier Payable",
              required: true,
            },
            {
              label: "GL Code",
              name: "accNo",
              placeholder: "GL code",
              required: true,
            },
            {
              label: "GL Name",
              name: "accParentName",
              type: "text",
              placeholder: "GL Name",
              required: false,
              disabled: true,
            },
          ],
        }
      ]
    },
    // {
    //   groupName: 'Hajj/Umrah Package',
    //   fields: [
    //     {
    //       servicePurchaseCost: [
    //         {
    //           label: "Service Purchase Cost",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Purchase Cost",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSales: [
    //         {
    //           label: "Service Sales",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Sales",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSupplierPayable: [
    //         {
    //           label: "Service Supplier Payable",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Supplier Payable",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //     }
    //   ]
    // },
    // {
    //   groupName: 'Visa',
    //   fields: [
    //     {
    //       servicePurchaseCost: [
    //         {
    //           label: "Service Purchase Cost",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Purchase Cost",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSales: [
    //         {
    //           label: "Service Sales",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Sales",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSupplierPayable: [
    //         {
    //           label: "Service Supplier Payable",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Supplier Payable",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //     }
    //   ]
    // },
    // {
    //   groupName: 'Meet & Greet',
    //   fields: [
    //     {
    //       servicePurchaseCost: [
    //         {
    //           label: "Service Purchase Cost",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Purchase Cost",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSales: [
    //         {
    //           label: "Service Sales",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Sales",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSupplierPayable: [
    //         {
    //           label: "Service Supplier Payable",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Supplier Payable",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //     }
    //   ]
    // },
    // {
    //   groupName: 'Group Fare',
    //   fields: [
    //     {
    //       servicePurchaseCost: [
    //         {
    //           label: "Service Purchase Cost",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Purchase Cost",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSales: [
    //         {
    //           label: "Service Sales",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Sales",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSupplierPayable: [
    //         {
    //           label: "Service Supplier Payable",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Supplier Payable",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //     }
    //   ]
    // },
    // {
    //   groupName: 'Travel Insurance',
    //   fields: [
    //     {
    //       servicePurchaseCost: [
    //         {
    //           label: "Service Purchase Cost",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Purchase Cost",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSales: [
    //         {
    //           label: "Service Sales",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Sales",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //       serviceSupplierPayable: [
    //         {
    //           label: "Service Supplier Payable",
    //           name: "accParent",
    //           type: "autocomplete",
    //           inputDisable: true,
    //           dataLabel: "accountNo",
    //           dataValue: "accountNo",
    //           placeholder: "Enter Service Supplier Payable",
    //           required: true,
    //         },
    //         {
    //           label: "GL Code",
    //           name: "accNo",
    //           placeholder: "GL code",
    //           required: true,
    //         },
    //         {
    //           label: "GL Name",
    //           name: "accParentName",
    //           type: "text",
    //           placeholder: "GL Name",
    //           required: false,
    //           disabled: true,
    //         },
    //       ],
    //     }
    //   ]
    // }
  ];

  // styles
  const cartTitleStyle = `
  h4.card-title {
    font-size: 18px;
  }
`

  return (
    <Fragment>
      <PageTitle
        motherMenu={INTEGRATION_TITLE_TXT}
        activeMenu={SERVICE_WISE_SUBSIDIARY_GL_MAPPING_FOR_OTHER_SERVICE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <style>{cartTitleStyle}</style>
            <CommonCardHeader
              title={SERVICE_WISE_SUBSIDIARY_GL_MAPPING_FOR_OTHER_SERVICE_TXT}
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
              <CreateOrUpdateServiceWiseSubsidiaryGLMappingForOtherService
                closebtn={handleCloseForm}
                editItem={editItem}
                title={title}
                fieldList={fieldList}
                refetch={refetch}
              />
            )}

            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            {/* <div className="card-body">
              <CommonTable
                // headings={headings}
                data={data?.data}
                isLoading={isLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
              />
            </div> */}
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default ServiceWiseSubsidiaryGLMappnigForOtherService