import JoditEditor from 'jodit-react';
import React from 'react';
import { Controller } from 'react-hook-form';

const MyJoditEditor = ({ control, value = '', name }) => {
  const handleCleanup = (content) => {
    const cleanedContent = content.replace(
      /<p>(\s|&nbsp;)*<br>(\s|&nbsp;)*<\/p>/gi,
      ''
    );

    return cleanedContent;
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={value}
      render={({ field }) => (
        <JoditEditor
          config={{
            minHeight: 200,
            uploader: {
              insertImageAsBase64URI: true
            }
          }}
          value={field.value}
          onBlur={(newValue) => {
            const cleanedValue = handleCleanup(newValue);
            field.onChange(cleanedValue);
          }}
        />
      )}
    />
  );
};

export default MyJoditEditor;
