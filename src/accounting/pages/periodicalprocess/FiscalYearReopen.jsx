import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { API } from '../../api/endpoints';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { useUserContext } from '../../../context/UserProvider';
import useAccessPermission from '../../hooks/useAccessPermission';
import useGET from '../../hooks/use-get.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import CommonInputFields from '../../components/common/CommonInputFields';
import ViewPostedUnPostedInvoiceDetails from '../../components/invoice/ViewPostedUnPostedInvoiceDetails';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { accountNameNumberMapOnView } from '../../utils/constants';
import { ErrorResponseHandler } from '../../utils/error-handler';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { normalizeDate } from '../../utils/commonFunc';
import AccPageTitle from '../../components/common/AccPageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';

// api endpoints
const {
  FinancialYearForReopen,
  // GetSingleFiscalYear,
  CALC_YEAR_REOPEN,
  GetModuleWiseTransactionByIds,
  CONF_YEAR_REOPEN,
  DELETE_TNX_REV_ENTRY
  // ModuleWiseTransactionReport
} = API;

const { PROCESS_TITLE_TXT, FISCAL_TXT_REOPEN } = BREADCRUMB_TEXT.process;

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

function FiscalYearReopen() {
  const { userData } = useUserContext();
  const { control, setValue } = useForm();

  const {
    hasViewPermission,
    hasPermission: hasPermissionPrePostingForYearClosing
  } = useAccessPermission(AccountingComponentCode.PrePostingForYearClosing);

  const {
    data: fiscalYearData,
    isLoading,
    refetch: fiscalYearRefetch
  } = useGET(FinancialYearForReopen);

  const [isOpenVoucher, setIsOpenVoucher] = useState(false);
  const [apiResponse, setApiResponse] = useState({});

  const fetchInProgressRef = useRef(false);
  const lastFetchedTransactionIdsRef = useRef(null);

  const [fiscalYearId, setFiscalYearId] = useState(null);
  const [transactionIDs, setTransactionIDs] = useState([]);
  const [fiscalYearInfo, setFiscalYearInfo] = useState({});

  const [disableFiscalYearBtn, setDisableFiscalYearBtn] = useState(true);
  const [yearClosingMessage, setYearClosingMessage] = useState('');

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

  // to get voucher info posting data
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

      if (Object.keys(txnResponse?.data?.data).length > 0)
        setIsOpenVoucher(true);
      else setIsOpenVoucher(false);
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
          await accountingAxiosInstance.post(CALC_YEAR_REOPEN, {
            financialYearId: fiscalYearData?.data?.id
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
            const resp = await handleConfirmYearOpen();
            // Swal.fire({
            //   title: 'Successful!',
            //   text: `Financial Year : ${resp?.data?.data?.name} opening successfully.`,
            //   icon: 'success'
            // });
          } else {
            resetFiscalYearState(); // reset page state if user cancels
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

  const resetFiscalYearState = () => {
    setIsOpenVoucher(false);
    setYearClosingMessage('');
    setTransactionIDs([]);
    setDisableFiscalYearBtn(
      !fiscalYearData?.data || fiscalYearData?.data?.isProcessCompleted
    );
  };

  const handleConfirmYearOpen = async () => {
    const confirmation = await checkForConfirmation({
      title: 'Fiscal Year Re-Opening!',
      confirmButtonText: 'Reopen Fiscal Year'
    });
    if (confirmation) {
      try {
        const resp = await accountingAxiosInstance.post(CONF_YEAR_REOPEN, {
          financialYearId: fiscalYearId,
          transactionIds: transactionIDs
        });

        Swal.fire({
          title: 'Successful!',
          text: `Financial Year : ${fiscalYearInfo?.name} re-opened successfully.`,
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
    } 
    
    // else {
    //   resetFiscalYearState();
    // }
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
        transactionIds: transactionIDs,
        priodicalProcessType: PeriodicalProcess.Reopen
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

  useEffect(() => {
    setDisableFiscalYearBtn(
      !fiscalYearData?.data || fiscalYearData?.data?.isProcessCompleted
    );

    setFiscalYearId(fiscalYearData?.data?.id);

    const moduleWiseTransactionIds =
      fiscalYearData?.data?.moduleWiseTransactionIds ?? null;

    setFiscalYearInfo({
      id: fiscalYearData?.data?.id,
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
    )
      fetchPrePostingTransaction(moduleWiseTransactionIds);
  }, [fiscalYearData]);

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={FISCAL_TXT_REOPEN}
        motherMenu={PROCESS_TITLE_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header" style={{ borderRadius: '0.625rem' }}>
              <h4 className="card-title">{FISCAL_TXT_REOPEN}</h4>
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
                      Calculate Year Reopen Balance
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
                              <AccordionBody>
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
                                  createById={apiResponse?.createdBy}
                                  userData={userData}
                                  attachmentFiles={
                                    apiResponse?.voucherAttachments
                                  }
                                  closebtn={() => null}
                                />
                              </AccordionBody>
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
                        onClick={handleConfirmYearOpen}
                        className="btn btn-success"
                        disabled={isLoading}>
                        Confirm Year Open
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

export default FiscalYearReopen;
