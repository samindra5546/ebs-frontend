// --- third-party packages ---
import { Table } from 'react-bootstrap';

// --- local ---
import { SetupStatusBadge, SetupStepCircle } from './SetupStatusBadge';
import { stepAnchorId } from './setupStatusMeta';
import { PageBlockedBadge, StepOpenButton, stepNotes } from './SetupStepCard';
import styles from './systemSetup.module.css';

// Compact view: one row per step. The card view carries the instructions.
const SetupStepTable = ({ steps, canOpenStep, onOpenStep }) => (
  <div className={styles.tableCard} data-testid="setup-table">
    {/* Same wrapper CommonTable uses, so the redesign's table rules apply. */}
    <div className="odoo-table-wrap">
      <Table responsive hover className="align-middle">
        <thead>
          <tr>
            <th scope="col" style={{ width: '3.5rem' }}>
              #
            </th>
            <th scope="col">Step</th>
            <th scope="col">Status</th>
            <th scope="col">Current configuration</th>
            <th scope="col">Notes</th>
            <th scope="col" className="text-end">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => {
            // The headline value only; the card view lists them all.
            const [firstDetail] = step.details;
            const details = firstDetail
              ? `${firstDetail.label}: ${firstDetail.value}`
              : '';

            return (
              <tr
                key={step.key}
                id={stepAnchorId(step.key)}
                className={styles.tableRow}
                data-testid={`setup-row-${step.key}`}
                data-status={step.status}>
                <td>
                  <SetupStepCircle step={step} className={styles.tableCircle} />
                </td>
                <td>
                  <div className="fw-semibold">{step.title}</div>
                  {!step.required && (
                    <div className={styles.cellNote}>Optional</div>
                  )}
                </td>
                <td>
                  <div className="d-flex flex-wrap gap-1">
                    <SetupStatusBadge
                      status={step.status}
                      step={step}
                      testId={`setup-row-status-${step.key}`}
                    />
                    {step.strictBlockers?.length > 0 && <PageBlockedBadge />}
                  </div>
                </td>
                <td className={`${styles.cellNote} ${styles.cellWrap}`}>
                  {details || '—'}
                </td>
                <td className={`${styles.cellNote} ${styles.cellWrap}`}>
                  {stepNotes(step).join(' ') || '—'}
                </td>
                <td className="text-end">
                  <StepOpenButton
                    step={step}
                    canOpenStep={canOpenStep}
                    onOpenStep={onOpenStep}
                    compact
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  </div>
);

export default SetupStepTable;
