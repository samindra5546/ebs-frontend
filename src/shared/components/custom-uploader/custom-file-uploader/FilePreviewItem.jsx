import React from 'react';
import { getFileNameFromUrl } from '../../../utils/helperUtils';

export function FilePreviewItem({ value, onDelete }) {
  return (
    <div className="file-preview-item">
      {value instanceof File && (
        <a
          href={URL.createObjectURL(value)}
          target="_blank"
          rel="noreferrer"
          className="file-preview-item-link">
          {value.name}
        </a>
      )}
      {typeof value == 'string' && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="file-preview-item-link">
          {getFileNameFromUrl(value)}
        </a>
      )}

      {/* Close button */}
      <button
        type="button"
        className="uploader-preview-close-button"
        onClick={onDelete}>
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}

