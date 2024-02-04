import { Fragment, useState } from 'react';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';
import { MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';

import accountingAxiosInstance from '../../utils/accountingAxiosInstance';

import { formatDatewithTime } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CreateVoucherEntry from '../../components/voucher/voucherEntry/CreateVoucherEntry';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import formatDate from '../../utils/formatDate';
import { BsEye } from 'react-icons/bs';
import CreateVoucherReviewPost from '../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { useNavigate } from 'react-router-dom';
import { voucher_edit_route__path, voucher_entry_route__path, voucher_list_item_view_route__path, voucher_list_route__path } from '../../utilities/pathName';

const searchFields = [
  {
    label: 'Transaction Number',
    name: 'TransNo',
    type: 'text',
    placeholder: 'Enter Transaction Number'
  },
  {
    label: 'Transaction Date',
    name: 'TransDate',
    type: 'date',
    placeholder: 'Enter Transaction Date'
  },
  {
    label: 'Clearing  Date',
    name: 'ClearingDate',
    type: 'date',
    placeholder: 'Enter Clearing Date'
  },
  {
    label: 'General Particular',
    name: 'GenParticular',
    type: 'text',
    placeholder: 'Enter GenParticular '
  }
];

const headings = [
  { label: 'TXN No', className: 'w-25', key: 'transNo' },
  {
    label: 'TXN Date',
    className: 'w-25',
    key: 'transDate',
    render: (value) => formatDatewithTime(value)
  },
  {
    label: 'Clearing Date',
    className: 'w-25',
    key: 'clearingDate',
    render: (value) => formatDatewithTime(value)
  },
  { label: 'General Particular', className: 'w-25', key: 'genParticular' }
];

const reviewHeadings = [
  { label: 'TXN No', className: 'w-25', key: 'transNo' },
  {
    label: 'TXN Date',
    className: 'w-25',
    key: 'transDate',
    render: (value) => formatDate(value)
  },
  {
    label: 'Clearing Date',
    className: 'w-25',
    key: 'clearingDate',
    render: (value) => formatDate(value)
  },
  { label: 'General Particular', className: 'w-25', key: 'genParticular' },
  { label: 'Review Comment', className: 'w-25', key: 'reviewComment' }
];

const { VOUCHER_TITLE_TXT, VOUCHER_ENTRY_LIST_TXT } = BREADCRUMB_TEXT.voucher;

export default function VoucherEntryList() {
  const [key, setKey] = useState('unpostedTab');

  const [searchValues, setSearchValues] = useState({});
  const [searchlayout, setSearchLayout] = useState(false);
  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useGET(
    (key === 'unpostedTab'
      ? API.GetAllTransaction
      : key === 'postedTab'
        ? API.GetPostedList
        : API.GetAllReviewTransaction) +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=true&IsUserWise=false&IsClosingYear=false`,
    searchValues
  );

  const alltransaction = API.AllTransactionExport;
  const allreview = API.AllReviewExport;
  const postedexport = API.PostedVoucherExport;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const apiEndpoint =
      key === 'unpostedTab'
        ? alltransaction
        : key === 'postedTab'
          ? postedexport
          : allreview;
    const fileName =
      key === 'unpostedTab'
        ? 'UnpostedData'
        : key === 'postedTab'
          ? 'PostedData'
          : 'ReviewedData';
    const searchValue = {
      ...searchValues,
      IsBranchWise: true,
      IsUserWise: true
    };
    downloadExcel(apiEndpoint, searchValue, fileName);
  };

  function handleAddBtn() {
    navigate(voucher_entry_route__path)
  }

  function editViewHandler(item) {
    if (key === "postedTab") {
      // refetch()
    } else {
      navigate(`${voucher_entry_route__path}/${item?.id}`,
      {state:{id: item?.id ,name: key }})
    }
  }

  const actionIcons = [
    {
      icon:
        key === 'postedTab' ? (
          <BsEye color="white" size={16} />
        ) : (
          <MdModeEditOutline color="white" size={16} />
        ), // Edit icon
      handler: (item) => editViewHandler(item),
      bgColor: 'btn-primary',
      tooltip: 'View'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={VOUCHER_ENTRY_LIST_TXT}
        motherMenu={VOUCHER_TITLE_TXT}
        pageContent={VOUCHER_ENTRY_LIST_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Voucher Entry List'}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
              handleAdd={handleAddBtn}
            />

            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}

            {/* posted-unposted-review--list */}
            <div className="card-body">
              <div>
                <Tabs
                  defaultActiveKey="unpostedTab"
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: 'bold', fontSize: '15px' }}
                  onSelect={(k) => {
                    setKey(k);
                  }}>
                  <Tab eventKey="unpostedTab" title="Unposted List">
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
                  </Tab>
                  <Tab eventKey="postedTab" title="Posted List">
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
                  </Tab>
                  <Tab eventKey="reviewlist" title="Review List">
                    <CommonTable
                      headings={reviewHeadings}
                      data={data?.data}
                      isLoading={isLoading}
                      actionIcons={actionIcons}
                      page={page}
                      setPage={setPage}
                      size={size}
                      setSize={setSize}
                      refetch={refetch}
                    />
                  </Tab>
                </Tabs>
              </div>
            </div>

            <CreateVoucherReviewPost
              voucherInfo={voucherInfo}
              voucherDetails={voucherDetails}
              postData={postData}
              refetch={refetch}
              tabKey={key}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}
