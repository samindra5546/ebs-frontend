import React from 'react';

const PaymentDetailsCard = ({ props = {} }) => {
  return (
    <div className="mx-4 mt-3 ticket-card-container break-avoid">
      <table className=" custom-ticket-table table table-sm table-borderless">
        <thead>
          <tr>
            <th className="border-right-dashed top-semicircle-border col-3">
              <b>Item :</b>
            </th>
            <th className="text-start" style={{ padding: '0rem 2rem' }}>
              Item Description
            </th>

            <th className="text-end ms-3">Total(৳)</th>
          </tr>
        </thead>
        <tbody>
          {/* Modification start  */}
          <tr>
            <td
              className="border-right-dashed bottom-semicircle-border"
              style={{ verticalAlign: 'top' }}>
              {props?.data?.packageName}
            </td>
            <td
              className="text-start descriptionData"
              style={{
                verticalAlign: 'top',
                padding: '1rem 2rem',
                height: 'auto'
              }}>
              <div className="w-100 h-100">
                <div className="fw-bold">
                  <p className="fw-bold" style={{ lineHeight: 0 }}>
                    Package ID: {props?.data?.packageId}
                  </p>
                </div>
                <div className="pt-2">
                  <p>{props?.data?.itemOverview}</p>
                  <p style={{ lineHeight: 0 }}>{props?.data?.travellerCount}</p>
                </div>
              </div>
            </td>

            <td className="inner-table-container ">
              <table className="inner-table rounded rounded-top">
                <tbody>
                  <tr>
                    <td></td>
                    <td className="text-end">
                      {Math.ceil(props?.data?.totalPrice)?.toLocaleString(
                        'en-IN',
                        { minimumFractionDigits: 2 }
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Sub Total</td>
                    <td className="text-end">
                      {Math.ceil(props?.data?.totalPrice)?.toLocaleString(
                        'en-IN',
                        { minimumFractionDigits: 2 }
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Discount</td>
                    <td className="text-end">
                      {Number(props?.data?.discount)?.toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-bold">Grand Total</td>
                    <td className="text-end">
                      {Math.ceil(props?.data?.grandTotal)?.toLocaleString(
                        'en-IN',
                        { minimumFractionDigits: 2 }
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Total Paid</td>
                    <td className="text-end">
                      {Number(props?.data?.totalPaid)?.toLocaleString('en-IN', {
                        minimumFractionDigits: 2
                      })}
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-bold">Total Due</td>
                    <td className="text-end">
                      {props?.data?.totalDue >= 0
                        ? Number(props?.data?.totalDue)?.toLocaleString(
                            'en-IN',
                            {
                              minimumFractionDigits: 2
                            }
                          )
                        : 0.0}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
          {/* <tr>
                        <td>
                            <span>Sub Total</span>
                            <span>36,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td> <span>Discount</span>
                            <span>1000</span></td>
                    </tr>
                    <tr>
                        <td>
                            <span>Grand Total</span>
                            <span className="text-end">35,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <span>Total Paid</span>
                            <span className="text-end">1,000</span>
                        </td>
                    </tr>
                    <tr>
                        <td>
                            <span>Total Due</span>
                            <span className="text-end">34,000</span>
                        </td>
                    </tr> */}
          {/* <td className='inner-table-container'>
                        <table className="inner-table">
                            <tr>
                                <td></td>
                                <td className="text-end">36,000</td>
                            </tr>
                            <tr>
                                <td>Sub Total</td>
                                <td className="text-end">36,000</td>
                            </tr>
                            <tr>
                                <td>Discount</td>
                                <td className="text-end">1,000</td>
                            </tr>
                            <tr>
                                <td>Grand Total</td>
                                <td className="text-end">35,000</td>
                            </tr>
                            <tr>
                                <td>Total Paid</td>
                                <td className="text-end">1,000</td>
                            </tr>
                            <tr>
                                <td>Total Due</td>
                                <td className="text-end">34,000</td>
                            </tr>
                        </table>
                    </td> */}

          {/* {ticketData?.eTicketPassengerInfoReport?.map((passenger, idx) => {
                      return (
                          <tr key={idx}>
                              <td className="border-right-dashed bottom-semicircle-border">
                                  {passenger?.name}
                              </td>
                              <td className="text-center">{passenger?.type}</td>
                              <td className="text-center">{passenger?.phone}</td>
                              <td className="text-center">{passenger?.eTicketNumber}</td>
                              <td className="text-center">
                                  {moment(passenger?.ticketIssueDate).format("DD-MM-YY, ddd")}
                              </td>
                          </tr>
                      );
                  })} */}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentDetailsCard;

