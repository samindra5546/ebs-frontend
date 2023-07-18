import React, { useRef, useEffect, useState } from "react";
import CKEditor from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import CEditor from "../../Common/CEditor";
const Test = () => {
  const handleCopy = async () => {
    try {
      const textToCopy = " Shamim!";
      await navigator.clipboard.writeText(textToCopy);
      console.log(textToCopy);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };
  return (
    <div>
      <CEditor
        editor={ClassicEditor}
        data="<p>Example content</p>"
        onReady={(editor) => {
          editor?.editing?.view.focus();
        }}
      />
      <p>Index: </p>

      <button onClick={handleCopy}>Copy to Clipboard</button>
    </div>
  );
};

export default Test;
