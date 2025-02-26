import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { FileRejectionList } from './common/FileRejectionList';
import { FilePreviewItem } from './custom-file-uploader/FilePreviewItem';
import { mbToBytes } from './common/utils';

export function CustomImgOrPdfUploader({
  control,
  name,
  isDisabled = false,
  maxSizeInMb = 1
}) {
  const validateFileType = (file) => {
    const validTypes = [
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/pdf'
    ];
    if (!validTypes.includes(file.type)) {
      return {
        code: 'invalid-file-type',
        message: 'File type must be JPG, PNG or PDF'
      };
    }
    return null;
  };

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
          accept: {
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png'],
            'application/pdf': ['.pdf']
          },
          validator: validateFileType,
          onDrop: useCallback(
            (acceptedFiles) => {
              acceptedFiles?.[0] && onChange(acceptedFiles[0]);
            },
            [onChange]
          ),
          maxSize: mbToBytes(maxSizeInMb),
          maxFiles: 1
        });

        return (
          <div className="custom-file-upload">
            {/* upload area */}
            <div
              {...getRootProps()}
              className={`upload-area ${isDisabled ? 'disabled' : ''}`}>
              <input {...getInputProps()} />
              <p
                className="upload-text"
                title={
                  value instanceof File ? value.name : value?.split('/').pop()
                }>
                {value
                  ? value instanceof File
                    ? value.name
                    : value.split('/').pop()
                  : 'Drop your file here or click to browse'}
              </p>
              <span className="browse-text">Browse</span>
              <p className="file-hint">
                Supports: PDF, PNG, JPG (max {maxSizeInMb}MB)
              </p>
            </div>

            {/* preview area */}
            {value && (
              <div className="preview-area">
                <FilePreviewItem
                  value={value}
                  onDelete={() => onChange(null)}
                />
              </div>
            )}

            {/* error messages */}
            <FileRejectionList fileRejections={fileRejections} />
            {error && <p className="error-message">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}

