// --- third-party packages ---
import React, { useMemo } from 'react';
import { MdArrowForward } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import {
  buildAmountBands,
  ruleSentence,
  ruleShortLabel,
  THRESHOLD_TYPE,
  toSteps,
  userDisplayName
} from './approvalRules';
import styles from './approvalChain.module.css';

const StepChip = ({ step }) => {
  const isAlways = step.rule.type === THRESHOLD_TYPE.ALWAYS;
  return (
    <span
      className={`${styles.chip} ${isAlways ? '' : styles.chipConditional}`}>
      <span className={styles.stepNo}>{step.step}</span>
      <span className={styles.name}>{userDisplayName(step)}</span>
    </span>
  );
};

// One approver configuration (department + Approver) read two ways:
//  1. the steps in sequence order, each with its amount rule as a sentence;
//  2. for each amount band, which of those steps a requisition reaches, in
//     order - the question an approver set-up is really asked. A band nobody
//     approves is flagged, since it is a hole in the configuration.
const ApprovalChainModal = ({ config, onClose }) => {
  const users = config?.users;
  const steps = useMemo(() => toSteps(users), [users]);
  const bands = useMemo(() => buildAmountBands(users), [users]);

  return (
    <CommonModal
      show={!!config}
      onClose={onClose}
      size="lg"
      title={`Approval chain · ${config?.departmentName ?? ''}`}
      showCloseButton
      closeOnEscape
      testId="approval-chain-modal">
      <p className={styles.intro}>
        Approvers act in the order below. A step with an amount rule is
        skipped when the requisition amount falls outside it.
      </p>

      <h6 className={styles.sectionTitle}>Approvers in sequence</h6>
      <div className={`odoo-table-wrap ${styles.modalTable}`}>
        <table className="table table-sm">
          <thead>
            <tr>
              <th className={styles.stepCol}>Step</th>
              <th>Approver</th>
              <th>Approves</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step) => (
              <tr key={step.step} data-testid="approval-chain-step">
                <td className={styles.stepCol}>{step.step}</td>
                <td>{userDisplayName(step)}</td>
                <td>
                  <span
                    className={`${styles.rule} ${
                      step.rule.type === THRESHOLD_TYPE.ALWAYS
                        ? styles.ruleAlways
                        : styles.ruleConditional
                    }`}>
                    {ruleShortLabel(step.rule)}
                  </span>{' '}
                  {ruleSentence(step.rule)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h6 className={styles.sectionTitle}>
        Who approves a requisition of...
      </h6>
      <div className={`odoo-table-wrap ${styles.modalTable}`}>
        <table className="table table-sm">
          <thead>
            <tr>
              <th className={styles.amountCol}>Requisition amount</th>
              <th>Goes to, in this order</th>
            </tr>
          </thead>
          <tbody>
            {bands.map((band) => (
              <tr key={band.key} data-testid="approval-chain-band">
                <td className={styles.amountCol}>{band.label}</td>
                <td>
                  {band.approvers.length ? (
                    <ol className={styles.chain}>
                      {band.approvers.map((step, i) => (
                        <li key={step.step} className={styles.step}>
                          {i > 0 && (
                            <MdArrowForward
                              size={14}
                              className={styles.arrow}
                              aria-hidden="true"
                            />
                          )}
                          <StepChip step={step} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <span className={styles.gap}>
                      No approver - no step covers this amount
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.legend}>
        <span>
          <span className={`${styles.rule} ${styles.ruleAlways}`}>
            Any amount
          </span>
          approves every requisition
        </span>
        <span>
          <span className={`${styles.rule} ${styles.ruleConditional}`}>
            Above / range
          </span>
          dashed step, only for those amounts
        </span>
      </div>
    </CommonModal>
  );
};

export default ApprovalChainModal;
