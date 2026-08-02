import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MdClose, MdCloudUpload } from 'react-icons/md';

// Only the formats the project allows anywhere (see
// src/constants/allowedFileTypes.js). svg/gif/webp/ico/bmp were removed - svg
// especially, since it is XML that can carry <script>. A caller passing
// `formats={['svg']}` now resolves to nothing rather than silently re-admitting
// it, so the ban can't be worked around from a prop.
const MIME_BY_EXT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg'
};

const bytesToMb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);

/**
 * Reusable, configurable single-image uploader.
 *
 * Shows the accepted formats and max size inside the dropzone, validates them
 * via react-dropzone, and renders a compact preview (thumbnail + name + size)
 * with a remove button once a file is chosen. Works with both a freshly picked
 * `File` and an existing image URL string (edit mode).
 *
 * @param {object} props
 * @param {object} props.control - react-hook-form control
 * @param {string} props.name - form field name
 * @param {string} [props.label]
 * @param {boolean} [props.required]
 * @param {string[]} [props.formats] - accepted extensions, e.g. ['png','jpg'].
 *   Limited to the project allowlist; anything else resolves to no MIME type.
 * @param {number} [props.maxSizeInMb]
 * @param {string} [props.recommendedSize] - e.g. '240 × 80 px', shown as a hint
 * @param {boolean} [props.disabled]
 */
export const AccImageUploader = ({
  control,
  name,
  label,
  required = false,
  formats = ['png', 'jpg', 'jpeg'],
  maxSizeInMb = 2,
  recommendedSize,
  disabled = false
}) => {
  const accept = formats.reduce((acc, ext) => {
    const mime = MIME_BY_EXT[ext.toLowerCase()];
    if (mime) acc[mime] = [...(acc[mime] || []), `.${ext.toLowerCase()}`];
    return acc;
  }, {});

  const formatsLabel = formats.map((f) => f.toUpperCase()).join(', ');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        const { getRootProps, getInputProps, isDragActive, fileRejections } =
          useDropzone({
            multiple: false,
            disabled,
            accept,
            maxSize: maxSizeInMb * 1024 * 1024,
            maxFiles: 1,
            onDrop: useCallback(
              (accepted) => accepted?.[0] && onChange(accepted[0]),
              [onChange]
            )
          });

        const isFile = value instanceof File;
        const previewSrc = isFile
          ? URL.createObjectURL(value)
          : typeof value === 'string' && value
            ? value
            : null;
        const rejectionError = fileRejections?.[0]?.errors?.[0];
        const rejectionMsg = rejectionError
          ? rejectionError.code === 'file-too-large'
            ? `File is too large. Maximum allowed size is ${maxSizeInMb} MB.`
            : rejectionError.code === 'file-invalid-type'
              ? `Invalid file type. Allowed formats: ${formatsLabel}.`
              : rejectionError.message
          : null;

        return (
          <div>
            {label && (
              <label className="fs-5 d-block mb-1">
                {label}
                {required && <span className="text-danger"> *</span>}
              </label>
            )}

            {!value ? (
              <div
                {...getRootProps()}
                className={`d-flex flex-column align-items-center justify-content-center text-center rounded p-3 ${
                  isDragActive ? 'border-primary' : ''
                }`}
                style={{
                  border: `1.5px dashed ${
                    isDragActive
                      ? 'var(--primary)'
                      : 'var(--rgba-primary-3, rgba(128,128,128,0.4))'
                  }`,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  minHeight: '4rem',
                  background: 'var(--rgba-primary-1, rgba(128,128,128,0.04))'
                }}>
                <input {...getInputProps()} />
                <MdCloudUpload size={28} className="text-primary mb-1" />
                <span className="fw-semibold" style={{ fontSize: '0.82rem' }}>
                  Click to upload or drag &amp; drop
                </span>
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {formatsLabel} only · Max {maxSizeInMb} MB
                </span>
                {recommendedSize && (
                  <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                    Recommended: {recommendedSize}
                  </span>
                )}
              </div>
            ) : (
              <div
                className="position-relative rounded overflow-hidden"
                style={{
                  border: '1px solid rgba(128,128,128,0.25)',
                  height: '6rem'
                }}>
                <div
                  {...getRootProps()}
                  title={disabled ? undefined : 'Click to replace'}
                  className="d-flex align-items-center justify-content-center h-100 w-100"
                  style={{
                    cursor: disabled ? 'default' : 'pointer',
                    background:
                      'repeating-conic-gradient(rgba(128,128,128,0.08) 0% 25%, transparent 0% 50%) 50% / 14px 14px',
                    padding: '0.5rem',
                    paddingBottom: isFile ? '1.85rem' : '0.5rem'
                  }}>
                  {!disabled && <input {...getInputProps()} />}
                  {previewSrc && (
                    <img
                      src={previewSrc}
                      alt="preview"
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain'
                      }}
                      onLoad={(e) => {
                        if (isFile) URL.revokeObjectURL(e.target.src);
                      }}
                    />
                  )}
                </div>

                {isFile && (
                  <div
                    className="position-absolute bottom-0 start-0 end-0 px-2 py-1 border-top d-flex justify-content-between align-items-center gap-2"
                    style={{
                      background: 'var(--card-bg, #fff)',
                      fontSize: '0.7rem'
                    }}>
                    <span className="text-truncate text-muted">
                      {value.name}
                    </span>
                    <span className="text-muted flex-shrink-0">
                      {bytesToMb(value.size)} MB
                    </span>
                  </div>
                )}

                {!disabled && (
                  <button
                    type="button"
                    title="Remove"
                    className="position-absolute d-inline-flex align-items-center justify-content-center"
                    style={{
                      top: '0.4rem',
                      right: '0.4rem',
                      width: '1.5rem',
                      height: '1.5rem',
                      padding: 0,
                      border: 'none',
                      borderRadius: '50%',
                      background: 'rgba(0, 0, 0, 0.55)',
                      color: '#fff',
                      lineHeight: 1,
                      cursor: 'pointer',
                      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.35)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        'var(--danger, #dc3545)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 0, 0, 0.55)';
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange(null);
                    }}>
                    <MdClose size={14} />
                  </button>
                )}
              </div>
            )}

            {recommendedSize && value && (
              <p className="text-muted m-0 mt-1" style={{ fontSize: '0.7rem' }}>
                Recommended size: {recommendedSize}
              </p>
            )}

            {(error?.message || rejectionMsg) && (
              <p className="form-text text-danger m-0 mt-1">
                {error?.message || rejectionMsg}
              </p>
            )}
          </div>
        );
      }}
    />
  );
};

export default AccImageUploader;

