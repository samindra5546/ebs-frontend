import JoditEditor from 'jodit-react';
import React, { Fragment, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import sanitizeRichText from '@/shared/utils/sanitizeRichText';

const RichTextEditorController = ({
  control = {},
  name = '',
  defaultValue = '',
  placeholder = null,
  hideErrorMessage = false,
  minHeight = '',
  isReadOnly = false,
  showCustomButtons = false,
  /**
   * Sanitise the HTML before handing it to Jodit. Opt-in, because most
   * consumers are AUTHORING trusted-by-construction content and sanitising
   * their draft mid-edit would silently rewrite it.
   *
   * Turn this on wherever the editor DISPLAYS stored HTML that another user
   * authored. `readonly: true` is not a security boundary: verified in a
   * browser that `<details open ontoggle>`, `<input autofocus onfocus>`,
   * `<iframe srcdoc>` and `<svg onload>` all execute inside a readonly Jodit.
   *
   * Only safe where the field is NOT submitted back, or the sanitised value
   * would be written over the original on save.
   */
  sanitizeValue = false
}) => {
  const editor = useRef(null);
  const getPlaceholderTextFromName = (name) => {
    const lastName = (name || '').trim().split('.').pop().trim();
    return lastName ? `Enter ${convertToTitleCase(lastName)}` : '';
  };

  const editorButtons =
    'bold,underline,strikethrough,italic,eraser,ul,ol,font,fontsize,paragraph,lineHeight,superscript,subscript,classSpan,spellcheck,cut,copy,paste,selectall,copyformat,hr,table,link,symbols,indent,outdent,left,brush,undo,redo,find,source,fullsize,preview,print';

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <Fragment>
          <JoditEditor
            key={name}
            ref={editor}
            config={{
              minHeight: minHeight ?? 350,
              uploader: {
                insertImageAsBase64URI: true
              },
              readonly: isReadOnly,
              // Jodit otherwise lazy-loads Ace + js-beautify from
              // cdnjs.cloudflare.com for its "source" view. That is a
              // third-party script pulled into our origin at runtime - blocked
              // by the app's CSP (script-src 'self'), and not something we
              // want to allow back in just for syntax highlighting. Use the
              // built-in textarea instead and clear both CDN lists, so the
              // editor makes no external requests at all.
              sourceEditor: 'area',
              sourceEditorCDNUrlsJS: [],
              beautifyHTMLCDNUrlsJS: [],
              ...(showCustomButtons
                ? {
                    buttons: editorButtons
                  }
                : {})
            }}
            value={sanitizeValue ? sanitizeRichText(value) : value}
            onBlur={(newContent) => {
              if (newContent !== '<p><br></p>') {
                onChange(newContent);
              }
            }}
            placeholder={placeholder ?? getPlaceholderTextFromName(name)}
          />
          {!hideErrorMessage && !!error && (
            <p className="text-danger m-0">
              {error?.message ?? 'This field is required'}
            </p>
          )}
        </Fragment>
      )}
    />
  );
};

export default RichTextEditorController;
