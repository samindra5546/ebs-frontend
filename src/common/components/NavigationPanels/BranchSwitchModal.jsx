import React from 'react';
import { Modal } from 'react-bootstrap';
import { useBranchContext } from '../../../accounting/context/BranchProvider';

import './BranchSwitchModal.css';

const BranchSwitchModal = ({ show, onSelect, setShow }) => {
  const { branches = [], activeBranch = {} } = useBranchContext();
  const currentBranchId = activeBranch?.branchId;

  return (
    <Modal
      show={show}
      onHide={() => null}
      size="md"
      centered
      backdrop="static"
      keyboard={false}>
      <Modal.Body>
        <div className="mb-3 d-flex justify-content-between">
          <div>
            <div className="d-flex gap-1 align-items-center">
              <i className="material-icons fs-1 text-primary">corporate_fare</i>
              <span className="mt-2 mb-0 fw-bold fs-4">Select Branch</span>
            </div>
            <small className="text-muted">
              Choose a branch to continue working
            </small>
          </div>
          <i
            className="material-icons text-muted"
            role="button"
            onClick={() => setShow(false)}>
            close
          </i>
        </div>

        <div className="branch-list mt-4">
          {branches.map((b) => (
            <div
              key={b.branchId}
              className={`d-flex justify-content-between align-items-center branch-option 
                    ${b.branchId === currentBranchId ? 'selected' : ''}`}
              onClick={() => onSelect(b)}>
              <div className="d-flex flex-column col-10">
                <div className="d-flex align-items-center">
                  <i className="material-icons fs-1">connecting_airports</i>
                  <span className="ms-2 fs-4">{b?.branchName ?? 'N/A'}</span>
                </div>

                <div className="d-flex justify-content-between">
                  <span className="text-muted">
                    Role: {b?.roleName ?? 'N/A'}
                  </span>
                  <span className="text-muted">
                    Code: {b?.branchCode ?? 'N/A'}
                  </span>
                  <span className="text-muted">
                    Currency: {b?.currencyCode ?? 'N/A'}
                  </span>
                </div>
              </div>

              {b.isDefault && (
                <i className="material-icons fs-1 text-primary">
                  assured_workload
                </i>
              )}
            </div>
          ))}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default BranchSwitchModal;

