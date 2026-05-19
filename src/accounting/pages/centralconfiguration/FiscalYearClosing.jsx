import React, { Fragment, useEffect, useRef, useState } from 'react';
// import DatePicker from 'react-datepicker';
import { useForm } from 'react-hook-form';
import { normalizeDate } from '../../utils/commonFunc';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import CommonInputFields from '../../components/common/CommonInputFields';
import { API } from './../../api/endpoints';
// import CommonTable from './../../components/common/CommonTable';
import useGET from './../../hooks/use-get.hook';
// import { BsEye } from 'react-icons/bs';
import { toast } from 'react-toastify';
import accountingAxiosInstance from '../../../accounting/utils/accountingAxiosInstance';
// import { formatDatewithMonth } from '../../../utilities/dateFormatter';
// import CreateVoucherReviewPost from './../../components/voucher/voucherReview/CreateVoucherReviewPost';
import { ErrorResponseHandler } from './../../utils/error-handler';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import Swal from 'sweetalert2';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
// import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import { useUserContext } from '../../../context/UserProvider';
import { postingKeyTypes } from '../../utils/constants';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import AccPageTitle from '../../components/common/AccPageTitle';
import { Accordion, AccordionHeader, AccordionItem } from 'react-bootstrap';
// import amountFormatter from '../../utils/other-text';
// import CommonTooltip from '../../components/common/CommonTooltip';

// api endpoints
const {
  GetFirstActiveFiscalYear,
  // GetSingleFiscalYear,
  CALC_YEAR_CLOSE,
  GetModuleWiseTransactionByIds,
  CONF_YEAR_CLOSE,
  DELETE_TNX_REV_ENTRY
  // ModuleWiseTransactionReport
} = API;

const { PROCESS_TITLE_TXT, FISCAL_TXT } = BREADCRUMB_TEXT.process;

function decodeUnicodeEscape(str) {
  if (!str) return '';
  try {
    return str.replace(/\\u([0-9a-fA-F]{4})/g, (_m, grp) =>
      String.fromCharCode(parseInt(grp, 16))
    );
  } catch (e) {
    return str;
  }
}

