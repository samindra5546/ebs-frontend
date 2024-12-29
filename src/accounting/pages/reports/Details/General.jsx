import React, { Fragment, useRef } from 'react';
import { Modal, Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { dateFormatterUTC } from '../../../../utilities/dateFormatter';
import { API } from '../../../api/endpoints';
import CommonTooltip from '../../../components/common/CommonTooltip';
import TableNoDataFound from '../../../components/common/TableNoDataFound';
import transactionPDFMaker from '../../../components/pdf/transactionPDFMaker';
import useGET from '../../../hooks/use-get.hook';
import { postingKeyTypes, postingKeyTypesMap } from '../../../utils/constants';
import amountFormatter from '../../../utils/other-text';

const General = ({ show, handleClose, id, status, isTotal = false }) => {
  const reportRef = useRef();

  const { data: { data: transactionReportDetailsData = {} } = {}, isLoading } =
    useGET(`${API.GetModuleWiseTransaction}/${id}`, null, !!id);

  let {
    documentNumber,
    // clearingDate,
    transactionMasterId,
    prePostingTrnsactionId,
    genParticular,
    moduleWiseTransactionDetails,
    transDate,
    // branchCode,
    // branchName,
    // transactionDetails,
    // genAdditionalInfo,
    // postingStatus,
    entryBy,
    postingBy,
    entryDate,
    postedDate,
    voucherCategoryName,
    total
  } = transactionReportDetailsData ?? {};

  total = amountFormatter(total);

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

  const voucherDetails = moduleWiseTransactionDetails?.map((details) => ({
    ...details,
    accNo:
      details[accountNameNumberMapOnView?.get(details?.postingKeyType)?.accNo],
    accName:
      details[
        accountNameNumberMapOnView?.get(details?.postingKeyType)?.accName
      ],
    drAmount: details?.drCrAmount > 0 ? details?.drCrAmount : 0,
    crAmount: details?.drCrAmount < 0 ? Math.abs(details?.drCrAmount) : 0
  }));

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails,
    totalDrCrAmount: total,
    transNo: documentNumber,
    transDate,
    genParticular,
    entryUser: entryBy,
    entryDate,
    postingBy,
    postedDate,
    prePostingTransactionId: prePostingTrnsactionId,
    transactionMasterId,
    voucherCategory: voucherCategoryName
  });

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="xl"
      backdrop="static"
      keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Transaction Details</Modal.Title>
      </Modal.Header>
      {isLoading ? (
        <Modal.Body>
          <div className="d-flex justify-content-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </Modal.Body>
      ) : (
        <Fragment>
          <div className="d-flex justify-content-end my-3 mx-4 gap-2">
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
          </div>

          <Modal.Body className="pt-0" ref={reportRef}>
            {/* pdf */}

            {/* Modal Top  */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                {/* <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Branch Code :</span>{' '}
                    {branchCode}
                  </td>
                  <td className="p-2 text-end">
                    <span className="fw-bolder">Branch Name :</span>{' '}
                    {branchName}
                  </td>
                </tr> */}
                <tr>
                  <td className="p-2">
                    <span className="fw-bolder">Document No.: </span>
                    {documentNumber}
                  </td>
                  <td className="p-2  text-end">
                    <span className="fw-bolder">Document Date:</span>
                    {transDate ? dateFormatterUTC(transDate) : ''} &emsp;
                    <span className="fw-bolder">Posting Status:</span>
                    {prePostingTrnsactionId > 0
                      ? ' Un Posted'
                      : transactionMasterId > 0
                        ? ' Posted'
                        : ''}
                  </td>
                </tr>
              </thead>
            </Table>
            {/* Modal Middle  */}
            <Table responsive className="table-bordered table-container">
              <thead className="thead-primary">
                <tr>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Posting Key
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account Number
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Account Name
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    SPGL
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1 text-end">
                    Dr. Amount
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1 text-end">
                    Cr. Amount
                  </th>
                  <th scope="col" className="fs-6 fw-normal py-1">
                    Remarks / Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {moduleWiseTransactionDetails?.length === 0 ? (
                  <TableNoDataFound colSpan={7} />
                ) : (
                  moduleWiseTransactionDetails?.map((item = {}, index) => {
                    return (
                      <Fragment key={index}>
                        <tr key={item.id}>
                          <td className="">{item?.postingKeyName ?? ''}</td>
                          <td className="">
                            {postingKeyTypesMap?.get(item?.postingKeyType) ===
                            'Bank'
                              ? item?.bankAccountNo
                              : postingKeyTypesMap?.get(
                                    item?.postingKeyType
                                  ) === 'Customer'
                                ? item?.customerCode
                                : postingKeyTypesMap?.get(
                                      item?.postingKeyType
                                    ) === 'Vendor'
                                  ? item?.supplierCode
                                  : postingKeyTypesMap?.get(
                                        item?.postingKeyType
                                      ) === 'GL'
                                    ? item?.chartOfAccountNo
                                    : ''}
                          </td>
                          <td className="">
                            {postingKeyTypesMap?.get(item?.postingKeyType) ===
                            'Bank'
                              ? item?.bankAccountName
                              : postingKeyTypesMap?.get(
                                    item?.postingKeyType
                                  ) === 'Customer'
                                ? item?.customerName
                                : postingKeyTypesMap?.get(
                                      item?.postingKeyType
                                    ) === 'Vendor'
                                  ? item?.supplierName
                                  : postingKeyTypesMap?.get(
                                        item?.postingKeyType
                                      ) === 'GL'
                                    ? item?.chartofAccountName
                                    : ''}
                          </td>
                          <td className="">
                            {item?.indicator ? `${item?.indicator}` : ''}
                          </td>
                          <td className="text-end">
                            {item?.drCrAmount > 0
                              ? amountFormatter(item?.drCrAmount)
                              : 0}
                          </td>
                          <td className="text-end">
                            {item?.drCrAmount < 0
                              ? amountFormatter(-item?.drCrAmount)
                              : 0}
                          </td>
                          <td
                            className=""
                            style={{
                              maxWidth: '300px',
                              wordWrap: 'break-word',
                              whiteSpace: 'normal'
                            }}>
                            {item?.accountParticular ?? ''}
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })
                )}
                <tr>
                  <td colSpan="3"></td>
                  <td className="text-end">Total Amount :</td>
                  <td className="text-end">{total || ''}</td>
                  <td className="text-end">{total || ''}</td>
                </tr>
              </tbody>
            </Table>

            {/* Modal bottom */}
            <Table className={`table-responsive table-bordered`}>
              <thead className="thead-white "></thead>
              <thead>
                <tr>
                  <td className="p-2" colSpan={4}>
                    Narration : {genParticular ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    Entry User : {entryBy ?? ''}
                  </td>
                  <td className="p-2" colSpan={2}>
                    Posting User : {postingBy ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2" colSpan={2}>
                    Entry Date : {entryDate ? dateFormatterUTC(entryDate) : ''}
                  </td>
                  <td className="p-2" colSpan={2}>
                    Posting Date :{' '}
                    {postedDate ? dateFormatterUTC(postedDate) : ''}
                  </td>
                </tr>

                {/* <tr>
                  <td className="p-2">
                    Posting Status : {postingStatus ? 'Posted' : 'Unposted'}
                  </td>
                  <td className="p-2 text-center">Entry User: {entryBy}</td>
                  <td className="p-2 text-end">
                    Posting User: {postingBy ?? ''}
                  </td>
                </tr>
                <tr>
                  <td className="p-2"></td>
                  <td className="p-2 text-center">
                    Entry Date : {dateFormatterUTC(entryDate)}
                  </td>
                  <td className="p-2 text-end">
                    Posting Date : {dateFormatterUTC(postedDate)}
                  </td>
                </tr> */}
              </thead>
            </Table>
          </Modal.Body>
        </Fragment>
      )}
    </Modal>
  );
};

export default General;

