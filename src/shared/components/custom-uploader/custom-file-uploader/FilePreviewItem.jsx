import React from 'react';
import { getFileNameFromUrl } from '../../custom-image-uploader/utils';

export default function FilePreviewItem({ value, onDelete }) {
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
        className="uploader-preview-close-button"
        role="button"
        onClick={onDelete}>
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
}

