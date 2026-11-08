// --- @requisition module ---
import RequisitionPreviewFiles from '@requisition/components/common/RequisitionPreviewFiles';

// --- other modules ---
import sanitizeRichText from '@/shared/utils/sanitizeRichText';
import { formatDatewithMonth } from '@/utilities/dateFormatter';

// --- local ---
import styles from './requisitionViewDetails.module.css';

const hasText = (value) =>
  value !== undefined && value !== null && String(value).trim() !== '';

// A dropdown's stored value is an id; show the option's name instead.
const optionName = (options, value) =>
  options?.find((option) => String(option?.id) === String(value))?.name;

function Field({ label, value, className }) {
  return (
    <div className={className ? `${styles.field} ${className}` : styles.field}>
      <dt className={styles.label}>{label}</dt>
      <dd
        className={
          hasText(value) ? styles.value : `${styles.value} ${styles.empty}`
        }>
        {hasText(value) ? value : '-'}
      </dd>
    </div>
  );
}

function People({ label, users }) {
  return (
    <div className={styles.field}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>
        {users?.length ? (
          <span className={styles.chips}>
            {users.map((user) => (
              <span key={user?.id} className={styles.chip} title={user?.email}>
                {user?.name ?? user?.email}
              </span>
            ))}
          </span>
        ) : (
          <span className={styles.empty}>-</span>
        )}
      </dd>
    </div>
  );
}

/**
 * The read-only header of a saved requisition - shared by View and Approval
 * (create and edit keep the form). Plain text, not disabled inputs, so nothing
 * on these screens looks editable.
 *
 * Subject leads, then a dense grid of short facts that fills the row (as many
 * columns as fit), then the people, then the long content.
 */
export default function RequisitionViewDetails({
  requisitionData,
  requisitionTypes,
  priorities,
  approvers,
  notifyTo
}) {
  const data = requisitionData ?? {};
  const attachments = data?.requisitionAttachments;

  // Payment For / Partner (Advance + Payment), Purchase Reference (when
  // linked) and Advance Purpose (Advance) are listed only when the
  // requisition carries them.
  const optionalFacts = [
    { label: 'Payment For', value: data?.partnerTypeName },
    { label: 'Partner', value: data?.partnerName },
    { label: 'Purchase Reference', value: data?.requisitionRefName },
    { label: 'Advance Purpose', value: data?.advancePurposeName }
  ].filter(({ value }) => hasText(value));

  // The PDF has always printed this (`requestedUser`, same Get/{id} record);
  // the screen never showed it until 2026-11-08. A plain name string, so it
  // gets a one-chip list to match Approver / Notify To.
  const requestedBy = hasText(data?.requestedUser)
    ? [{ id: data?.requestedBy ?? 'requested-by', name: data?.requestedUser }]
    : [];

  return (
    <section className={styles.panel} aria-label="Requisition summary">
      <dl className={styles.list}>
        <Field
          label="Subject"
          value={data?.subject}
          className={styles.subject}
        />

        <div className={styles.facts}>
          <Field label="Requisition Code" value={data?.requisitionCode} />
          <Field
            label="Requisition Date"
            value={formatDatewithMonth(data?.requisitionDate)}
          />
          <Field
            label="Required Date"
            value={formatDatewithMonth(data?.requiredDate)}
          />
          <Field
            label="Requisition Type"
            value={optionName(requisitionTypes, data?.requisitionType)}
          />
          <Field
            label="Priority"
            value={optionName(priorities, data?.priority)}
          />
          <Field label="Department" value={data?.department} />
          <Field label="Payment Status" value={data?.paymentStatusName} />
          {optionalFacts.map(({ label, value }) => (
            <Field key={label} label={label} value={value} />
          ))}
        </div>

        <div className={styles.people}>
          <People label="Requested By" users={requestedBy} />
          <People label="Approver" users={approvers} />
          <People label="Notify To" users={notifyTo} />
        </div>

        {hasText(data?.remarks) && (
          <div className={styles.field}>
            <dt className={styles.label}>Details</dt>
            <dd
              className={`${styles.value} ${styles.richText}`}
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(data?.remarks)
              }}
            />
          </div>
        )}

        {attachments?.length > 0 && (
          <div className={styles.field}>
            <dt className={styles.label}>Attachments</dt>
            <dd className={styles.value}>
              <RequisitionPreviewFiles
                hideDeleteBtn={true}
                files={attachments}
              />
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
