import React from 'react';
import { useLocation } from 'react-router-dom';
import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import { dateFormatter } from '../../utilities/dateFormatter';
import { Table } from 'react-bootstrap';

const ReportDetails = () => {
  const location = useLocation();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const searchQuery = Object.entries(queryParams)
    .filter((query = []) => Boolean(query[1]))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  // GET Requisition Report
  const { data, isLoading } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_REPORT}?${searchQuery}`
  });

  // console.log(`${API.GET_REQUISITION_REPORT}?${searchQuery}`);
  // console.log(data?.data);

  return (
    // <Modal
    //   show={show}
    //   onHide={handleClose}
    //   size="xl"
    //   backdrop="static"
    //   keyboard={false}>
    //   <Modal.Header closeButton>
    //     <Modal.Title>Transaction Summary</Modal.Title>
    //   </Modal.Header>

    // </Modal>

    // <div className="d-flex gap-2">
    <div className="d-flex gap-3 flex-column">
      {isLoading ? (
        // <Modal.Body>
        <div className="d-flex justify-content-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        // </Modal.Body>
        // <Modal.Body>

        // </Modal.Body>
        <>
          {data?.data?.length > 0 &&
            data?.data?.map((item) => (
              <div className="card-body bg-white rounded" key={item.id}>
                {/* Modal Top  */}
                <Table className={`table-responsive table-bordered`}>
                  <thead className="thead-white "></thead>
                  <thead>
                    <tr>
                      {/* <td className="p-2"></td> */}
                      <td className="p-2">
                        <span className="fw-bolder">Requisition Code :</span>{' '}
                        {item.requisitionCode ?? ''}
                      </td>
                      <td className="p-2">
                        <span className="fw-bolder">Priority :</span>{' '}
                        {item.priorityName ?? ''}
                      </td>
                      <td className="p-2">
                        <span className="fw-bolder">Status :</span>{' '}
                        {item.statusName ?? ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2" colSpan={3}>
                        <span className="fw-bolder">Subject :</span>{' '}
                        {item.subject ?? ''}
                      </td>
                      {/* <td className="p-2 text-end">
                        <span className="fw-bolder">Branch Name :</span> 6516161
                      </td> */}
                    </tr>
                    <tr>
                      <td className="p-2" colSpan={2}>
                        <span className="fw-bolder">Raised By :</span>{' '}
                        {item.requestedUser ?? ''}
                      </td>
                      <td className="p-2">
                        <span className="fw-bolder">Requisition Date :</span>{' '}
                        {'' + dateFormatter(item.requisitionDate)}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2" colSpan={2}>
                        <span className="fw-bolder">Approved By :</span>{' '}
                        {item.requisitionApprovers?.length > 0
                          ? item.requisitionApprovers
                              .map(
                                (approver) =>
                                  `${approver.approverName} <${approver.approverMail}>`
                              )
                              .join(', ')
                          : ''}
                      </td>
                      <td className="p-2">
                        <span className="fw-bolder">Approval Date :</span>{' '}
                        {'' + dateFormatter(item.approvedDate)}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2">
                        <span className="fw-bolder">Requisition Type :</span>{' '}
                        {item.requisitionTypeName ?? ''}
                      </td>
                      <td className="p-2 ">
                        <span className="fw-bolder">Department :</span>{' '}
                        {item.department ?? ''}
                      </td>
                      <td className="p-2 ">
                        <span className="fw-bolder">Total Amount :</span>{' '}
                        {item.totalAmount}
                      </td>
                    </tr>

                    {/* <tr>
                      <td className="p-2">
                        <span className="fw-bolder">Transaction No.: </span>
                        654651161
                      </td>
                      <td className="p-2  text-end">
                        <span className="fw-bolder">TXN Date :</span>
                        {' ' + dateFormatter('2012-05-05')} &emsp;
                      <span className="fw-bolder">Value Date :</span>
                    {' ' + dateFormatter('2012-05-05')}
                      </td>
                    </tr> */}
                  </thead>
                </Table>
                {/* Modal Middle  */}
                {/* <Table responsive className="table-bordered table-container">
                  <thead className="thead-primary">
                    <tr>
                      <th
                        scope="col"
                        className="fs-6 fw-normal text-uppercase py-1">
                        Requisition Type
                      </th>
                      <th
                        scope="col"
                        className="fs-6 fw-normal text-uppercase py-1">
                        Department
                      </th>
                      <th
                        scope="col"
                        className="fs-6 fw-normal text-uppercase py-1 text-end">
                        Priority
                      </th>
                      <th
                        scope="col"
                        className="fs-6 fw-normal text-uppercase py-1 text-end">
                        Total Amount
                      </th>
                      <th
                        scope="col"
                        className="fs-6 fw-normal text-uppercase py-1">
                        Particulars
                      </th>
                    </tr>
                  </thead>
                  <tbody> */}
                {/* {
              transactionDetails?.length === 0 ? (
                <AccTableEmptyMessage />
              ) : 
              (
                transactionDetails?.map((item = {}) => {
                  return (
                    <>
                      <tr key={item.serialNo}>
                        <td className="">{item?.accountNo ?? 'N/A'}</td>
                        <td className="">
                          {item?.chartofAccountAccName ?? 'N/A'}
                        </td>
                        <td className="text-end">
                          {item?.drCrAmount > 0 ? item?.drCrAmount : 0}
                        </td>
                        <td className="text-end">
                          {item?.drCrAmount < 0 ? -item?.drCrAmount : 0}
                        </td>
                        <td className="">{item?.accountParticular ?? 'N/A'}</td>
                      </tr>
                    </>
                  );
                })
              )} */}
                {/* <>
                      <tr>
                        <td className="">{item.requisitionTypeName ?? ''}</td>
                        <td className="">{item.department ?? ''}</td>
                        <td className="text-end">{item.priorityName ?? ''}</td>
                        <td className="text-end">{item.totalAmount ?? ''}</td>
                        <td className="">{'N/A'}</td>
                      </tr>
                    </> */}
                {/* <tr>
                <td colSpan="1"></td>
                <td className="text-end">Total Amount :</td>
                <td className="text-end">'N/A'</td>
                <td className="text-end"> 'N/A'</td>
              </tr> */}
                {/* </tbody>
                </Table> */}
                {/* Modal bottom */}
                <Table className={`table-responsive table-bordered`}>
                  {/* <thead className="thead-white "></thead> */}
                  <thead>
                    <tr>
                      <td className="fw-bolder">Details</td>
                    </tr>
                  </thead>
                  <thead>
                    <tr>
                      <td className="p-2">
                        {item.remarks ? (
                          <div
                            dangerouslySetInnerHTML={{
                              __html: item.remarks ?? ''
                            }}>
                            {/* {item.remarks ?? ''} */}
                          </div>
                        ) : (
                          <p className="text-center">No Details</p>
                        )}
                      </td>
                    </tr>
                    {/* <tr>
                <td className="p-2" colSpan={3}>
                  Additional Advice : 'N/A'
                </td>
              </tr> */}
                    {/* <tr>
                <td className="p-2">Posting Status : 'Posted'</td>
                <td className="p-2 text-center">Entry User: Samindra</td>
                <td className="p-2 text-end">Posting User: Samindra</td>
              </tr> */}
                    {/* <tr>
                      <td className="p-2"></td>
                      <td className="p-2 text-center">
                        Requisition Code : {item.requisitionCode ?? ''}
                      </td>
                      <td className="p-2 text-end">
                        Status : {item.statusName ?? ''}
                      </td>
                    </tr> */}
                  </thead>
                </Table>
              </div>
            ))}
        </>
      )}
    </div>
    // </div>
  );
};

export default ReportDetails;

