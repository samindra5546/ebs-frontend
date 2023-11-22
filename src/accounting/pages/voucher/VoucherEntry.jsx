import { Fragment, useState } from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import { MdModeEditOutline } from "react-icons/md";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";

import accountingAxiosInstance from "../../utils/accountingAxiosInstance";

import { formatDatewithTime } from "../../../utilities/dateFormatter";
import { API } from "../../api/endpoints";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonFilterFields from "../../components/common/CommonFilterFields";
import CommonTable from "../../components/common/CommonTable";
import CreateVoucherEntry from "../../components/voucher/voucherEntry/CreateVoucherEntry";
import useExcelDownload from "../../hooks/use-download-excel";
import useGET from "../../hooks/use-get.hook";
import { BREADCRUMB_TEXT } from "../../utils/breadcrumbText";
import formatDate from "../../utils/formatDate";
import { BsEye } from "react-icons/bs";
import CreateVoucherReviewPost from "../../components/voucher/voucherReview/CreateVoucherReviewPost";

const searchFields = [
  {
    label: "Transaction Number",
    name: "TransNo",
    type: "text",
    placeholder: "Enter Transaction Number",
  },
  {
    label: "Transaction Date",
    name: "TransDate",
    type: "date",
    placeholder: "Enter Transaction Date",
  },
  {
    label: "Clearing  Date",
    name: "ClearingDate",
    type: "date",
    placeholder: "Enter Clearing Date",
  },
  {
    label: "General Particular",
    name: "GenParticular",
    type: "text",
    placeholder: "Enter GenParticular ",
  },
];

const headings = [
  { label: "TXN No", className: "w-25", key: "transNo" },
  {
    label: "TXN Date",
    className: "w-25",
    key: "transDate",
    render: (value) => formatDatewithTime(value),
  },
  {
    label: "Clearing Date",
    className: "w-25",
    key: "clearingDate",
    render: (value) => formatDatewithTime(value),
  },
  { label: "General Particular", className: "w-25", key: "genParticular" },
];

const reviewHeadings = [
  { label: "TXN No", className: "w-25", key: "transNo" },
  {
    label: "TXN Date",
    className: "w-25",
    key: "transDate",
    render: (value) => formatDate(value),
  },
  {
    label: "Clearing Date",
    className: "w-25",
    key: "clearingDate",
    render: (value) => formatDate(value),
  },
  { label: "General Particular", className: "w-25", key: "genParticular" },
  { label: "Review Comment", className: "w-25", key: "reviewComment" },
];

const { VOUCHER_TITLE_TXT, VOUCHER_ENTRY_TXT } = BREADCRUMB_TEXT.voucher;

function VoucherEntry() {
  const [key, setKey] = useState("unpostedTab");

  const [searchValues, setSearchValues] = useState({});
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [editData, setEditData] = useState({});
  const [postData, setPostDate] = useState([]);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [voucherInfo, setVoucherInfo] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const { data, isLoading, isError, error, refetch } = useGET(
    (key === "unpostedTab"
      ? API.GetAllTransaction
      : key === "postedTab"
      ? API.GetPostedList
      : API.GetAllReviewTransaction) +
      `PageNumber=${page}&PageSize=${size}&IsBranchWise=true&IsUserWise=true`,
    searchValues,
  );

  const alltransaction = API.AllTransactionExport;
  const allreview = API.AllReviewExport;
  const postedexport = API.PostedVoucherExport;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const apiEndpoint =
      key === "unpostedTab"
        ? alltransaction
        : key === "postedTab"
        ? postedexport
        : allreview;
    const fileName =
      key === "unpostedTab"
        ? "UnpostedData"
        : key === "postedTab"
        ? "PostedData"
        : "ReviewedData";
    const searchValue = {
      ...searchValues,
      IsBranchWise: true,
      IsUserWise: true,
    };
    downloadExcel(apiEndpoint, searchValue, fileName);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData({});
  };

  const handleCloseForm = () => {
    console.log("CLOSE ");
    setAddBtn(false);
    setEditData(null);
  };

  const fetchEditData = async (apiendpoint) => {
    // const path = `${API.GetPrePostingTransactionById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(apiendpoint);
      
      if (key === "postedTab") {
        setVoucherDetails(
          response?.data?.data?.transactionDetails?.map((item) => ({
            ...item,
            drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0,
          })),
        );
        setVoucherInfo({
          transNo: response?.data?.data?.transNo,
          transDate: response?.data?.data?.transDate,
          clearingDate: response?.data?.data?.clearingDate,
          prePostingTransactionId: response?.data?.data?.id,
        });
      } else {
        setEditData(response?.data?.data);
      }

      
    } catch (error) {
      throw new Error("Error fetching data from API");
    }
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    if (key === "postedTab") {
      const apiendpoint = `${API.GetPostedTransactionById}/${item?.id}`;
      fetchEditData(apiendpoint);
    } else {
      const apiendpoint = `${API.GetPrePostingTransactionById}/${item?.id}`;
      fetchEditData(apiendpoint);
    }
  };

  const actionIcons = [
    {
      icon:
        key === "postedTab" ? (
          <BsEye color="white" size={16} />
        ) : (
          <MdModeEditOutline color="white" size={16} />
        ), // Edit icon
      handler: handleEdit,
      bgColor: "btn-primary",
      tooltip: "Edit",
    },
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={VOUCHER_ENTRY_TXT}
        motherMenu={VOUCHER_TITLE_TXT}
        pageContent={VOUCHER_ENTRY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={"Voucher Entry List"}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              addbtn={addbtn}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
            />
            {addbtn === true &&
              (key === "postedTab" ? (
                <CreateVoucherReviewPost
                  closebtn={handleCloseForm}
                  voucherInfo={voucherInfo}
                  voucherDetails={voucherDetails}
                  postData={postData}
                  refetch={refetch}
                  tabKey={key}
                />
              ) : (
                <CreateVoucherEntry
                  closebtn={handleCloseForm}
                  editItem={editData}
                  refetch={refetch}
                />
              ))}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
              />
            )}
            <div className="card-body">
              <div>
                <Tabs
                  defaultActiveKey="unpostedTab"
                  id="uncontrolled-tab-example"
                  className="mb-3"
                  style={{ fontWeight: "bold", fontSize: "15px" }}
                  onSelect={(k) => {
                    setKey(k)
                    setAddBtn(false) 
                    setEditData(null)
                    
                  }}
                >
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
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default VoucherEntry;
