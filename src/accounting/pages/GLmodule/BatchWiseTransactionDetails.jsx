import React from 'react';
import PreviewInvoiceAttachments from '../../components/invoice/PreviewInvoiceAttachments';
import { groupAttachmentsByRow } from '../../components/invoice/normalizeAttachment';
import InvoiceCommonDetails from '../../components/invoice/InvoiceCommonDetails';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import transactionPDFMaker from '../../components/pdf/transactionPDFMaker';
import useGET from '../../hooks/use-get.hook';
import { orderTransactionDataWithSorting } from '@accounting/utils/orderTransactionData';
import AccPageTitle from '../../components/common/AccPageTitle';
import { useLocation, useNavigate } from 'react-router-dom';
import { API } from '../../api/endpoints';
import NoData from '../../components/common/NoData';

import { Button, Col, Row } from 'react-bootstrap';
import { checkForConfirmation } from '../../utils/other-text';
import { notifySuccess } from '@accounting/utils/customToast';
import { toast } from 'react-toastify';
import usePost from '../../hooks/use-post.hook';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import errorMessageHandler from '../../hooks/errorMessageHandler';
import { getSCEIndicator } from '../../utils/constants';
import { getActiveBranch } from '../../../utilities/localStorage';
import useCompanyDimensions from '../../components/DynamicDimensions/useCompanyDimensions';
import { buildDimensionNamesOrdered } from '../../components/GLmodule/Helpers365/initialConfiguration';

import '../../components/GLmodule/Helpers365/__common_styles_365.css';

const BatchWiseTransactionDetails = () => {
  const { pathname, state } = useLocation();
  const activeBranch = getActiveBranch();

  const navigate = useNavigate();
  const selectedBatch = pathname.split('/').filter(Boolean)[1] || '';

  const { dimensionFields } = useCompanyDimensions();

  const {
    data: batchWiseData,
    isLoading: transactionDataLoading,
    refetch
  } = useGET(
    `${API.GetTransactionReport}?batchCode=${selectedBatch}&branchIds=${activeBranch?.branchId}`,
    { ignoreYearClose: false },
    !!selectedBatch
  );

  const vouchersInThisBatch = batchWiseData?.data?.data;

  const handleExport = (voucher, isPrint) => {
    const sortedTransactionTableData = orderTransactionDataWithSorting(
      voucher?.moduleWiseTransactionResponseDetailsDto
    );

    const voucherDetails = sortedTransactionTableData?.map((details) => ({
      ...details,
      dimensionNamesOrdered: buildDimensionNamesOrdered(
        details?.dimensionItem,
        dimensionFields
      ),
      indicator: getSCEIndicator(details),
      accNo: details?.chartOfAccountNo,
      // details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo],
      accName: details?.chartofAccountName,
      // details[
      //   accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName
      // ],
      drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
      crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
    }));

    const voucherInfo = {
      ...voucher,
      transNo: voucher?.documentNumber,
      totalDrCrAmount: voucher?.total,
      entryUser: voucher?.entryBy,
      postingUser: voucher?.postingBy,
      postingDate: voucher?.postedDate,
      genParticularValue: voucher?.genParticular
    };

    const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
      voucherDetails,
      voucherInfo
    });

    isPrint ? printPDFprint(docDef) : printPDF(docDef, 'Transaction Details');
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate, isLoading: postingOnGoing } = usePost(
    API.PostTransaction,
    onSuccess
  );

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
    navigate('/batch-voucher-list', { state: { ...state } });
  };

  const { mutate: handleBulkDelete, isLoading: deleteOnGoing } = usePost(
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
      name: 'batchCode',
      colProps: { xs: 12, md: 'auto', lg: 4 }
    },
    {
      label: 'Reference',
      name: 'batchReference',
      // takes the leftover width and wraps, so a long reference can't push
      // Grand Total onto its own line
      colProps: { xs: 12, md: true, lg: 4, style: { minWidth: 0 } }
    },
    {
      label: 'Grand Total',
      name: 'batchAmount',
      colProps: { xs: 12, md: 'auto', lg: 4, className: 'text-md-end' }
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
        <div className="tiles-card p-3">
          <Row className="g-3 gx-md-5 gx-lg-3">
            {batchFieldsKeys?.map((field) => (
              <Col key={field?.label} {...field?.colProps}>
                <h4>{field?.label}</h4>
                <strong
                  style={{
                    display: 'block',
                    overflowWrap: 'anywhere'
                  }}>
                  {state?.batchDetails[field?.name] || 'N/A'}
                </strong>
              </Col>
            ))}
          </Row>
        </div>

        {vouchersInThisBatch?.length > 0 ? (
          vouchersInThisBatch?.map((item, index) => (
            <div key={index} className="tiles-card p-3">
              <div className="d-flex justify-content-end my-3 gap-3">
                <CommonTooltip text={'Print'}>
                  <button
                    type="button"
                    onClick={() => handleExport(item, true)}
                    className={`btn btn-success shadow sharp`}
                    disabled={postingOnGoing || deleteOnGoing}>
                    <BsPrinter className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'PDF'}>
                  <button
                    type="button"
                    onClick={() => handleExport(item, false)}
                    className={`btn btn-success shadow sharp`}
                    disabled={postingOnGoing || deleteOnGoing}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>
              </div>

              <InvoiceCommonDetails
                isReport={true}
                genParticularValue={item?.genParticular}
                cModuleWiseTransactionDetails={item?.moduleWiseTransactionResponseDetailsDto?.map(
                  (row) => ({
                    ...row,
                    dimensionNamesOrdered: buildDimensionNamesOrdered(
                      row?.dimensionItem,
                      dimensionFields
                    )
                  })
                )}
                voucherInfo={{
                  ...item,
                  transNo: item?.documentNumber,
                  totalDrCrAmount: item?.total,
                  entryUser: item?.entryBy,
                  postingUser: item?.postingBy,
                  postingDate: item?.postedDate,
                  genParticularValue: item?.genParticular,
                  moduleWiseTransactionDetails: [
                    {
                      usdConversionRate:
                        item?.moduleWiseTransactionResponseDetailsDto?.[0]
                          ?.usdConversionRate,
                      bdtConversionRate:
                        item?.moduleWiseTransactionResponseDetailsDto?.[0]
                          ?.bdtConversionRate
                    }
                  ]
                }}
              />

              {/* `voucherAttachments` is requisition-only now; regular
                  attachments hang off each transaction row. */}
              {/* <PreviewInvoiceAttachments
                hideDeleteBtn={true}
                title="Requisition Attachments"
                files={item?.voucherAttachments}
              /> */}

              <PreviewInvoiceAttachments
                hideDeleteBtn={true}
                title="Voucher Attachments"
                groups={groupAttachmentsByRow(
                  item?.moduleWiseTransactionResponseDetailsDto
                )}
              />

              {!item?.postingStatus && (
                <div className="d-flex justify-content-end gap-3 mt-3">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => handleDelete(item)}
                    disabled={item?.postingStatus}>
                    Delete
                  </Button>
                  {/* <Button
                    type="button"
                    variant="success"
                    onClick={() => handlePostTransaction(item?.documentNumber)}
                    disabled={item?.postingStatus}>
                    Post
                  </Button> */}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="tiles-card p-3">
            <NoData isLoading={transactionDataLoading} />
          </div>
        )}
      </div>
    </div>
  );
};

export default BatchWiseTransactionDetails;
