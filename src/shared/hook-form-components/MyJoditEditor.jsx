import React from 'react';
import { Controller } from 'react-hook-form';
import { RootRichtextEditor } from './CustomEditor';

const MyJoditEditor = ({ control, value = '', name }) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={value}
      render={({ field, fieldState: { error } }) => (
        <>
          <RootRichtextEditor value={field.value} onChange={field.onChange} />
          {error && <p className="text-danger">{error.message}</p>}
        </>
      )}
    />
  );
};

export default MyJoditEditor;
