import React, { useState } from "react";
import { useParams } from "react-router-dom";
import GenerateInvoice from "./Popups/GenerateInvoice";

const InvoiceRegistryGenerateAction = ({
  refetchAllInvoices = console.log,
}) => {
  const [modalShow, setModalShow] = useState(false);
  const { parentMenu = "" } = useParams();

  const actionEnabled = [
    "escalated-tickets",
    "failed-auto-tickets",
    "refund-requests",
    "reissue-requests",
    "all-tickets",
  ].includes(parentMenu);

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
