import JoditEditor from "jodit-react";

const AppMarkDownEditor = ({ value = "<p></p>", onChange = console.log }) => {
  const editorButtons = [
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "superscript",
    "subscript",
    "ul",
    "ol",
    "outdent",
    "indent",
    "font",
    "fontsize",
    "brush",
    "paragraph",
    "hr",
    "table",
    "link",
    "image",
    "undo",
    "redo",
    "cut",
    "copy",
    "paste",
    "selectall",
  ];

  const bodyEditorConfig = {
    minHeight: 350,
    buttons: editorButtons,
    buttonsXS: editorButtons,
    buttonsSM: editorButtons,
    buttonsMD: editorButtons,
    toolbarButtonSize: "middle",
  };

  return (
    <JoditEditor
      value={value}
      onBlur={(value) => onChange(value)}
      config={bodyEditorConfig}
    />
  );
};

export default AppMarkDownEditor;
