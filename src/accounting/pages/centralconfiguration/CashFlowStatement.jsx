import { Fragment, useEffect, useState, useTransition } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

import { RiCheckboxCircleFill, RiCloseCircleFill } from 'react-icons/ri';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateorUpdateCashFlow } from '../../components/centralconfiguration/cashFlowStatement/create-or-update-cashFlow.component';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const searchFields = [
  {
    label: 'Description',
    name: 'Description',
    type: 'text',
    placeholder: 'Enter Description'
  },

  {
    label: 'Status',
    name: 'Status',
    type: 'dropdown',
    placeholder: 'All',
    required: true,
    options: [
      {
        label: 'Active',
        value: true
      },
      {
        label: 'Inactive',
        value: false
      }
    ],
    dataLabel: 'label',
    dataValue: 'value'
  }
];

const { CONFIG_TITLE_TXT, CASHFLOW_TXT, CASHFLOW_LIST_TXT, CASHFLOW_CREATE_TXT } = BREADCRUMB_TEXT.config;

function CashFlowStatement() {
  const [editData, setEditData] = useState(null);
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [size, setSize] = useState(20);
  // const [edititem, setEditItem] = useState(null)
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [searchValues, setSearchValues] = useState({});

  //heding table
  const headings = [
    { label: 'Description', className: 'w-25', key: 'description' },

    {
      label: 'Status',
      className: 'text-center',
      key: 'dataStatusFlag',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              <span className="text-white p-2 rounded">
                <RiCloseCircleFill className="text-danger fs-2" />
              </span>
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              <span className="text-white  p-2 rounded  ">
                <RiCheckboxCircleFill className="text-success fs-2" />
              </span>
            </CommonTooltip>
          );
        }
      }
    }
  ];

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const cashflow = API.CashFlowExport;
  const handleExport = () => {
    const fileName = 'CashFLowData';
    downloadExcel(cashflow, searchValues, fileName);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
    setEditData(null);
    setTitle('');
  };

  // All Functionality
  const handleAddBtn = () => {
    startTransition(() => {
      setAddBtn(true);
    });
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
  };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all CSF Parent Details
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllCSFParentDetails +
      `PageNumber=${isSearching ? searchPage : page}&PageSize=${size}`,
    { ...searchValues }
  );

  // Edit Parent Details
  const fetchEditData = async (id) => {
    const cfsParentDetailEndpoint = `${API.GetOneCFSParentDetail}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(
        cfsParentDetailEndpoint
      );
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const handleEdit = (item) => {
    fetchEditData(item?.id);
    setAddBtn(true);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
    // let id = item?.id
    // mutate(id)
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    // closebtn()
  };

  // delete Parent Details
  const DeleteCFSParentDetail = API.DeleteOneCFSParentDetail;
  const { mutate: DeleteDetail, isLoading: Loading } = useDelete(
    DeleteCFSParentDetail,
    onSuccess
  );
  // delete Parent Detail
  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteDetail(id);
        }
      });
    }
  };

  //actions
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

  useEffect(() => {
    isSearching ? setPage(1) : setSearchPage(1)
  }, [isSearching, searchValues])

  return (
    <Fragment>
      <PageTitle
        activeMenu={CASHFLOW_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CASHFLOW_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addbtn ? CASHFLOW_CREATE_TXT : CASHFLOW_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseForm}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              // setEdititem={setEditData}
              showfilter
              addbtn={addbtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />

            {addbtn && (
              <CreateorUpdateCashFlow
                closebtn={handleCloseForm}
                editItem={editData}
                title={title}
                refetch={refetch}
              />
            )}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
                setSearchPage={setSearchPage}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={data?.data}
                isLoading={isLoading}
                actionIcons={actionIcons}
                page={isSearching ? searchPage : page}
                setPage={isSearching ? setSearchPage : setPage}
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
}

export default CashFlowStatement;
