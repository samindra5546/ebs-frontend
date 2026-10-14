// --- third-party packages ---
import React from 'react';
import { Button } from 'react-bootstrap';

// --- other modules ---
import { FORM_TEXTS } from '@accounting/utils/formText';

/**
 * Reset + Submit/Update row for the admin pages' inline create/update forms,
 * laid out like accounting's (e.g. create-or-update-currency). Must sit inside
 * the <form>; the submit button is the form's submit.
 */
const AdminFormActions = ({
  isUpdating = false,
  isSaving = false,
  onReset,
  submitDisabled = false,
  resetDisabled = false,
  // Override the create/update wording, e.g. a permission grid that is
  // always "saved" and "reset", never created.
  submitText,
  resetText,
  testIdPrefix = 'admin-form'
}) => {
  const submitLabel =
    submitText ?? (isUpdating ? FORM_TEXTS.UPDATE : FORM_TEXTS.SUBMIT);
  const resetLabel =
    resetText ?? (isUpdating ? FORM_TEXTS.RESET : FORM_TEXTS.CLEAR);
  const busyLabel = isUpdating ? 'Updating...' : 'Saving...';

  return (
    <div className="d-flex align-items-center justify-content-center gap-3 mt-2">
      <Button
        type="button"
        variant="danger"
        disabled={isSaving || resetDisabled}
        data-testid={`${testIdPrefix}-reset`}
        onClick={onReset}>
        {resetLabel}
      </Button>
      <Button
        type="submit"
        variant="success"
        disabled={isSaving || submitDisabled}
        data-testid={`${testIdPrefix}-submit`}>
        {isSaving ? busyLabel : submitLabel}
      </Button>
    </div>
  );
};

export default AdminFormActions;
