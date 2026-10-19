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

function Field({ label, children, full = false }) {
  return (
    <div className={full ? `${styles.field} ${styles.full}` : styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
    </div>
  );
}

function Text({ value }) {
  return hasText(value) ? (
    <p className={styles.value}>{value}</p>
  ) : (
    <p className={`${styles.value} ${styles.empty}`}>-</p>
  );
}

function People({ users }) {
  if (!users?.length) return <Text />;

  return (
    <div className={styles.chips}>
      {users.map((user) => (
        <span key={user?.id} className={styles.chip} title={user?.email}>
          {user?.name ?? user?.email}
        </span>
      ))}
    </div>
  );
}

/**
 * The View screen's header block, as read-only text rather than a grid of
 * disabled inputs: a small muted label above a bold value.
 *
 * Display only - it reads the already-loaded requisition and dropdown option
 * lists, and writes nothing. Option lists come in through `formFields` (the
 * same config the create/update screens use) so the id -> name lookups stay in
 * one place.
 */
export default function RequisitionViewDetails({
  formFields,
  requisitionData,
  approvers,
  notifyTo
}) {
  const optionsFor = (name) =>
    formFields?.find((field) => field?.name === name)?.options;

  const data = requisitionData ?? {};
  const attachments = data?.requisitionAttachments;

  return (
    <div className={styles.panel}>
      <div className={styles.grid}>
        <Field label="Requisition Code">
          <Text value={data?.requisitionCode} />
        </Field>
        <Field label="Requisition Date">
          <Text value={formatDatewithMonth(data?.requisitionDate)} />
        </Field>

        <Field label="Subject" full>
          <Text value={data?.subject} />
        </Field>

        {/* Short values go in pairs; Approver / Notify To can hold many names
            and, left in a half-width cell, stretch their whole grid row (and
            leave a big gap beside them), so they get a full-width row each. */}
        <Field label="Required Date">
          <Text value={formatDatewithMonth(data?.requiredDate)} />
        </Field>
        <Field label="Department">
          <Text value={data?.department} />
        </Field>
        <Field label="Requisition Type">
          <Text
            value={optionName(optionsFor('requisitionType'), data?.requisitionType)}
          />
        </Field>
        <Field label="Priority">
          <Text value={optionName(optionsFor('priority'), data?.priority)} />
        </Field>
        {/* Only "Advance" requisitions carry a partner type. */}
        {hasText(data?.partnerTypeName) && (
          <Field label="Partner Type">
            <Text value={data?.partnerTypeName} />
          </Field>
        )}
        {/* Only when the requisition actually has a partner. */}
        {hasText(data?.partnerId) && (
          <Field label="Partner">
            <Text value={data?.partnerName} />
          </Field>
        )}

        {/* Only when the requisition is linked to a Purchase requisition. */}
        {hasText(data?.requisitionRefName) && (
          <Field label="Purchase Reference">
            <Text value={data?.requisitionRefName} />
          </Field>
        )}

        {/* Only "Advance" requisitions carry a purpose. */}
        {hasText(data?.advancePurposeName) && (
          <Field label="Advance Purpose">
            <Text value={data?.advancePurposeName} />
          </Field>
        )}

        <hr className={styles.divider} />

        <Field label="Approver" full>
          <People users={approvers} />
        </Field>
        <Field label="Notify To" full>
          <People users={notifyTo} />
        </Field>

        {hasText(data?.remarks) && (
          <Field label="Details" full>
            <div
              className={styles.richText}
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(data?.remarks)
              }}
            />
          </Field>
        )}

        {attachments?.length > 0 && (
          <Field label="Attachments" full>
            <RequisitionPreviewFiles hideDeleteBtn={true} files={attachments} />
          </Field>
        )}
      </div>
    </div>
  );
}
