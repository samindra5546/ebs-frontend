import React, { Fragment, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import PageTitle from "../../../flight/components/SharedLayouts/PageTitle";
import CommonInputFields from "../../components/common/CommonInputFields";
import useGET from './../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import CommonTable from './../../components/common/CommonTable';
import { API } from './../../api/endpoints';
import { dateFormatter, formatDatewithMonth } from "$utilities/dateFormatter";
import accountingAxiosInstance from "../../../accounting/utils/accountingAxiosInstance";
import { toast } from 'react-toastify';
import CreateVoucherReviewPost from './../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { BsEye } from 'react-icons/bs';
import { INVALID_TRANSACTION_NUMBER_TEXT } from './../../utils/other-text';
import { ErrorResponseHandler } from './../../utils/error-handler';

// api endpoints
const {
  fiscaldropdownyear, GetSingleFiscalYear, POST_PREPOSTING_YEAR_CLOSING_API, GET_PREPOSTING_TRANSACTION_BY_ID_API, UpdateFiscalYear, PostTransaction, GetAllTransaction
} = API;

function FiscalYearClosing() {
  const [isOpenVoucher, setIsOpenVoucher] = useState(false);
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
  const [transactionId, setTransactionId] = useState(0);
  const [transactionNumbers, setTransactionNumbers] = useState([]);

  const { data: fiscaldata, isLoading: fiscalLoading } = useGET(
    fiscaldropdownyear + '?isActive=true'
  );

  const { data: prePostingTxnData, isLoading: isPrePostingTxnLoading, isError: isPrePostingTxnError } = useGET(
    GET_PREPOSTING_TRANSACTION_BY_ID_API + transactionId,
    {},
    transactionId > 0 ? true : false,
  );

  const { data, isLoading, refetch } = useGET(GetAllTransaction + `PageNumber=${page}&PageSize=${size}&IsBranchWise=false&IsUserWise=false&IsClosingYear=true`, searchValues);

  // to get voucher info posting data
  const fetchPrePostingTrasaction = async (transactionId) => {
    try {
      const txnResponse = await accountingAxiosInstance.get(GET_PREPOSTING_TRANSACTION_BY_ID_API + transactionId)

      const txnNumber = txnResponse?.data?.data?.transNo ?? 0;
      const txnNumberList = [txnNumber];
      const _transactionNumber = txnNumberList.map((txn) => ({
        transNo: txn.toString()
      }))

      const _voucherInfoDetails = txnResponse?.data?.data?.transactionDetailsGlobals?.map((item) => ({
        ...item,
        drAmount: item?.drCrAmount > 0 ? item?.drCrAmount : 0,
        crAmount: item?.drCrAmount < 0 ? Math.abs(item?.drCrAmount) : 0
      }))

      const _voucherInfo = {
        transNo: txnResponse?.data?.data?.transNo,
        transDate: txnResponse?.data?.data?.transDate,
        clearingDate: txnResponse?.data?.data?.clearingDate,
        prePostingTransactionId: txnResponse?.data?.data?.id
      };

      setVoucherInfo(_voucherInfo)
      setVoucherDetails(_voucherInfoDetails)
      setTransactionNumbers(_transactionNumber)
      
      if (Object.keys(txnResponse?.data?.data).length > 0) {
        console.log('dd: ', txnResponse?.data?.data);
        setIsOpenVoucher(true)
      } else {
        setIsOpenVoucher(false);
      }
    } catch (error) {
      toast.error(ErrorResponseHandler(error))
      setIsOpenVoucher(false)
    }
  };

  const {
    handleSubmit,
    control,
    formState: { errors },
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
      toast.error(ErrorResponseHandler(error))
    }

    setFiscalYearName(obj?.name)
    setFiscalYearId(obj?.id);
  };


  const handleYearClose = async () => {
    try {
      const prePostingYearClosingResponse = await accountingAxiosInstance.post(POST_PREPOSTING_YEAR_CLOSING_API + `?financialYearId=${fiscalYearId}`)

      const _transactionId = prePostingYearClosingResponse?.data?.data?.transactionId ?? 0;

      if (_transactionId > 0) {
        fetchPrePostingTrasaction(_transactionId);
      } else {
        toast.error("Invalid trasaction number found!")
      }
    } catch (error) {
      toast.error(ErrorResponseHandler(error))
    }
  }

  const handleConfirmYearClose = async () => {
    if (transactionNumbers?.length > 0) {
      // calling voucher transaction post
      try {
        await accountingAxiosInstance.post(
          PostTransaction, transactionNumbers
        )
        // update fiscal year data
        try {
          const inputData = {
            id: fiscalYearId,
            name: fiscalYearName,
            isEffective: false,
          };

          await accountingAxiosInstance.put(UpdateFiscalYear, inputData);
          refetch();
        } catch (error) {
          toast.error(ErrorResponseHandler(error))
        }
      } catch (error) {
        toast.error(ErrorResponseHandler(error))
      }
    } else {
      toast.error(INVALID_TRANSACTION_NUMBER_TEXT);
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
    fetchPrePostingTrasaction(item?.id)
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

                <div className="col-12 mt-5 border" />

                {/* view review components */}
                {isOpenVoucher && (
                  <Fragment>
                    <div className="col-12 mt-4">
                      <CreateVoucherReviewPost
                        // closebtn={handleCloseForm}
                        voucherInfo={voucherInfo}
                        voucherDetails={voucherDetails}
                        tabKey={'postedTab'}
                      />
                    </div>

                    <div className="col-12 text-center mt-0 pt-0">
                      <button onClick={handleConfirmYearClose} className="btn btn-primary">
                        Confirm Year Close
                      </button>
                    </div>

                    <div className="col-12 mt-5 border" />
                  </Fragment>
                )}

                <div className="col-12 mt-5">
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
