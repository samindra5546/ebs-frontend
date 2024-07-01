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
    'selectall',
    'preview',
    'source'
  ];

  const bodyEditorConfig = {
    minHeight: 350,
    buttons: editorButtons,
    buttonsXS: editorButtons,
    buttonsSM: editorButtons,
    buttonsMD: editorButtons,
    toolbarButtonSize: 'middle',
    toolbarSticky: true,
    saveModeInStorage: true,
    showTooltip: true,
    showTooltipDelay: 100,
    askBeforePasteFromWord: false,
    pasteFromWord: {
      enable: true,
      convertUnitsToPixel: true
    },
    beautifyHTML: false,
    defaultActionOnPaste: 'insert_as_html'
    // /**
    //  * Ask before paste HTML in WYSIWYG mode
    //  */
    // askBeforePasteHTML: true,

    // /**
    //  * When the user inserts a snippet of HTML, the plugin will prompt for the insertion method.
    //  * If the user inserts the same fragment again, the previously selected option will be used without prompting for confirmation.
    //  */
    // memorizeChoiceWhenPasteFragment: true,

    // /**
    //  * Handle pasted text - similar to HTML
    //  */
    // processPasteHTML: true,
    // /**
    //  * Show the paste dialog if the html is similar to what MSWord gives when copying.
    //  */
    // // askBeforePasteFromWord: true,

    // /**
    //  * Handle pasting of HTML - similar to a fragment copied from MSWord
    //  */
    // // processPasteFromWord: true,

    // /**
    //  * Default insert method from word, if not define, it will use defaultActionOnPaste instead
    //  */
    // defaultActionOnPasteFromWord: 'insert_as_html'
  };
  return (
    <JoditEditor
      value={value}
      onBlur={(value) => onChange(value)}
      config={bodyEditorConfig}
    />
  );
};

export default CustomEditor;
