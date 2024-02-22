import JoditEditor from 'jodit-react';
import React from 'react';

function CustomEditor({ value, onChange }) {
  const editorButtons = [
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'superscript',
    'subscript',
    'ul',
    'ol',
    'outdent',
    'indent',
    'font',
    'fontsize',
    'brush',
    'paragraph',
    'hr',
    'table',
    'link',
    'image',
    'undo',
    'redo',
    'cut',
    'copy',
    'paste',
    'selectall'
  ];

  const bodyEditorConfig = {
    minHeight: 350,
    buttons: editorButtons,
    buttonsXS: editorButtons,
    buttonsSM: editorButtons,
    buttonsMD: editorButtons,
    toolbarButtonSize: 'middle'
  };
  return (
    <JoditEditor
      value={value}
      onBlur={(value) => onChange(value)}
      config={bodyEditorConfig}
    />
  );
}

export default CustomEditor;
