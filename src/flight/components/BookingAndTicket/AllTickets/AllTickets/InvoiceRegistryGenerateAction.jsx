import React, { useState } from 'react';
import GenerateInvoice from './Popups/GenerateInvoice';

const InvoiceRegistryGenerateAction = ({
  actionEnabled = false,
  refetchAllInvoices = console.log
}) => {
  const [modalShow, setModalShow] = useState(false);

  return (
    <div className="custom-button">
      {!!actionEnabled && (
        <button className="btn" onClick={() => setModalShow(true)}>
          Generate New Invoice
        </button>
      )}

      {!!actionEnabled && !!modalShow && (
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
