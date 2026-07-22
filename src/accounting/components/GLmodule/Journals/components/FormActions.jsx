import { Button } from 'react-bootstrap';
import CommonModal from '@/accounting/components/common/CommonModal';
import styles from '../../Journals.module.css';

/**
 * Form footer: the "Select All (Exclude From Tax)" toggle (a frontend-only
 * convenience that checks/unchecks every row's own Ex. Tax box - its value
 * is never sent to the API, see useVoucherSubmit.js), the action buttons
 * (Save/Update Template, Reset/Clear, Submit/Update), and the template-name modal.
 * Disabled states mirror the in-flight mutation/loading flags.
 */
export default function FormActions({
  hasExcludePermission,
  isReady,
  watch,
  handleIsIgnore,
  hasInvoiceId,
  isDirty,
  resetForm,
  handleTemplateValidation,
  templateUpdateInProgress,
  journalSubmitLoading,
  attachmentLoading,
  attachmentUpdateLoading,
  journalUpdateLoading,
  saveTempModal,
  setSaveTempModal,
  tempName,
  setTempName,
  templateLoading,
  handleTemplateUpdate,
  handleTemplateAdd
}) {
  const busy =
    templateUpdateInProgress ||
    journalSubmitLoading ||
    attachmentLoading ||
    attachmentUpdateLoading ||
    journalUpdateLoading;

  return (
    <>
      {hasExcludePermission && (
        <div
          className={`d-flex align-items-center justify-content-end tiles-card multi-voucher-buttons ${
            styles['table-container']
          } ${isReady ? '' : styles['blur']}`}>
          <input
            type="checkbox"
            className="form-check-input"
            id="val-isIgnore"
            name="val-isIgnore"
            checked={watch('isIgnore')}
            onChange={handleIsIgnore}
          />
          <label
            className="col-form-label px-3 fw-bold text-primary"
            htmlFor="val-isIgnore"
            title="Checks or unchecks every row's own Ex. Tax box below - a shortcut only, not sent to the server on its own.">
            Select All (Exclude From Tax)
          </label>
        </div>
      )}

      <div className="d-flex align-items-center justify-content-center pt-3 gap-3 mb-3">
        {watch('templateId') && (
          <Button
            type="button"
            variant="warning"
            onClick={handleTemplateValidation}
            disabled={
              templateUpdateInProgress ||
              journalSubmitLoading ||
              attachmentLoading
            }>
            Update Template
          </Button>
        )}

        {/* {!watch('templateId') && (
          <Button
            type="button"
            variant="warning"
            onClick={handleTemplateValidation}
            disabled={busy || !isDirty}>
            Save Template
          </Button>
        )}

        <Button
          type="button"
          variant="danger"
          onClick={resetForm}
          disabled={busy || !isDirty}>
          {hasInvoiceId ? 'Reset' : 'Clear'}
        </Button> */}

        <Button type="submit" variant="success" disabled={busy || !isDirty}>
          {hasInvoiceId ? 'Update' : 'Submit'}
        </Button>
      </div>

      <CommonModal show={saveTempModal}>
        <label className="col-4 col-form-label" htmlFor="val-templateName">
          Template Name
          <span className="text-danger">&nbsp;*</span>
        </label>
        <div className="col-12">
          <input
            type="text"
            className="form-control"
            id="val-templateName"
            name="val-templateName"
            placeholder="Enter Template Name"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
          />
        </div>
        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="button"
            className="btn btn-danger mt-2"
            onClick={() => {
              if (!watch(`templateId`)) setTempName('');
              setSaveTempModal(false);
            }}
            disabled={templateLoading}>
            Cancel
          </button>

          <Button
            type="button"
            variant="primary"
            className="mt-2"
            onClick={() => {
              watch('templateId')
                ? handleTemplateUpdate()
                : handleTemplateAdd();
            }}
            disabled={templateLoading || !tempName}>
            Save
          </Button>
        </div>
      </CommonModal>
    </>
  );
}
