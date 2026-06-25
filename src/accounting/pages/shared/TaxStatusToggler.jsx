import React from 'react';
import CommonModal from '../../components/common/CommonModal';
import { Button } from 'react-bootstrap';

const TaxStatusToggler = ({
  voucher = {},
  show = false,
  onClose = () => null,
  cancelCallBack = () => null,
  confirmCallBack = () => null
}) => {
  return (
    <CommonModal show={show} onClose={onClose} size={'lg'}>
      <div className="card">
        <h4 className="card-header">
          {voucher?.isIgnore ? 'Re-include in' : 'Exclude from'} Tax Accounting?
        </h4>

        <div className="card-body">
          <div className="card-title text-muted">
            Voucher <strong>{voucher?.documentNumber}</strong> is currently{' '}
            <strong>
              {voucher?.isIgnore ? 'excluded from' : 'included in'}
            </strong>{' '}
            Tax Accounting.
          </div>

          <div
            className="card-text fs-5 mt-3 p-3"
            style={{
              borderRadius: '0.625rem',
              backgroundColor: voucher?.isIgnore
                ? 'rgb(227, 241, 232)'
                : 'rgb(247, 229, 229)'
            }}>
            {voucher?.isIgnore ? (
              <ul>
                <li style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                  This voucher will be re-included in Tax Accounting records.
                </li>
                <li style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                  It will appear in both Management and Tax Accounting reports.
                </li>
              </ul>
            ) : (
              <ul>
                <li style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                  This voucher will be excluded from Tax Accounting.
                </li>
                <li style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                  It will only appear in Management Accounting.
                </li>
                <li style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                  You can re-include it before posting from this list.
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end mt-3">
        <Button
          type="button"
          variant="outline-danger"
          className="me-2"
          onClick={cancelCallBack}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="outline-success"
          onClick={confirmCallBack}>
          {voucher?.isIgnore ? 'Re-included in' : 'Exclude from'} Tax
        </Button>
      </div>
    </CommonModal>
  );
};

export default TaxStatusToggler;