function FiscalYearClosing() {
  const { userData } = useUserContext();
  const { control, setValue } = useForm();

  const {
    hasViewPermission,
    hasPermission: hasPermissionPrePostingForYearClosing
  } = useAccessPermission(AccountingComponentCode.PrePostingForYearClosing);

  const [isOpenVoucher, setIsOpenVoucher] = useState(false);
  const [apiResponse, setApiResponse] = useState([]);

  const fetchInProgressRef = useRef(false);
  const lastFetchedTransactionIdsRef = useRef(null);

  const [fiscalYearId, setFiscalYearId] = useState(0);
  const [transactionIDs, setTransactionIDs] = useState([]);
  const [fiscalYearInfo, setFiscalYearInfo] = useState({});

  const [disableFiscalYearBtn, setDisableFiscalYearBtn] = useState(true);
  const [yearClosingMessage, setYearClosingMessage] = useState('');

  const {
    data: fiscalYearData,
    isLoading,
    refetch: fiscalYearRefetch
  } = useGET(GetFirstActiveFiscalYear);

  const checkForConfirmation = async ({
    title = 'Are you sure!',
    msg = 'You want to proceed? This action is irreversible and cannot be undone. Please confirm to continue.',
    isWarning = false,
    confirmButtonText = 'Yes, proceed'
  } = {}) => {
    const result = await Swal.fire({
      title: title,
      text: msg,
      icon: isWarning ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: confirmButtonText,
      reverseButtons: true
    });
    return result.isConfirmed;
  };

  // to get voucher posting data for  year closing pre posting
  const fetchPrePostingTransaction = async (transactionIds) => {
    if (!transactionIds || transactionIds?.length === 0) return;

    const transactionIdsKey = JSON.stringify(transactionIds);
    if (fetchInProgressRef.current) return;

    if (lastFetchedTransactionIdsRef.current === transactionIdsKey) return;

    fetchInProgressRef.current = true;

    try {
      const txnResponse = await accountingAxiosInstance.post(
        GetModuleWiseTransactionByIds,
        transactionIds
      );

      setApiResponse(txnResponse?.data?.data);
      lastFetchedTransactionIdsRef.current = transactionIdsKey;

      if (Object.keys(txnResponse?.data?.data).length > 0) {
        setIsOpenVoucher(true);
      } else {
        setIsOpenVoucher(false);
      }
    } catch (error) {
      toast.error(ErrorResponseHandler(error));
      setIsOpenVoucher(false);
    } finally {
      fetchInProgressRef.current = false;
    }
  };

  const handlePrePostingCalculations = async () => {
    const confirmation = await checkForConfirmation();

    if (confirmation) {
      try {
        setDisableFiscalYearBtn(true);

        const prePostingYearClosingResponse =
          await accountingAxiosInstance.post(CALC_YEAR_CLOSE, {
            financialYearId: fiscalYearInfo?.financialYearId,
            // transactionIds: fiscalYearInfo?.transactionIds
          });

        const _transactionIds =
          prePostingYearClosingResponse?.data?.data?.moduleWiseTransactionIds ??
          null;

        if (_transactionIds && _transactionIds?.length > 0) {
          await fetchPrePostingTransaction(_transactionIds);

          setTransactionIDs(_transactionIds);
          setYearClosingMessage(
            prePostingYearClosingResponse?.data?.message ?? ''
          );
        } else {
          const noTransactionConfirmation = await checkForConfirmation({
            title: 'No Transaction!',
            msg: `${prePostingYearClosingResponse?.data?.message ?? ''}`,
            isWarning: true,
            confirmButtonText: 'Continue'
          });

          if (noTransactionConfirmation) {
            const resp = await handleConfirmYearClose();
            // Swal.fire({
            //   title: 'Successful!',
            //   text: `Financial Year : ${resp?.data?.data?.name} closed successfully.`,
            //   icon: 'success'
            // });
            // await handleConfirmYearClose();
          } else {
            resetFiscalYearState();
          }
        }
      } catch (error) {
        setDisableFiscalYearBtn(false);
        Swal.fire({
          text: ErrorResponseHandler(error),
          icon: 'error'
        });
      }
    }
  };

  const handleConfirmYearClose = async () => {
    const confirmation = await checkForConfirmation({
      title: 'Fiscal Year Closing!',
      confirmButtonText: 'Close Fiscal Year'
    });
    if (confirmation) {
      try {
        const resp = await accountingAxiosInstance.post(CONF_YEAR_CLOSE, {
          financialYearId: fiscalYearId,
          transactionIds: transactionIDs
        });
        Swal.fire({
          title: 'Successful!',
          text: `Financial Year : ${fiscalYearInfo?.name} closed successfully.`,
          icon: 'success'
        });
        fiscalYearRefetch();
        setIsOpenVoucher(false);
        setYearClosingMessage('');
        setTransactionIDs([]);
        return resp;
      } catch (error) {
        Swal.fire({
          text: ErrorResponseHandler(error),
          icon: 'error'
        });
      }
    } else {
      resetFiscalYearState();
    }
  };

  const resetFiscalYearState = () => {
    setIsOpenVoucher(false);
    setYearClosingMessage('');
    setTransactionIDs([]);
    setDisableFiscalYearBtn(
      !fiscalYearData?.data || fiscalYearData?.data?.isProcessCompleted
    );
  };

  const handleCancelCalculation = async () => {
    // const confirmation = await checkForConfirmation({
    //   title: 'Fiscal Year Closing!',
    //   confirmButtonText: 'Close Fiscal Year'
    // });
    // if (confirmation) {
    try {
      await accountingAxiosInstance.post(DELETE_TNX_REV_ENTRY, {
        financialYearId: fiscalYearId,
        transactionIds: transactionIDs
      });

      notifySuccess('Operation Successful');
      fiscalYearRefetch();
      setIsOpenVoucher(false);
      setYearClosingMessage('');
      setTransactionIDs([]);
    } catch (error) {
      Swal.fire({
        text: ErrorResponseHandler(error),
        icon: 'error'
      });
    }
    // }
  };

  const accountNameNumberMapOnView = new Map([
    [
      postingKeyTypes?.Bank,
      { accNo: 'bankAccountNo', accName: 'bankAccountName' }
    ],
    [
      postingKeyTypes?.Customer,
      { accNo: 'customerCode', accName: 'customerName' }
    ],
    [
      postingKeyTypes?.GL,
      { accNo: 'chartOfAccountNo', accName: 'chartofAccountName' }
    ],
    [
      postingKeyTypes?.Vendor,
      { accNo: 'supplierCode', accName: 'supplierName' }
    ]
  ]);

  useEffect(() => {
    setDisableFiscalYearBtn(
      !fiscalYearData?.data || fiscalYearData?.data?.isProcessCompleted
    );

    setFiscalYearId(fiscalYearData?.data?.id);

    const moduleWiseTransactionIds =
      fiscalYearData?.data?.moduleWiseTransactionIds ?? null;

    setFiscalYearInfo({
      id: fiscalYearData?.data?.id,
      financialYearId: fiscalYearData?.data?.id,
      transactionIds:
        moduleWiseTransactionIds?.length > 0 ? moduleWiseTransactionIds : [],
      name: fiscalYearData?.data?.name,
      fromDate: fiscalYearData?.data?.fromDate,
      toDate: fiscalYearData?.data?.toDate,
      chartofAccountId: fiscalYearData?.data?.chartofAccountId,
      isEffective: fiscalYearData?.data?.isEffective,
      isYearClosing: fiscalYearData?.data?.isProcessCompleted
    });

    setValue('financialYearName', fiscalYearData?.data?.name);
    setValue('fromDate', normalizeDate(fiscalYearData?.data?.fromDate));
    setValue('toDate', normalizeDate(fiscalYearData?.data?.toDate));
    setTransactionIDs(moduleWiseTransactionIds);

    if (
      fiscalYearData?.data?.isProcessCompleted &&
      moduleWiseTransactionIds?.length > 0
    ) {
      fetchPrePostingTransaction(moduleWiseTransactionIds);
    }
  }, [fiscalYearData]);

  return (
    <Fragment>
      <AccPageTitle activeMenu={FISCAL_TXT} motherMenu={PROCESS_TITLE_TXT} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">{FISCAL_TXT}</h4>
            </div>

            <div className="card-body border-1">
              <div className="row">
                <div className="col-lg-6 col-xl-6">
                  <CommonInputFields
                    label="Financial Year Name"
                    name={'financialYearName'}
                    type={'text'}
                    control={control}
                    floatingLabel
                    disabled
                  />
                </div>

                <div className="col-lg-6 col-xl-3">
                  <CommonInputFields
                    label="Start Date"
                    name={'fromDate'}
                    type={'datePicker'}
                    control={control}
                    floatingLabel
                    readOnly
                  />
                </div>

                <div className="col-lg-6 col-xl-3">
                  <CommonInputFields
                    label="End Date"
                    name={'toDate'}
                    type={'datePicker'}
                    control={control}
                    floatingLabel
                    readOnly
                  />
                </div>

                {/* year closing button */}
                {hasPermissionPrePostingForYearClosing && (
                  <div className="col-12 text-center mt-3">
                    <button
                      disabled={disableFiscalYearBtn}
                      className="btn btn-secondary"
                      onClick={handlePrePostingCalculations}>
                      Calculate Year Closing Balance
                    </button>
                  </div>
                )}

                <div className="col-12 mt-5 border" />

                {yearClosingMessage && (
                  <>
                    <div className="p-3 mt-5 col-12">
                      <p
                        style={{
                          border: '1px solid var(--primary)',
                          borderRadius: '.625rem'
                        }}
                        className="p-3 text-center fs-4 text-danger">
                        {yearClosingMessage}
                      </p>
                    </div>
                  </>
                )}

                {isOpenVoucher && (
                  <Fragment>
                    <div className="col-12 mt-4">
                      {apiResponse?.length > 0 &&
                        apiResponse?.map((voucher) => (
                          <Accordion
                            className="mb-3"
                            key={voucher?.documentNumber}
                            defaultActiveKey={
                              apiResponse?.length === 1 ? '0' : null
                            }>
                            <AccordionItem
                              eventKey="0"
                              style={{
                                marginBottom: 0,
                                paddingBottom: 0
                              }}>
                              <AccordionHeader
                                style={{
                                  lineHeight: '0.8'
                                }}>
                                <span className="fw-bold">
                                  {`${voucher?.currencyInformationCode ?? ''} - ${voucher?.documentNumber ?? ''} -  ${decodeUnicodeEscape(
                                    voucher?.currencyInformationSymbol ?? ''
                                  )}`}
                                </span>
                              </AccordionHeader>
                              <Accordion.Body>
                                <ViewPostedUnPostedInvoiceDetails
                                  cModuleWiseTransactionDetails={
                                    voucher?.moduleWiseTransactionDetails
                                  }
                                  voucherInfo={{
                                    ...voucher,
                                    entryUser: voucher?.entryBy,
                                    postingUser: voucher?.postingBy,
                                    postingDate: voucher?.postedDate,
                                    voucherType: voucher?.voucherCategory,
                                    transNo: voucher?.documentNumber,
                                    voucherCategory:
                                      voucher?.voucherCategoryName,
                                    totalDrCrAmount: voucher?.total
                                  }}
                                  voucherDetails={
                                    voucher?.moduleWiseTransactionDetails?.map(
                                      (item) => ({
                                        ...item,
                                        accNo:
                                          item[
                                            accountNameNumberMapOnView?.get(
                                              item?.postingKeyType
                                            )?.accNo
                                          ],
                                        accName:
                                          item[
                                            accountNameNumberMapOnView?.get(
                                              item?.postingKeyType
                                            )?.accName
                                          ],
                                        drAmount:
                                          item?.drCrAmount > 0
                                            ? item?.drCrAmount
                                            : 0,
                                        crAmount:
                                          item?.drCrAmount < 0
                                            ? Math.abs(item?.drCrAmount)
                                            : 0
                                      })
                                    ) ?? []
                                  }
                                  refetch={() => null}
                                  tabKey={null}
                                  createById={voucher?.createdBy}
                                  userData={userData}
                                  attachmentFiles={voucher?.voucherAttachments}
                                  closebtn={() => null}
                                />
                              </Accordion.Body>
                            </AccordionItem>
                          </Accordion>
                        ))}
                    </div>

                    <div className="d-flex gap-3 col-12 text-center mt-4 pt-0 justify-content-end">
                      <button
                        onClick={handleCancelCalculation}
                        className="btn btn-danger"
                        disabled={isLoading}>
                        Cancel Calculation
                      </button>

                      <button
                        onClick={handleConfirmYearClose}
                        className="btn btn-success"
                        disabled={isLoading}>
                        Confirm Year Close
                      </button>
                    </div>
                  </Fragment>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

const PeriodicalProcess = {
  YearEnd: 1,
  Reopen: 2
};

export default FiscalYearClosing;
