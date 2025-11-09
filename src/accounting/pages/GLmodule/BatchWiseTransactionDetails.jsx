import React from 'react';
import PreviewInvoiceAttachments from '../../components/invoice/PreviewInvoiceAttachments';
import InvoiceCommonDetails from '../../components/invoice/InvoiceCommonDetails';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import transactionPDFMaker from '../../components/pdf/transactionPDFMaker';
import useGET from '../../hooks/use-get.hook';
import { orderTransactionDataWithSorting } from '../ota-integration/VoucherTypeParticularMapCreate';
import AccPageTitle from '../../components/common/AccPageTitle';
import { useLocation, useNavigate } from 'react-router-dom';
import { API } from '../../api/endpoints';
import NoData from '../../components/common/NoData';
import '../../components/GLmodule/Helpers365/__common_styles_365.css';
import { Button, Col, Row } from 'react-bootstrap';
import { checkForConfirmation } from '../../utils/other-text';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { toast } from 'react-toastify';
import usePost from '../../hooks/use-post.hook';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import { Label } from '../../components/common/CommonInputFields';

const BatchWiseTransactionDetails = () => {
  const { pathname, state } = useLocation();

  const navigate = useNavigate();
  const selectedBatch = pathname.split('/').filter(Boolean)[1] || '';

  const {
    data: batchWiseData,
    isLoading: transactionDataLoading,
    refetch
  } = useGET(
    `${API.GetTransactionReport}?batchCode=${selectedBatch}`,
    { ignoreYearClose: false },
    !!selectedBatch
  );
  //   const vouchersInThisBatch = [];
  const vouchersInThisBatch = batchWiseData?.data?.data;

  console.log(vouchersInThisBatch);

  //   const voucherDetails = sortedTransactionTableData?.map((details) => ({
  //     ...details,
  //     indicator: `${
  //       details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName]
  //     } (${details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo]})`,
  //     accNo: details?.chartOfAccountNo,
  //     // details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo],
  //     accName: details?.chartofAccountName,
  //     // details[
  //     //   accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName
  //     // ],
  //     drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
  //     crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
  //   }));

  //   const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
  //     voucherDetails,
  //     totalDrCrAmount: total,
  //     transNo: documentNumber,
  //     transDate,
  //     genParticular,
  //     entryUser: entryBy,
  //     entryDate,
  //     postingBy,
  //     postingDate: postedDate,
  //     // prePostingTransactionId: prePostingTrnsactionId,
  //     // transactionMasterId,
  //     postingStatus,
  //     voucherCategory: voucherCategoryName
  //   });

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate } = usePost(API.PostTransaction, onSuccess);

  const handlePostTransaction = async (transNo) => {
    if (!transNo) {
      toast.error('Invalid Transaction!');
      return;
    }

    const confirmation = await checkForConfirmation({
      msg: 'Do you really want to post this Voucher?',
      isWarning: true
    });
    if (confirmation) mutate([{ transNo: transNo?.trim()?.toString() }]);
  };

  const handleBackNavigation = () => {
    navigate('/voucher-365-list', { state: { ...state } });
  };

  const { mutate: handleBulkDelete, isLoading: bulkDeleteLoading } = usePost(
    API.BulkDelete,
    onSuccess,
    errorMessageHandler
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation({
        text: 'You want to permanently delete this voucher? This action cannot be undone'
      }).then((result) => {
        if (result.isConfirmed) handleBulkDelete([id]);
      });
    }
  };

  const batchFieldsKeys = [
    {
      label: 'Batch Number',
      name: 'batchCode'
    },
    {
      label: 'Reference',
      name: 'batchReference'
    },
    {
      label: 'Grand Total',
      name: 'batchAmount',
      align: 'right'
    }
  ];

  return (
    <div>
      <AccPageTitle
        activeMenu={'Batch Wise Voucher Details'}
        motherMenu={'Voucher'}
        isBack={true}
        isBackCallback={handleBackNavigation}
      />

      <div>
        {/* <div className="d-flex justify-content-end my-3 mx-4 gap-2">
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className={`btn btn-primary shadow sharp me-1`}
            disabled={isLoading}>
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>

        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, 'Transaction Details')}
            className={`btn btn-success shadow sharp me-1`}
            disabled={isLoading}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div> */}

        <div className="tiles-card p-3">
          <Row className="g-3">
            {batchFieldsKeys?.map((field) => (
              <Col
                key={field?.label}
                xs={12}
                sm={12}
                md={6}
                lg={4}
                xl={4}
                title={field?.name}>
                <h4
                  style={{
                    textAlign: field?.align
                  }}>
                  {field?.label}
                </h4>
                <strong
                  style={{
                    textAlign: field?.align,
                    display: 'block'
                  }}>
                  {state?.batchDetails[field?.name] || 'N/A'}
                </strong>
              </Col>
            ))}
          </Row>
        </div>

        <div className="tiles-card p-3">
          {vouchersInThisBatch?.length > 0 ? (
            vouchersInThisBatch?.map((item, index) => (
              <>
                <InvoiceCommonDetails
                  key={index}
                  isReport={true}
                  transNo={item?.documentNumber}
                  transDate={item?.transDate}
                  cModuleWiseTransactionDetails={
                    item?.moduleWiseTransactionResponseDetailsDto
                  }
                  postingStatus={item?.postingStatus}
                  totalDrCrAmount={item?.total}
                  entryUser={item?.entryBy}
                  entryDate={item?.entryDate}
                  postingUser={item?.postingBy}
                  postingDate={item?.postedDate}
                  genParticularValue={item?.genParticular}
                  voucherCategoryName={item?.voucherCategoryName}
                  // prePostingTransactionId={prePostingTrnsactionId}
                  // transactionMasterId={transactionMasterId}
                />

                {/* {transactionReportDetailsData?.voucherAttachments?.length > 0 && (
                <PreviewInvoiceAttachments
                  hideDeleteBtn={true}
                  files={transactionReportDetailsData?.voucherAttachments}
                />
              )} */}

                {!item?.postingStatus && (
                  <div className="d-flex justify-content-end gap-3 mb-3">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => handleDelete(item)}
                      disabled={item?.postingStatus}>
                      Delete
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() =>
                        handlePostTransaction(item?.documentNumber)
                      }
                      disabled={item?.postingStatus}>
                      Post
                    </Button>
                  </div>
                )}
              </>
            ))
          ) : (
            <NoData isLoading={transactionDataLoading} />
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchWiseTransactionDetails;

