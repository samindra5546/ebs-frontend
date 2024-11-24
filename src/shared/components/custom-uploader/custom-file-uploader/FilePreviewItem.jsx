import React from 'react';
import { bytesToMB, getFileNameFromUrl } from '../../../utils/helperUtils';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';

export function FilePreviewItem({ value, onDelete }) {
  return (
    <div className="file-preview-item">
      <OverlayTrigger
        placement="bottom"
        delay={{ show: 250, hide: 400 }}
        overlay={
          <Tooltip className="file-preview-tooltip">
            <p className="file-name">
              Name:{' '}
              {value instanceof File ? value.name : getFileNameFromUrl(value)}
            </p>
            {value instanceof File && (
              <p className="file-size"> Size: {bytesToMB(value.size)}MB</p>
            )}
          </Tooltip>
        }>
        <i className="info-icon fa-solid fa-circle-info"></i>
      </OverlayTrigger>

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

