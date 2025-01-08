import JoditEditor from 'jodit-react';
import React, { useMemo } from 'react';
import { clean } from '../utils/cleanHTML';

function CustomEditor({ value, onChange }) {
  return <RootRichtextEditor value={value} onChange={onChange} />;
}

export const RootRichtextEditor = ({ value = '', onChange = () => {} }) => {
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
    'lineHeight',
    'brush',
    'paragraph',
    'hr',
    'table',
    'link',
    'undo',
    'redo',
    'cut',
    'copy',
    'paste',
    'selectall',
    'preview',
    'source'
  ];

  const editorConfig = useMemo(
    () => ({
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
      showTooltipDelay: 100,
      askBeforePasteHTML: false,
      askBeforePasteFromWord: false,
      enter: 'BR'
    }),
    []
  );

  return (
    <JoditEditor
      value={value}
      config={editorConfig}
      onBlur={(newContent) => {
        if (newContent !== '<p><br></p>') {
          onChange(clean(newContent))
        } else {
          onChange('');
        }
      }}
    />
  );
};

export default CustomEditor;
