import React from "react";
import JoditEditor from "jodit-react";
import { useRef } from "react";

const RichTextEditor = ({ setEditorData, editorData }) => {
  const editor = useRef(null);
  const handleEditorChange = (data) => {
    setEditorData(data);
  };

  return (
    <JoditEditor
      ref={editor}
      config={{
        minHeight: 350,
        uploader: {
          insertImageAsBase64URI: true,
        },
      }}
      value={editorData}
      onBlur={(newContent) => handleEditorChange(newContent)}
    />
  );
};

export default RichTextEditor;
