// --- third-party packages ---
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Dropzone from 'react-dropzone';
import { useController, useWatch } from 'react-hook-form';

// --- @accounting module ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- other modules ---
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import AttachmentTile from './AttachmentTile';
import {
  ALLOWED_ATTACHMENT_TYPES,
  MAX_FILE_SIZE_MB,
  MAX_VOUCHER_ATTACHMENT_SIZE_MB,
  bytesToMB,
  formatFileSize,
  mbToBytes,
  sumRowsAttachmentBytes
} from './batchVoucherConfig';
import './__common_styles_365.css';

const MultiVoucherAttachment = ({
  fileType = ALLOWED_ATTACHMENT_TYPES,
  control,
  name,
  // Path to this row's deleted-existing-attachment-ids field (e.g.
  // `transactionDetailsGlobals.2.deletedAttachmentIds`) - optional (unused/
  // no-op in create mode, since there's nothing existing to delete), only
  // meaningful once `name`'s array contains isExisting items.
  deletedIdsName,
  // Path to the array of ALL rows for the current voucher - optional, but
  // without it the per-voucher "space left" indicator can't be shown since
  // the 10MB cap is a voucher-wide total, not a per-row one.
  voucherRowsFieldName,
  isMultipleFileUploadAllowed = true,
  /**
   * Hard cap on how many files this field may hold. `null` = unlimited, which
   * is what the voucher rows use.
   *
   * Needed because `isMultipleFileUploadAllowed` only limits one file PER
   * DROP - it is handed to Dropzone's `multiple`, and `onDrop` appends, so two
   * separate drops still accumulate two files. A caller that genuinely holds
   * one file (a single statement, say) has to say so here.
   */
  maxFiles = null,
  /**
   * How the accepted types are described in the prompt. Defaults to the
   * voucher wording; a caller that NARROWS `fileType` should narrow this to
   * match, or the prompt advertises types the dropzone will reject.
   */
  fileTypeLabel = 'Image / PDF / Excel',
  /**
   * isIgnore given to each NEWLY dropped file. The voucher rows pass `true`
   * (via RowAttachmentModal) - a new attachment is excluded from tax until the
   * user ticks its "Incl. Tax" box, same as a new row. Defaults to `false` so
   * the non-voucher consumers (revenue AddFiles, OTA reconciliation) are
   * untouched. Already-uploaded attachments keep their saved value.
   */
  newAttachmentIsIgnore = false,
  // Per-file size cap in MB. Falls back to the voucher default
  // (`MAX_FILE_SIZE_MB` in batchVoucherConfig) when a caller does not pass one.
  maxFileSizeMB = MAX_FILE_SIZE_MB,
  disableClearAddBtn = false,
  customStyle = {}
}) => {
  const [duplicateError, setDuplicateError] = useState('');
  const [sizeError, setSizeError] = useState('');

  // Same TaxPermission gate the row table itself uses (Voucher365.jsx /
  // EntryTable.jsx) - per-attachment Incl. Tax only shows up for users who can
  // already see the row-level Incl. Tax column.
  const { hasPermission: shouldShowTaxColumn } = useAccessPermission(
    AccountingComponentCode.TaxPermission
  );

  const {
    field: { onChange: setAttachment, value: attachmentValue }
  } = useController({ control, name, defaultValue: [] });

  // Guard against subscribing when no deletedIdsName is given, same pattern
  // as the voucherRowsFieldName useWatch below.
  const {
    field: { onChange: setDeletedIds, value: deletedIdsValue }
  } = useController({
    control,
    name: deletedIdsName || '__unusedDeletedAttachmentIds__',
    defaultValue: [],
    disabled: !deletedIdsName
  });

  // Guard against useWatch subscribing to the whole form when no field name
  // is given - `disabled` alone isn't a reliable enough guarantee.
  const watchedRows = useWatch({
    control,
    name: voucherRowsFieldName || '__unusedVoucherRowsWatch__',
    disabled: !voucherRowsFieldName
  });

  const maxVoucherBytes = mbToBytes(MAX_VOUCHER_ATTACHMENT_SIZE_MB);
  const usedBytes = voucherRowsFieldName
    ? sumRowsAttachmentBytes(watchedRows)
    : null;
  const remainingBytes =
    usedBytes != null ? Math.max(maxVoucherBytes - usedBytes, 0) : null;

  const normalizeFiles = (files = []) =>
    files.map((f) => {
      const ext = f.name.split('.').pop().toLowerCase();

      return {
        isExisting: false,
        file: f,
        name: f.name,
        size: formatFileSize(f.size),
        ext,
        isIgnore: newAttachmentIsIgnore
      };
    });

  const value = attachmentValue ?? [];
  // Index-annotated so remove handlers always operate on the real index in
  // the full mixed array, not a filtered sub-list's own index.
  const indexed = value.map((att, idx) => ({ att, idx }));
  const existingItems = indexed.filter(({ att }) => att?.isExisting);
  const newItems = indexed.filter(({ att }) => !att?.isExisting);

  function onDrop(acceptedFiles) {
    setDuplicateError('');
    setSizeError('');

    if (acceptedFiles?.length === 0) return;

    const oversize = acceptedFiles.find(
      (f) => f.size > mbToBytes(maxFileSizeMB)
    );
    if (oversize) {
      setSizeError(
        `File "${oversize.name}" exceeds ${maxFileSizeMB}MB limit.`
      );
      return;
    }

    const duplicate = acceptedFiles.find((n) =>
      value.some((ex) => ex.name === n.name)
    );

    if (duplicate) {
      setDuplicateError(`You already selected: ${duplicate.name}`);
      return;
    }

    if (usedBytes != null) {
      const incomingBytes = acceptedFiles.reduce((sum, f) => sum + f.size, 0);
      if (usedBytes + incomingBytes > maxVoucherBytes) {
        setSizeError(
          `Adding these files would exceed the ${MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB per-voucher attachment limit (${bytesToMB(remainingBytes).toFixed(2)}MB left).`
        );
        return;
      }
    }

    const normalized = normalizeFiles(acceptedFiles);
    const merged = [...value, ...normalized];

    // Newest wins: at capacity, a fresh drop REPLACES rather than being
    // rejected - dropping a file onto a filled single-file field plainly means
    // "use this one instead". Unlimited (maxFiles null) keeps appending.
    setAttachment(maxFiles ? merged.slice(-maxFiles) : merged);
  }

  const handleDelete = (realIndex) => {
    setAttachment(value.filter((_, i) => i !== realIndex));
  };

  // Existing (already-uploaded) attachments are never deleted immediately -
  // removing the tile just drops it from this row's visible attachment list
  // and defers the actual deletion by tracking its id, sent on the next
  // update submit.
  const handleRemoveExisting = (realIndex) => {
    const target = value[realIndex];
    setAttachment(value.filter((_, i) => i !== realIndex));
    if (deletedIdsName && target?.id != null) {
      setDeletedIds([...(deletedIdsValue ?? []), target.id]);
    }
  };

  // Each attachment (existing or new) carries its own isIgnore - independent
  // of the row's own Incl. Tax checkbox - so a single row's files can be
  // individually marked tax-excluded.
  const handleToggleIgnore = (realIndex) => {
    setAttachment(
      value.map((att, i) =>
        i === realIndex ? { ...att, isIgnore: !att?.isIgnore } : att
      )
    );
  };

  return (
    <>
      {/* -------- Existing (already-uploaded) attachments -------- */}
      {existingItems.length > 0 && (
        <div className="mb-3">
          <div className="text-muted fs-12 mb-1">Existing Attachments</div>
          <Table size="sm" borderless className="mb-0">
            <thead>
              <tr>
                <th style={{ width: '3rem' }}></th>
                <th>File Name</th>
                {shouldShowTaxColumn && (
                  <th className="text-center" style={{ width: '5rem' }}>
                    Incl. Tax
                  </th>
                )}
                <th style={{ width: '3rem' }}></th>
              </tr>
            </thead>
            <tbody>
              {existingItems.map(({ att, idx }) => (
                <AttachmentTile
                  key={att.id ?? idx}
                  isExisting
                  url={att.url}
                  fileName={att.fileName}
                  size={formatFileSize(att.size)}
                  isIgnore={!!att.isIgnore}
                  onToggleIgnore={() => handleToggleIgnore(idx)}
                  onRemove={() => handleRemoveExisting(idx)}
                  showTaxColumn={shouldShowTaxColumn}
                />
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {/* -------- Space-left indicator (voucher-wide, not per-row) -------- */}
      {usedBytes != null && (
        <div className="mb-2">
          <div className="d-flex justify-content-between">
            <small className="text-muted">
              {bytesToMB(usedBytes).toFixed(2)}MB used of{' '}
              {MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB per voucher
            </small>
            <small className={remainingBytes <= 0 ? 'text-danger' : ''}>
              {bytesToMB(remainingBytes).toFixed(2)}MB left
            </small>
          </div>
          <div
            style={{
              height: '0.35rem',
              borderRadius: '0.2rem',
              background: 'var(--rgba-primary-2)',
              overflow: 'hidden'
            }}>
            <div
              style={{
                height: '100%',
                width: `${Math.min((usedBytes / maxVoucherBytes) * 100, 100)}%`,
                background:
                  remainingBytes <= 0 ? 'var(--danger)' : 'var(--primary)'
              }}
            />
          </div>
        </div>
      )}

      {existingItems.length > 0 && (
        <div className="text-muted fs-12 mb-1 mt-2">New Attachments</div>
      )}

      {/* -------- Draggable upload area - always visible -------- */}
      <Dropzone
        disabled={disableClearAddBtn}
        onDrop={onDrop}
        noClick
        accept={fileType}
        multiple={isMultipleFileUploadAllowed}>
        {({ getRootProps, getInputProps, open }) => (
          <div
            {...getRootProps({
              className: 'dropzone dropzone-custom-class attachment-dropzone',
              style: {
                ...customStyle,
                // The content below is in normal flow (it used to be the
                // absolutely-positioned `.dropzone__selector`), so the box now
                // grows to fit it. A consumer `maxHeight` never constrained
                // anything before - absolute content adds no height - but here
                // it would clip the button, so it is neutralised.
                maxHeight: 'none'
              },
              'data-testid': 'attachment-dropzone'
            })}>
            {/* setInputFiles() targets this, so specs never open a native
                file dialog. */}
            <input {...getInputProps()} data-testid="attachment-input" />

            <div
              className="attachment-dropzone-body"
              style={{
                opacity: disableClearAddBtn ? 0.6 : 1
              }}>
              {/* Derived, not hardcoded - a field capped at one file must not
                  invite "multiple", and the per-voucher clause only applies
                  when a voucher's rows are actually being totalled
                  (voucherRowsFieldName, which is what sets usedBytes). */}
              <span className="text-muted text-wrap fs-12 text-center">
                {maxFiles === 1
                  ? 'Drag & Drop a file'
                  : 'Drag & Drop multiple files'}{' '}
                <br />
                [Only {fileTypeLabel} — max {maxFileSizeMB}MB per file
                {usedBytes != null
                  ? `, up to ${MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB per voucher`
                  : ''}
                ]
              </span>

              <button
                disabled={disableClearAddBtn}
                type="button"
                onClick={open}
                data-testid="attachment-upload"
                className="btn btn-success attachment-upload-btn">
                Upload
              </button>
            </div>
          </div>
        )}
      </Dropzone>

      {/* -------- Errors -------- */}
      {duplicateError && (
        <small className="text-danger form-text text-wrap">
          {duplicateError}
        </small>
      )}

      {sizeError && (
        <small className="text-danger form-text text-wrap">{sizeError}</small>
      )}

      {/* -------- New (pending-upload) files -------- */}
      {newItems.length > 0 && (
        <Table size="sm" borderless className="mb-0 mt-2">
          <thead>
            <tr>
              <th style={{ width: '3rem' }}></th>
              <th>File Name</th>
              {shouldShowTaxColumn && (
                <th className="text-center" style={{ width: '5rem' }}>
                  Incl. Tax
                </th>
              )}
              <th style={{ width: '3rem' }}></th>
            </tr>
          </thead>
          <tbody>
            {newItems.map(({ att, idx }) => (
              <AttachmentTile
                key={idx}
                name={att.name}
                size={att.size}
                ext={att.ext}
                isIgnore={!!att.isIgnore}
                onToggleIgnore={() => handleToggleIgnore(idx)}
                onRemove={() => handleDelete(idx)}
                showTaxColumn={shouldShowTaxColumn}
              />
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default MultiVoucherAttachment;
