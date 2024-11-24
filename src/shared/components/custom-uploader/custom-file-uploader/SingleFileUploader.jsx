import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import FileRejectionList from '../common/FileRejectionList';
import FilePreviewItem from './FilePreviewItem';
import { MBToBytes } from '../../../utils/helperUtils';

/**
 * Uploads a single image file using react-hook-form and react-dropzone.
 * Supports:
 * - File type restrictions
 * - Max file size validation
 * - Customizable button text
 * - File preview with remove
 */
export function SingleFileUploader({
  control,
  name,
  isDisabled = false,
  btnText = 'Browse',
  maxSizeInMb,
  acceptedFileTypes
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const { getRootProps, getInputProps, fileRejections } = useDropzone({
          noDrag: false,
          multiple: false,
          disabled: isDisabled,
          noClick: isDisabled,
          accept: acceptedFileTypes,
          onDrop: useCallback(
            (acceptedFiles) => {
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: maxSizeInMb ? MBToBytes(maxSizeInMb) : Infinity,
          maxFiles: 1
        });

        return (
          <div className="single-file-uploader">
            {/* Uploader button  */}
            <div>
              <div
                role="button"
                aria-disabled={isDisabled}
                className={`file-upload-button ${isDisabled && 'disabled'}`}>
                <div {...(!isDisabled ? getRootProps() : {})}>
                  {!isDisabled && <input {...getInputProps()} />}
                  {btnText}
                </div>
              </div>
            </div>

            {/* Preview  */}
            {value && (
              <FilePreviewItem value={value} onDelete={() => onChange(null)} />
            )}

            <FileRejectionList fileRejections={fileRejections} />

            {error && <p className="error-message">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

