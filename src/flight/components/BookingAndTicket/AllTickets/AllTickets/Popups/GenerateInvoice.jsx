import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { notifyError } from "../../../../SharedLayouts/Toaster";
import CustomInvoice from "../../../Invoices/CustomInvoice";
import ReIssueInvoice from "../../../Invoices/ReIssueInvoice";
import RefundInvoice from "../../../Invoices/RefundInvoice";

const GenerateInvoice = ({ modalShow, setModalShow, refetchAllInvoices }) => {
  const [invoiceType, setInvoiceType] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  const { bookingId } = useParams();

  const {
    data: { data: reIssueInvoice = {} } = {},
    isLoading: isLoadingReIssueInvoice,
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForReissue/${bookingId}`], {
    enabled: !!bookingId && invoiceType === 1,
    onError: (err) => {
      notifyError(err?.response?.data?.message);
    },
  });

  const {
    data: { data: refundInvoice = {} } = {},
    isLoading: isLoadingRefundInvoice,
  } = useQuery([`/api/AllTicket/GetInvoiceInfoForCancel/${bookingId}`], {
    enabled: !!bookingId && invoiceType === 2,
    onError: (err) => {
      notifyError(err?.response?.data?.message);
    },
  });

  const onSubmit = (data) => {
    setInvoiceType(parseInt(data.invoiceType));
  };

  return (
    <Modal
      show={modalShow}
      onHide={() => {
        setModalShow(false);
        setInvoiceType(null);
        reset();
      }}
      size="xl"
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">
          Generate New Invoice
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ minHeight: "450px" }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-8">
              <div className="form-group row">
                <label
                  className="col-lg-3 col-form-label"
                  htmlFor="val-invoiceType"
                >
                  Invoice Type:
                </label>
                <div className="col-lg-4">
                  <select
                    className="form-select"
                    id="val-invoiceType"
                    name="val-invoiceType"
                    {...register("invoiceType")}
                  >
                    <option value={1}>Re-issue</option>
                    <option value={2}>Refund Invoice</option>
                    <option value={3}>Custom Invoice</option>
                  </select>
                </div>
                <div className="col-lg-4">
                  <button type="submit" className="btn btn-primary">
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>

        {invoiceType === 1 && !isLoadingReIssueInvoice && (
          <ReIssueInvoice
            data={reIssueInvoice}
            setModalShow={setModalShow}
            refetchAllInvoices={refetchAllInvoices}
          />
        )}

        {invoiceType === 2 && !isLoadingRefundInvoice && (
          <RefundInvoice
            data={refundInvoice}
            setModalShow={setModalShow}
            refetchAllInvoices={refetchAllInvoices}
          />
        )}

        {invoiceType === 3 && (
          <CustomInvoice
            bookingId={bookingId}
            setModalShow={setModalShow}
            refetchAllInvoices={refetchAllInvoices}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};

export default GenerateInvoice;
