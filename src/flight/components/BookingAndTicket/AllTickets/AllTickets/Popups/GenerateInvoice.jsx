import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import PermissionWrapper from '../../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../../../constants/PermissionComponentCode';
import CustomInvoice from '../../../Invoices/CustomInvoice';
import ReIssueInvoice from '../../../Invoices/ReIssueInvoice';
import RefundInvoice from '../../../Invoices/RefundInvoice';

const GenerateInvoice = ({ modalShow, setModalShow, refetchAllInvoices }) => {
  const [invoiceType, setInvoiceType] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  const { bookingId } = useParams();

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
      backdrop="static"
      aria-labelledby="contained-modal-title-vcenter"
      centered>
      <Modal.Header closeButton>
        <Modal.Title id="contained-modal-title-vcenter">
          Generate New Invoice
        </Modal.Title>
      </Modal.Header>

      <Modal.Body style={{ minHeight: '450px' }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div className="col-lg-8">
              <div className="form-group row">
                <label
                  className="col-lg-3 col-form-label"
                  htmlFor="val-invoiceType">
                  Invoice Type:
                </label>
                <div className="col-lg-4">
                  <select
                    className="form-select"
                    id="val-invoiceType"
                    name="val-invoiceType"
                    defaultValue={''}
                    {...register('invoiceType')}>
                    <option value="" hidden>
                      --- Select One ---
                    </option>

                    <PermissionWrapper
                      componentCode={
                        FlightComponentCode.GenerateReIssueInvoice
                      }>
                      <option value={1}>Re-issue</option>
                    </PermissionWrapper>
                    <PermissionWrapper
                      componentCode={FlightComponentCode.GenerateRefundInvoice}>
                      <option value={2}>Refund Invoice</option>
                    </PermissionWrapper>
                    <PermissionWrapper
                      componentCode={FlightComponentCode.GenerateCustomInvoice}>
                      <option value={3}>Custom Invoice</option>
                    </PermissionWrapper>
                  </select>
                </div>
                <div className="col-lg-4">
                  <button type="submit" className="btn btn-success">
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>

        <div className="ticket-generate-container">
          {invoiceType === 1 && (
            <ReIssueInvoice
              setModalShow={setModalShow}
              refetchAllInvoices={refetchAllInvoices}
            />
          )}

          {invoiceType === 2 && (
            <RefundInvoice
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
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default GenerateInvoice;
