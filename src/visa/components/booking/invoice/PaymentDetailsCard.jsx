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
              style={{
                verticalAlign: 'top',
                whiteSpace: 'pre-line'
              }}>
              {props?.body?.itemOverview}
            </td>
            <td
              className="text-start descriptionData"
              style={{
                verticalAlign: 'top',
                padding: '1rem 2rem',
                height: 'auto',
                whiteSpace: 'pre-line'
              }}>
              <div className="w-100 h-100">
                <div className="fw-bold">
                  <p className="fw-bold mb-0">
                    Request ID: {props?.body?.requestId}
                  </p>
                </div>
                <div className="pt-2">
                  <p>{props?.body?.serviceName}</p>
                  <p style={{ lineHeight: 0 }}>{props?.body?.travellerCount}</p>
                </div>
              </div>
            </td>

            <td className="inner-table-container ">
              <table className="inner-table rounded rounded-top">
                <tbody>
                  <tr>
                    <td></td>
                    <td className="text-end">
                      {Math.round(props?.body?.totalPrice)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Sub Total</td>
                    <td className="text-end">
                      {Math.round(props?.body?.totalPrice)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Discount</td>
                    <td className="text-end">
                      {Math.round(props?.body?.discount)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-bold">Grand Total</td>
                    <td className="text-end">
                      {Math.round(props?.body?.grandTotal)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td>Total Paid</td>
                    <td className="text-end">
                      {Math.round(props?.body?.totalPaid)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="fw-bold">Total Due</td>
                    <td className="text-end">
                      {Math.round(props?.body?.totalDue)?.toLocaleString(
                        'en-IN'
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default PaymentDetailsCard;

