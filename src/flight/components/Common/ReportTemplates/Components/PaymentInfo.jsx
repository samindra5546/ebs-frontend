const PaymentInfo = ({ invoiceData = {} }) => {
  return (
    <div className="mt-3 ticket-card-container">
      <table className="custom-ticket-table table table-sm table-borderless">
        <thead className='d-none'>
          <tr>
            <th></th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td className="border-right-dashed top-semicircle-border col-4">
              <p className="m-0 text-accent fw-bold fs-11">Payment Method</p>
            </td>
            <td>
              <p className="m-0 ms-5">{invoiceData?.paymentMethod ?? 'N/A'}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed col-4">
              <p className="m-0 text-accent fw-bold fs-11">Card Number</p>
            </td>
            <td>
              <p className="m-0 ms-5">
                {invoiceData?.actualCardNumber ?? 'N/A'}
              </p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed col-4">
              <p className="m-0 text-accent fw-bold fs-11">
                Bank Approval Code
              </p>
            </td>
            <td>
              <p className="m-0 ms-5">
                {invoiceData?.bankApprovalCode ?? 'N/A'}
              </p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed bottom-semicircle-border col-4">
              <p className="m-0 text-accent fw-bold fs-11">
                Retrieval Reference Number
              </p>
            </td>
            <td>
              <p className="m-0 ms-5">
                {invoiceData?.retrievalReferenceNumber ?? 'N/A'}
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default PaymentInfo;
