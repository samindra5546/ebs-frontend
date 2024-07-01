import React from 'react';
import { Controller } from 'react-hook-form';
import { RootRichtextEditor } from './CustomEditor';

const MyJoditEditor = ({ control, value = '', name }) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={value}
      render={({ field }) => (
        <RootRichtextEditor value={field.value} onChange={field.onChange} />
      )}
    />
  );
};

export default MyJoditEditor;
