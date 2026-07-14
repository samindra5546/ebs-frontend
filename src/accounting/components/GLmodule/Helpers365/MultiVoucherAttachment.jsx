import React, { useState } from 'react';
import Dropzone from 'react-dropzone';
import { Controller, useWatch } from 'react-hook-form';

import AttachmentTile from './AttachmentTile';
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
  // Path to the array of ALL rows for the current voucher (e.g.
  // `moduleWiseTransactions.0.moduleWiseTransactionDetails`) - optional, but
  // without it the per-voucher "space left" indicator can't be shown since
  // the 10MB cap is a voucher-wide total, not a per-row one.
  voucherRowsFieldName,
  isMultipleFileUploadAllowed = true,
  disableClearAddBtn = false,
  customStyle = {}
}) => {
  const [duplicateError, setDuplicateError] = useState('');
  const [sizeError, setSizeError] = useState('');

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
        file: f,
        name: f.name,
        size: formatFileSize(f.size),
        ext
      };
    });

  function onDrop(acceptedFiles, onChange, currentValue = []) {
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
      currentValue.some((ex) => ex.name === n.name)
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
    const updated = [...currentValue, ...normalized];

    onChange(updated);
  }

  const handleDelete = (index, value, onChange) => {
    const updated = value?.filter((_, i) => i !== index);
    onChange(updated);
  };

  const renderTile = (att, index, value, onChange) => (
    <AttachmentTile
      key={index}
      name={att.name}
      size={att.size}
      ext={att.ext}
      onRemove={() => handleDelete(index, value, onChange)}
    />
  );

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={[]} //----------------
      render={({ field: { onChange, value } }) => (
        <>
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

          {/* -------- Draggable upload area - always visible -------- */}
          <Dropzone
            disabled={disableClearAddBtn}
            onDrop={(files) => onDrop(files, onChange, value)}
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
                    file, up to {MAX_VOUCHER_ATTACHMENT_SIZE_MB}MB per
                    voucher]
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
            <small className="text-danger form-text text-wrap">
              {sizeError}
            </small>
          )}

          {/* -------- Attached Files (tiles) - below the draggable area -------- */}
          {value?.length > 0 && (
            <div className="p-1 d-flex flex-wrap mt-2" style={{ gap: '0.5rem' }}>
              {value?.map((att, i) => renderTile(att, i, value, onChange))}
            </div>
          )}
        </>
      )}
    />
  );
};

export default MultiVoucherAttachment;
