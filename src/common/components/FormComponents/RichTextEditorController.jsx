import React, { Fragment, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import JoditEditor from 'jodit-react';

const RichTextEditorController = ({
  control = {},
  name = '',
  defaultValue = '',
  placeholder = null,
  hideErrorMessage = false,
  minHeight = '',
  isReadOnly = false
}) => {
  const editor = useRef(null);
  const getPlaceholderTextFromName = (name) => {
    const lastName = (name || '').trim().split('.').pop().trim();
    return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
  };
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Fragment>
          <JoditEditor
            key={name}
            ref={editor}
            config={{
              minHeight: minHeight ? minHeight : 350,
              uploader: {
                insertImageAsBase64URI: true
              },
              readonly: isReadOnly
            }}
            value={value}
            onBlur={(newContent) => onChange(newContent)}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
          />
          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default RichTextEditorController;

