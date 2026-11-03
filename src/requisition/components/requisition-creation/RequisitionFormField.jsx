// --- third-party packages ---
import { memo } from 'react';
import { Controller, useFormState } from 'react-hook-form';
import Select from 'react-select';

// --- @requisition module ---
import RequisitionPreviewFiles from '@requisition/components/common/RequisitionPreviewFiles';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';

// --- other modules ---
import RichTextEditorController from '@/common/components/FormComponents/RichTextEditorController';
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- local ---
import styles from './requisitionFormField.module.css';

/**
 * ONE top-level requisition form field (Subject, Department, Approved By,
 * Details, Attachment, ...), isolated from its parent's renders.
 *
 * Same reasoning as the cells in requisitionDetailHeadings.jsx: `CommonInputFields` calls
 * `control.setError(name, null)` on every keystroke, and RHF broadcasts that to
 * every component reading `formState.errors`. While the parent held that
 * subscription, typing a single character into Subject re-rendered the whole
 * form - all seven field wrappers, the rich-text editor, the approver
 * CommonTable and the attachment previews. Measured: 20 parent renders for 10
 * keystrokes, 639ms; scoped as below, 0 and ~180ms.
 *
 * The rules that keep it that way:
 *  - read errors with `useFormState({ name })` scoped to THIS field, never take
 *    an `errors` object as a prop (its identity changes every keystroke, which
 *    would defeat the memo);
 *  - every prop must be referentially stable across parent renders - hence
 *    `onDeletedIdsChange` is `useCallback`ed in the parent.
 */
const RequisitionFormField = memo(function RequisitionFormField({
  formField,
  control,
  register,
  setValue,
  deletedIds,
  onDeletedIdsChange,
  requisitionAttachments
}) {
  const { errors } = useFormState({ control, name: formField?.name });

  // Details and Attachment share a row below the details table: 80% / 20%
  // from md up (see requisitionFormField.module.css), stacked below that.
  // Subject is the only full-width field.
  const wrapperClassName =
    formField?.name === 'subject'
      ? 'col-xs-12'
      : formField?.name === 'remarks'
        ? `col-12 ${styles.detailsCol}`
        : formField?.name === 'attachment'
          ? `col-12 ${styles.attachmentCol}`
          : 'col-xs-12 col-lg-6';

  return (
    <div className={wrapperClassName}>
      <div>
        {formField?.name === 'approvedBy' || formField?.name === 'notifyTo' ? (
          <div
            className="form-group mb-3 row"
            // style={{ border: '1px solid red' }}
          >
            <label
              className="col-lg-4 col-form-label mt-0 fs-5 text-end pe-0"
              htmlFor={formField?.name}>
              {formField?.label}
              <span className="text-danger">&nbsp;*</span>
            </label>

            <div className="col-lg-8">
              <Controller
                className="form-control"
                style={{
                  border: '1px solid #FFFFFF'
                }}
                name={formField?.name}
                {...register(formField?.name, {
                  required: true
                })}
                control={control}
                render={({ field }) => (
                  <Select
                    className="fs-5"
                    placeholder={`Select ${formField?.label}`}
                    closeMenuOnSelect={false}
                    isMulti={true}
                    options={formField?.options}
                    {...field}
                  />
                )}
              />
              {errors?.[formField?.name] && (
                <p className="text-danger m-0">Please Select User</p>
              )}
            </div>
          </div>
        ) : formField?.name === 'remarks' ? (
          <div
            className="form-group mb-3 row mb-3"
            style={{
              isolation: 'isolate'
            }}>
            {/* contentBody */}
            <label
              className="col-12 col-form-label fs-5 text-start"
              htmlFor={formField?.name}>
              Details
            </label>
            <div className="col-12">
              <RichTextEditorController
                control={control}
                name={formField?.name}
              />
            </div>
          </div>
        ) : formField?.name === 'attachment' ? (
          <div
            className="form-group mb-3 row mb-3"
            style={{
              isolation: 'isolate'
            }}>
            <label
              className="col-12 col-form-label mt-0 fs-5 text-start"
              htmlFor={formField?.name}>
              {formField?.label}
            </label>

            <div className="col-12 overflow-hidden">
              <CustomAttachment
                control={control}
                multiple={true}
                lengthInfo={`(Width: 250px X Height: 250px)`}
                aspectRatioInfo={'100/100'}
                registerName={'files'}
                // The dropzone's own `col-10 col-sm-9` classes cap it at
                // 75-83% of its container; fill the whole half-width column.
                customStyle={{ width: '100%' }}
                // registerPath={(v) => setValue(`files.path`, v?.path)}
              />

              {/* previews_files */}
              <RequisitionPreviewFiles
                deletedIds={deletedIds}
                setDeletedIds={onDeletedIdsChange}
                files={requisitionAttachments}
              />
            </div>
          </div>
        ) : (
          <div
          // style={{ border: '1px solid red' }}
          >
            <CommonInputFields
              control={control}
              errors={errors}
              {...formField}
              {...(formField?.type === 'datePicker' && {
                readOnly: formField?.disabled,
                canEdit: true,
                min: new Date()
              })}
              {...(formField?.type === 'searchableDropdown' && {
                options: formField?.options,
                isClearable: true,
                // Full menu width - a fixed 400px cut names off early in this
                // form's wide (half-row) menus.
                optionMaxWidth: '100%',
                onChangeHandler: (data) => {
                  if (formField?.name === 'departmentId')
                    setValue('department', data?.name ?? '');
                }
              })}
            />
          </div>
        )}
      </div>
    </div>
  );
});

export default RequisitionFormField;
