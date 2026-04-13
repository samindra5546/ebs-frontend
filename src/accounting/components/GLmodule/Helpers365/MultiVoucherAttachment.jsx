import React, { useState } from 'react';
import Dropzone from 'react-dropzone';
import { Controller } from 'react-hook-form';
import { MdClose } from 'react-icons/md';

import './__common_styles_365.css';

const formatFileSize = (bytes) => {
  if (!bytes) return '';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const v = (bytes / Math.pow(1024, i)).toFixed(2);
  return `${v} ${['B', 'KB', 'MB', 'GB'][i]}`;
};

const extColors = {
  pdf: '#DE2429',

  png: '#F2C3B9',
  jpg: '#D2E0D3',
  jpeg: '#D6CBBF',

  xls: '#28BE7E',
  csv: '#0D6A35',
  xlsx: '#1AB066',

  default: 'var(--primary)'
};

const MultiVoucherAttachment = ({
  fileType = {
    'image/*': ['.png', '.jpeg', '.jpg', '.pdf'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
      '.xlsx'
    ],
    'application/vnd.ms-excel': [
      '.xls',
      '.xlt',
      '.xlm',
      '.xla',
      '.xlc',
      '.xlw'
    ],
    'text/csv': ['.csv', '.tsv']
  },
  control,
  name,
  isMultipleFileUploadAllowed = true,
  disableClearAddBtn = false,
  customStyle = {}
}) => {
  const [duplicateError, setDuplicateError] = useState('');
  const [sizeError, setSizeError] = useState('');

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

    const oversize = acceptedFiles.find((f) => f.size > 5 * 1024 * 1024);
    if (oversize) {
      setSizeError(`File "${oversize.name}" exceeds 5MB limit.`);
      return;
    }

    const duplicate = acceptedFiles.find((n) =>
      currentValue.some((ex) => ex.name === n.name)
    );

    if (duplicate) {
      setDuplicateError(`You already selected: ${duplicate.name}`);
      return;
    }

    const normalized = normalizeFiles(acceptedFiles);
    const updated = [...currentValue, ...normalized];

    onChange(updated);
  }

  const handleDelete = (index, value, onChange) => {
    const updated = value?.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={[]} //----------------
      render={({ field: { onChange, value } }) => (
        <>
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

                {/* --------- Upload UI --------- */}
                {(!value || value.length === 0) && (
                  <div
                    className="dropzone__selector d-flex flex-column justify-content-center align-items-center"
                    style={{
                      opacity: disableClearAddBtn ? 0.6 : 1
                    }}>
                    <span className="text-muted text-wrap fs-12 text-center">
                      Drag & Drop multiple files <br />
                      [Only Image / PDF / Excel — max 5MB each]
                    </span>

                    <button
                      disabled={disableClearAddBtn}
                      type="button"
                      onClick={open}
                      className={`btn btn-success small-upload-btn p-0 px-5`}>
                      Upload
                    </button>
                  </div>
                )}

                {/* -------- Attached Files -------- */}
                {value?.length > 0 && (
                  <div className="p-1 d-flex gap-1 flex-column">
                    {value?.map((att, i) => (
                      <div
                        className="p-1 d-flex align-items-center text-wrap"
                        key={i}
                        style={{
                          borderRadius: '0.625rem',
                          wordBreak: 'break-all',
                          backgroundColor:
                            extColors[att.ext] || extColors.default
                        }}>
                        <span
                          style={{
                            wordBreak: 'break-all',
                            flex: 1,
                            marginRight: '0.5rem',
                            color:
                              extColors[att.ext] === extColors.xlsx ||
                              extColors[att.ext] === extColors.pdf
                                ? '#fff'
                                : null
                          }}
                          title={`${att.name} (${att.size})`}>
                          {`${att.name} (${att.size})`}
                        </span>
                        <MdClose
                          size={16}
                          style={{
                            backgroundColor: '#333',
                            color: '#fff',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            flexShrink: 0
                          }}
                          onClick={() => handleDelete(i, value, onChange)}
                        />
                      </div>
                    ))}
                  </div>
                )}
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
        </>
      )}
    />
  );
};

export default MultiVoucherAttachment;

