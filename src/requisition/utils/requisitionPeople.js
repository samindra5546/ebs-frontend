/**
 * The approvers / notify-to users picked on a saved requisition, as
 * `{ ...user, id, name, email, label, value }` (label = "name <email>", what
 * the PDF prints via convertToString).
 *
 * Read from the RECORD itself (`requisitionApproverRemarks` /
 * `requisitionNotifiers`), with the dropdown user only filling a name or email
 * the record lacks. These used to be the dropdown lists filtered down to the
 * record's ids, so anyone missing from GetDropdownForApprovers /
 * GetDropdownForNotifiers - a list that differs per server and per viewer, or
 * a request that failed - silently vanished from the screen and the PDF while
 * the approver remarks (read from the record) still showed them (2026-11-23).
 *
 * Record order (the approval sequence), one entry per user.
 */

// GUIDs may come back in different cases from the two endpoints.
const idKey = (id) => String(id ?? '').toLowerCase();

const toLabel = (name, email) =>
  name && email ? `${name} <${email}>` : name || email || '';

const pickPeople = (entries, users, { idField, nameField, emailField }) => {
  const userById = new Map(
    (users ?? []).map((user) => [idKey(user?.id), user])
  );
  const seen = new Set();

  return (entries ?? []).flatMap((entry) => {
    const id = entry?.[idField];
    const key = idKey(id);
    if (!key || seen.has(key)) return [];
    seen.add(key);

    const user = userById.get(key);
    const name = entry?.[nameField] || user?.name;
    const email = entry?.[emailField] || user?.email;
    // Nothing readable to show - better no chip than a bare GUID.
    if (!name && !email) return [];

    return [
      { ...user, id, name, email, label: toLabel(name, email), value: id }
    ];
  });
};

export const pickRequisitionApprovers = (requisition, approverUsers) =>
  pickPeople(requisition?.requisitionApproverRemarks, approverUsers, {
    idField: 'approverId',
    nameField: 'approverName',
    emailField: 'approverMail'
  });

// `notifierName` is not confirmed on Get/{id} (saved as notifierId +
// notifierEmail); without it the dropdown name is used, else the email.
export const pickRequisitionNotifiers = (requisition, notifierUsers) =>
  pickPeople(requisition?.requisitionNotifiers, notifierUsers, {
    idField: 'notifierId',
    nameField: 'notifierName',
    emailField: 'notifierEmail'
  });
