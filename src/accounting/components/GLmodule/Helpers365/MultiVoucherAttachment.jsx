import React, { useState } from 'react';
import Dropzone from 'react-dropzone';
import { Table } from 'react-bootstrap';
import { useController, useWatch } from 'react-hook-form';

import AttachmentTile from './AttachmentTile';
import useAccessPermission from '../../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import {
  ALLOWED_ATTACHMENT_TYPES,
  MAX_FILE_SIZE_MB,
  MAX_VOUCHER_ATTACHMENT_SIZE_MB,
  bytesToMB,
  mbToBytes,
  sumRowsAttachmentBytes
} from './batchVoucherConfig';
import './__common_styles_365.css';

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const v = (bytes / Math.pow(1024, i)).toFixed(2);
  return `${v} ${['B', 'KB', 'MB', 'GB'][i]}`;
};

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
  disableClearAddBtn = false,
  customStyle = {}
}) => {
  const [duplicateError, setDuplicateError] = useState('');
  const [sizeError, setSizeError] = useState('');

  // Same TaxPermission gate the row table itself uses (Voucher365.jsx /
  // EntryTable.jsx) - per-attachment Ex. Tax only shows up for users who can
  // already see the row-level Ex. Tax column.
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
        isIgnore: false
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
      (f) => f.size > mbToBytes(MAX_FILE_SIZE_MB)
    );
    if (oversize) {
      setSizeError(
        `File "${oversize.name}" exceeds ${MAX_FILE_SIZE_MB}MB limit.`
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
    setAttachment([...value, ...normalized]);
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
  // of the row's own Ex. Tax checkbox - so a single row's files can be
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
                    Ex. Tax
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
              className: 'dropzone dropzone-custom-class',
              style: {
                ...customStyle
              }
            })}>
            <input {...getInputProps()} />

            <div
              className="dropzone__selector d-flex flex-column justify-content-center align-items-center"
              style={{
                opacity: disableClearAddBtn ? 0.6 : 1
              }}>
              <span className="text-muted text-wrap fs-12 text-center">
                Drag & Drop multiple files <br />
                [Only Image / PDF / Excel — max {MAX_FILE_SIZE_MB}MB per
                file, up to {MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB per voucher]
              </span>

              <button
                disabled={disableClearAddBtn}
                type="button"
                onClick={open}
                className={`btn btn-success small-upload-btn p-0 px-5`}>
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
                  Ex. Tax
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
