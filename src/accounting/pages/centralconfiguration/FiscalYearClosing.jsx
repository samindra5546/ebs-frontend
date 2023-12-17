import React, { Fragment, useState } from "react";
import { Form, Badge } from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CommonCardHeader from "../../components/common/CommonCardHeader";
import CommonInputFields from "../../components/common/CommonInputFields";
import useGET from './../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import CommonTable from './../../components/common/CommonTable';
import { API } from './../../api/endpoints';
import { dateFormatter, formatDatewithMonth, formatDatewithTime } from "$utilities/dateFormatter";
import { moment } from 'moment/moment';
import accountingAxiosInstance from "../../../accounting/utils/accountingAxiosInstance";
import { toast } from 'react-toastify';
import CreateVoucherReviewPost from './../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { BsEye } from 'react-icons/bs';


// api endpoints
const { fiscaldropdownyear, GetSingleFiscalYear, POST_PREPOSTING_YEAR_CLOSING_API, GET_PREPOSTING_TRANSACTION_BY_ID_API, UpdateFiscalYear, PostTransaction,GetAllTransaction } = API;

function FiscalYearClosing() {
  const [isOpenVoucherPost, setIsOpenVoucherPost] = useState(true);
  const [voucherInfo, setVoucherInfo] = useState({
    transNo: "",
    transDate: "",
    clearingDate: "",
    prePostingTransactionId: ""
  });
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [voucherDetails, setVoucherDetails] = useState([]);
  const [fiscalYearId, setFiscalYearId] = useState(0);
  const [fiscalYearName, setFiscalYearName] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [disableYearCloseBtn, setDisableYearCloseBtn] = useState(true);
  const [isChecked, setIsChecked] = useState(false);
  const [year, setFiscalYear] = useState(null);
  const [transactionId, setTransactionId] = useState(0);
  const [transactionNumbers, setTransactionNumbers] = useState([]);
  const [postData, setPostData] = useState([]);

  const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
    fiscaldropdownyear + '?isActive=true'
  );

  const { data: prePostingTxnData, isLoading: isPrePostingTxnLoading, isError: isPrePostingTxnError } = useGET(
    GET_PREPOSTING_TRANSACTION_BY_ID_API + transactionId,
    {},
    transactionId > 0 ? true : false,
  );

  const { data, isLoading, refetch } = useGET(GetAllTransaction + `PageNumber=${page}&PageSize=${size}&IsBranchWise=false&IsUserWise=false&IsClosingYear=true`, searchValues)

  const {
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    setError,
    clearErrors,
    reset
  } = useForm();

  const handleSelectChange = async (obj) => {
    if (!obj) {
      setDisableYearCloseBtn(true)
      setFiscalYearId(null)
      setFiscalYearName("")
      setStartDate(null);
      setEndDate(null);
      return;
    }

    try {
      const singleFiscalYearResponse = await accountingAxiosInstance.get(GetSingleFiscalYear + obj?.id);

      const { data } = singleFiscalYearResponse?.data ?? [];

      if (data?.fromDate && data?.toDate && obj?.id) {
        setDisableYearCloseBtn(false)
      } else {
        setDisableYearCloseBtn(true);
      }

      const _startDate = new Date(data?.fromDate);
      const _endDate = new Date(data?.toDate);

      setStartDate(_startDate);
      setEndDate(_endDate);
    } catch (error) {
      setStartDate(null)
      setEndDate(null)
      setDisableYearCloseBtn(true);

      toast.error(error?.response?.data?.message ?? 'Something went wrong, please wait try again')
    }

    setFiscalYearName(obj?.name)
    setFiscalYearId(obj?.id);
  };


  const handleYearClose = async () => {
    try {
      const prePostingYearClosingResponse = await accountingAxiosInstance.post(POST_PREPOSTING_YEAR_CLOSING_API + `?financialYearId=${fiscalYearId}`)

      const _transactionId = prePostingYearClosingResponse?.data?.data?.transactionId ?? 0;

      if (_transactionId > 0) {
        try {
          const txnReponse = await accountingAxiosInstance.get(GET_PREPOSTING_TRANSACTION_BY_ID_API + _transactionId)

          const txnNumber = txnReponse?.data?.data?.transNo ?? 0;
          const txnNumberList = [txnNumber];
          const _transactionNumber = txnNumberList.map((txn) => {
            return {
              transNo: txn.toString()
            }
          })

          const _voucherInfoDetails = txnReponse?.data?.data?.transactionDetailsGlobals?.map((item) => ({
            ...item,
            drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
            crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
          }))

          const _voucherInfo = {
            transNo: txnReponse?.data?.data?.transNo,
            transDate: txnReponse?.data?.data?.transDate,
            clearingDate: txnReponse?.data?.data?.clearingDate,
            prePostingTransactionId: txnReponse?.data?.data?.id
          };

          setVoucherInfo(_voucherInfo)
          setVoucherDetails(_voucherInfoDetails)
          setTransactionNumbers(_transactionNumber)
        } catch (error) {
          toast.error(error?.response?.data?.message ?? 'Something went wrong, please wait try again')
        }
      }

    } catch (error) {
      console.log('error: ', error);
      toast.error(error?.response?.data?.message ?? 'Something went wrong, please wait try again')
    }

  }

  const handleConfirmYearClose = async () => {
    if (transactionNumbers?.length > 0) {
      // calling voucher transaction post

      try {
        const postVoucherTranRes = await accountingAxiosInstance.post(
          PostTransaction, transactionNumbers
        )

        console.log("postVoucherTranRes: ", postVoucherTranRes);

        // update fiscal year data
        const inputData = {
          id: fiscalYearId,
          name: fiscalYearName,
          isEffective: false,
        };

        try {
          const fiscalYearUpdateResponse = await accountingAxiosInstance.put(UpdateFiscalYear, inputData);

          console.log('fiscalYearUpdateResponse: ', fiscalYearUpdateResponse);
        } catch (error) {
          toast.error(error?.response?.data?.message ?? "Something went wrong, please wait try again")
        }
      } catch (error) {
        toast.error(error?.response?.data?.message ?? "Something went wrong, please wait try again")
      }
    } else {
      toast.error("Transaction Number is not valid.");
    }

  }

  // table heading
  const headings = [
    { label: 'TXN No', className: 'w-25', key: 'transNo' },
    {
      label: 'TXN Date',
      className: 'w-25',
      key: 'transDate',
      render: (value) => formatDatewithMonth(value)
    },
    {
      label: 'Value Date',
      className: 'w-25',
      key: 'clearingDate',
      render: (value) => formatDatewithMonth(value)
    },
    { label: 'General Particular', className: 'w-25', key: 'genParticular' }
  ];

  const handleView = async (item) => {  
    try {
      const txnReponse = await accountingAxiosInstance.get(GET_PREPOSTING_TRANSACTION_BY_ID_API + item?.id)

      const txnNumber = txnReponse?.data?.data?.transNo ?? 0;
      const txnNumberList = [txnNumber];
      const _transactionNumber = txnNumberList.map((txn) => {
        return {
          transNo: txn.toString()
        }
      })

      const _voucherInfoDetails = txnReponse?.data?.data?.transactionDetailsGlobals?.map((item) => ({
        ...item,
        drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
        crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
      }))

      const _voucherInfo = {
        transNo: txnReponse?.data?.data?.transNo,
        transDate: txnReponse?.data?.data?.transDate,
        clearingDate: txnReponse?.data?.data?.clearingDate,
        prePostingTransactionId: txnReponse?.data?.data?.id
      };

      setVoucherInfo(_voucherInfo)
      setVoucherDetails(_voucherInfoDetails)
      setTransactionNumbers(_transactionNumber)
    } catch (error) {
      toast.error(error?.response?.data?.message ?? 'Something went wrong, please wait try again')
    }
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'view'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Fiscal Year Closing"
        motherMenu="Periodical Process"
      />

      <div className="row">
        <div className="ool-lg-12">
          <div className="card">

            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">Fiscal Year Closing</h4>
            </div>

            <div className="card-body border-1">
              <div className="row">
                {/* fiscal year dropdown */}
                <div className="col-lg-6 col-xl-6">
                  <CommonInputFields
                    label="Financial Year Name"
                    name={'financialYearName'}
                    placeholder="Select Financial Year Name"
                    required={true}
                    dataLabel="name"
                    dataValue="id"
                    options={fiscaldata && fiscaldata?.data}
                    type={'dropdown'}
                    control={control}
                    errors={errors}
                    getSelectedValue={handleSelectChange}
                  />
                </div>

                {/* start date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex w-100 align-items-start">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        Start date
                        <span className="text-danger"> *</span>
                      </span>
                    </div>
                    <DatePicker
                      selected={startDate}
                      disabled={true}
                      onChange={(date) => setStartDate(dateFormatter(date))}
                      selectsStart
                      startDate={startDate}
                      className="form-control input-datepicker cursor-pointer"
                      placeholderText="DD-MM-YYYY"
                    />
                  </div>
                </div>

                {/* end date field */}
                <div className="col-lg-6 col-xl-3">
                  <div className="d-flex align-items-start w-100">
                    <div className="d-flex align-items-center w-50">
                      <span style={{ fontSize: '14px' }}>
                        End date
                        <span className="text-danger"> *</span>
                      </span>
                    </div>
                    <DatePicker
                      selected={endDate}
                      disabled={true}
                      onChange={(date) => setStartDate(date)}
                      selectsStart
                      startDate={endDate}
                      className="form-control input-datepicker cursor-pointer"
                      placeholderText="DD-MM-YYYY"
                    />
                  </div>
                </div>

                {/* year closing button */}
                <div className="col-12 text-center mt-3">
                  <button disabled={disableYearCloseBtn} className="btn btn-secondary" onClick={handleYearClose}>
                    Calculate Year Closing Balance
                  </button>
                </div>

                {/* view review components */}
                <div className="col-12 mt-4">
                  <CreateVoucherReviewPost
                    // closebtn={handleCloseForm}
                    voucherInfo={voucherInfo}
                    voucherDetails={voucherDetails}
                    // postData={postData}
                    // refetch={refetch}
                    tabKey={'postedTab'}
                  />
                </div>
                {/* confirm year closing button */}
                <div className="col-12 text-center mt-3">
                  <button onClick={handleConfirmYearClose} className="btn btn-primary" disabled={disableYearCloseBtn}>
                    Confirm Year Close
                  </button>
                </div>

                <div className="col-12 mt-3">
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
        </div>
      </div>
    </Fragment>
  );
}

export default FiscalYearClosing;
