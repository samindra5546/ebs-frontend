import React, { useState } from 'react';

const CEditor = ({ editorData, setEditorData }) => {
  const handleEditorChange = (event, editor) => {
    const data = editor.getData();
    setEditorData(data);
  };

  return (
    <div>
      {/* <CKEditor
        editor={ClassicEditor}
        data={editorData}
        onChange={handleEditorChange}
      /> */}
    </div>
  );
};

export default CEditor;
