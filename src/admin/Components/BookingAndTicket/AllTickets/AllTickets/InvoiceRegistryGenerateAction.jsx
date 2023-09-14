import React, { useState } from "react";
import GenerateInvoice from "./Popups/GenerateInvoice";

const InvoiceRegistryGenerateAction = ({
  refetchAllInvoices = console.log,
  listReference = "",
}) => {
  const [modalShow, setModalShow] = useState(false);

  const actionEnabled = [
    "escalated-tickets",
    "failed-auto-tickets",
    "refund-requests",
    "reissue-requests",
    "all-tickets",
  ].includes(listReference);

  return (
    <div className="custom-button">
      {actionEnabled && (
        <button className="btn" onClick={() => setModalShow(true)}>
          Generate New Invoice
        </button>
      )}

      {!!modalShow && (
        <GenerateInvoice
          modalShow={modalShow}
          setModalShow={setModalShow}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </div>
  );
};

export default InvoiceRegistryGenerateAction;
