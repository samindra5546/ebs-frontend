const CustomerInfo = ({ invoiceData = {} }) => {
  return (
    <div className="mt-3 ticket-card-container">
      <table className="table table-sm table-borderless">
        <tbody>
          <tr>
            <td className="border-right-dashed semicircle-border col-md-4">
              <p className="m-0 text-accent fw-bold fs-11">Name</p>
            </td>
            <td className="px-5">
              <p className="m-0">{invoiceData?.name}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border col-md-4">
              <p className="m-0 text-accent fw-bold fs-11">Email</p>
            </td>
            <td className="px-5">
              <p className="m-0">{invoiceData?.email}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border col-md-4">
              <p className="m-0 text-accent fw-bold fs-11">Phone</p>
            </td>
            <td className="px-5">
              <p className="m-0">{invoiceData?.phone}</p>
            </td>
          </tr>
          <tr>
            <td className="border-right-dashed semicircle-border col-md-4">
              <p className="m-0 text-accent fw-bold fs-11">Payment Method</p>
            </td>
            <td className="px-5">
              <p className="m-0">{invoiceData?.paymentMethod ?? 'N/A'}</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CustomerInfo;
