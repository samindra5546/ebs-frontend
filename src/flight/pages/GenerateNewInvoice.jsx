import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertHyphenatedToTitleCase } from '../../utilities/helperUtils';
import ReIssueInvoiceV2 from '../components/BookingAndTicket/Invoices/ReIssueInvoiceV2';
import RefundInvoiceV2 from '../components/BookingAndTicket/Invoices/RefundInvoiceV2';
import PageTitle from '../components/SharedLayouts/PageTitle';

const GenerateNewInvoice = () => {
  const { bookingId = '', parentMenu = '' } = useParams();
  const dynamicActiveMenu = convertHyphenatedToTitleCase(parentMenu);
  const [invoiceType, setInvoiceType] = useState(null);
  const { register, handleSubmit, reset } = useForm();
  console.log(bookingId);

  const onSubmit = (data) => {
    setInvoiceType(parseInt(data.invoiceType));
  };

  const handleReset = () => {
    setInvoiceType(null);
    reset();
  };

  return (
    <div>
      <PageTitle
        activeMenu={dynamicActiveMenu || 'All Tickets'}
        motherMenu="Bookings & Tickets"
        subMenus={['Generate New Invoice']}
        isBack={true}
      />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Generate New Invoice</h4>
        </div>
        <div className="card-body">
          <div>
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
                          componentCode={
                            FlightComponentCode.GenerateRefundInvoice
                          }>
                          <option value={2}>Refund Invoice</option>
                        </PermissionWrapper>
                      </select>
                    </div>
                    <div className="col-lg-4">
                      <button type="submit" className="btn btn-primary me-2">
                        Apply
                      </button>
                      <button
                        type="reset"
                        onClick={() => handleReset()}
                        className="btn btn-danger">
                        Reset
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
          <div>
            {invoiceType === 1 && <ReIssueInvoiceV2 />}
            {invoiceType === 2 && <RefundInvoiceV2 />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateNewInvoice;

