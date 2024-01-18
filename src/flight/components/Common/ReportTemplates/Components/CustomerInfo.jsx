const CustomerInfo = ({ invoiceData = {} }) => {
  return (
    <div className="mt-3 ticket-card-container">
      <table className="custom-ticket-table table table-sm table-borderless">
        <tbody>
          <tr>
            <td className="border-right-dashed top-semicircle-border col-4">
              <p className="m-0 text-accent fw-bold fs-11">Name</p>
            </td>
            <td>
              <p className="m-0 ms-5">{invoiceData?.name}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed col-4">
              <p className="m-0 text-accent fw-bold fs-11">Email</p>
            </td>
            <td>
              <p className="m-0 ms-5">{invoiceData?.email}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed col-4">
              <p className="m-0 text-accent fw-bold fs-11">Phone</p>
            </td>
            <td>
              <p className="m-0 ms-5">{invoiceData?.phone}</p>
            </td>
          </tr>
          {!invoiceData?.bankApprovalCode && (
            <tr>
              <td className="border-right-dashed bottom-semicircle-border col-4">
                <p className="m-0 text-accent fw-bold fs-11">Payment Method</p>
              </td>
              <td>
                <p className="m-0 ms-5">
                  {invoiceData?.paymentMethod ?? 'N/A'}
                </p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CustomerInfo;
