import JoditEditor from 'jodit-react';
import React from 'react';

function CustomEditor({ value, onChange }) {
  return <RootRichtextEditor value={value} onChange={onChange} />;
}

export const RootRichtextEditor = ({ value, onChange }) => {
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
    'align',
    'font',
    'fontsize',
    'brush',
    'paragraph',
    'hr',
    'table',
    'link',
    // 'image',
    'undo',
    'redo',
    'cut',
    'copy',
    'paste',
    'selectall',
    'preview'
    // 'source'
  ];

  const handleCleanup = (content) => {
    const cleanedContent = content.replace(
      /<p>(\s|&nbsp;)*<br>(\s|&nbsp;)*<\/p>/gi,
      ''
    );

    return cleanedContent;
  };

  const editorConfig = {
    minHeight: 250,
    maxHeight: 400,
    buttons: editorButtons,
    buttonsXS: editorButtons,
    buttonsSM: editorButtons,
    buttonsMD: editorButtons,
    toolbarButtonSize: 'middle',
    toolbarSticky: true,
    saveModeInStorage: true,
    showTooltip: true,
    showTooltipDelay: 100
  };
  return (
    <JoditEditor
      value={value}
      onBlur={(newValue) => {
        const cleanedValue = handleCleanup(newValue);
        onChange(cleanedValue);
      }}
      config={editorConfig}
    />
  );
};

export default CustomEditor;
