import React from "react";
import JoditEditor from "jodit-react";
import { useRef } from "react";

const RichTextEditor = ({ setValue }) => {
  const editor = useRef(null);
  const handleEditorChange = (event, editor) => {
    const data = editor.getData();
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
      config={config}
      onBlur={(newContent) => setValue(newContent)}
    />
  );
};

export default RichTextEditor;
