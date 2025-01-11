import React from 'react';
import { Controller } from 'react-hook-form';
import { RootRichtextEditor } from './CustomEditor';

const MyJoditEditor = ({ control, value = '', name }) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={value}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <>
          <RootRichtextEditor value={value} onChange={onChange} />
          {error && <p className="text-danger">{error.message}</p>}
        </>
      )}
    />
  );
};

export default MyJoditEditor;
