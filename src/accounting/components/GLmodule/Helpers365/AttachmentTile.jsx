import React from 'react';
import { MdClose, MdInsertDriveFile } from 'react-icons/md';

const EXT_COLORS = {
  pdf: '#DE2429',
  png: '#F2C3B9',
  jpg: '#D2E0D3',
  jpeg: '#D6CBBF',
  xls: '#28BE7E',
  csv: '#0D6A35',
  xlsx: '#1AB066',
  default: 'var(--primary)'
};

const LIGHT_TEXT_EXT = new Set(['xlsx', 'pdf']);

const AttachmentTile = ({ name, size, ext, onRemove }) => {
  const bg = EXT_COLORS[ext] || EXT_COLORS.default;
  const textColor = LIGHT_TEXT_EXT.has(ext) ? '#fff' : 'inherit';

  return (
    <div
      className="position-relative d-flex flex-column align-items-center justify-content-center text-center"
      title={`${name} (${size})`}
      style={{
        width: '6rem',
        minHeight: '6rem',
        borderRadius: '0.625rem',
        backgroundColor: bg,
        color: textColor,
        padding: '0.5rem'
      }}>
      <MdClose
        size={16}
        onClick={onRemove}
        style={{
          position: 'absolute',
          top: '0.25rem',
          right: '0.25rem',
          backgroundColor: '#333',
          color: '#fff',
          borderRadius: '50%',
          cursor: 'pointer',
          flexShrink: 0
        }}
      />
      <MdInsertDriveFile size={28} style={{ opacity: 0.85 }} />
      <span
        style={{
          fontSize: '0.7rem',
          wordBreak: 'break-all',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          marginTop: '0.25rem'
        }}>
        {name}
      </span>
      <span style={{ fontSize: '0.65rem', opacity: 0.85 }}>{size}</span>
    </div>
  );
};

export default AttachmentTile;
