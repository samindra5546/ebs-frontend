import React from "react";
import JoditEditor from "jodit-react";
import { useRef } from "react";

const RichTextEditor = ({ setEditorData, editorData }) => {
  const editor = useRef(null);
  const handleEditorChange = (data) => {
    setEditorData(data);
  };
  const config = {
    toolbarButtonSize: "middle",
    buttons: [
      "source",
      "|",
      "fontsize",
      "font",
      "bold",
      "italic",
      "underline",
      "align",
      "ul",
      "ol",
      "link",
      "image",
      "video",
      "|",
      "table",
      "fullsize",
      "print",
    ],
    buttonsXS: [
      "source",
      "|",
      "fontsize",
      "font",
      "bold",
      "italic",
      "underline",
      "align",
      "ul",
      "ol",
      "link",
      "image",
      "video",
      "|",
      "table",
      "fullsize",
      "print",
    ],
    buttonsMD: [
      "source",
      "|",
      "fontsize",
      "font",
      "bold",
      "italic",
      "underline",
      "align",
      "ul",
      "ol",
      "link",
      "image",
      "video",
      "|",
      "table",
      "fullsize",
      "print",
    ],
    buttonsSM: [
      "source",
      "|",
      "fontsize",
      "font",
      "bold",
      "italic",
      "underline",
      "align",
      "ul",
      "ol",
      "link",
      "image",
      "video",
      "|",
      "table",
      "fullsize",
      "print",
    ],
    placeholder: "Start writing...",
    minHeight: 300,
    spellcheck: true,

  };

  return (
    <JoditEditor
      ref={editor}
      config={{
        minHeight: 400,
        uploader: {
          insertImageAsBase64URI: true
        },
      }}
      value={editorData}
      onBlur={(newContent) => handleEditorChange(newContent)}
    />
  );
};

export default RichTextEditor;
