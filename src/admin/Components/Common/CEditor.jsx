import React, { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

const CEditor = ({ mailFormatVal }) => {
  const mailOption = [
    { id: 1, name: "{{Name}}" },
    { id: 2, name: "{{FullName}}" },
    { id: 3, name: "{{ContactNumber}}" },
  ];
  const [editorData, setEditorData] = useState("");
  console.log(editorData);
  console.log(editorData);

  const handleEditorChange = (event, editor) => {
    const data = editor.getData();
    setEditorData(data);
  };

  const handleCopy = async (text) => {
    try {
      const textToCopy = text;
      await navigator.clipboard.writeText(textToCopy);
      console.log("Text copied to clipboard:", textToCopy);
    } catch (error) {
      console.error("Failed to copy text:", error);
    }
  };
  const handlePaste = async () => {
    await navigator.clipboard
      .readText()
      .then((pastedText) => {
        // Handle the pasted text
        console.log("Pasted text:", pastedText);
      })
      .catch((error) => {
        console.error("Failed to read clipboard data:", error);
      });
  };
  return (
    <div>
      <CKEditor
        editor={ClassicEditor}
        data={editorData}
        onChange={handleEditorChange}
      />

      <select
        className="form-select"
        id="val-receiverId"
        name="receiverId"
        // {...register("receiverId")}
        onChange={(e) => handleCopy(e.target.value)}
      >
        <option value={""} hidden>
          Please select one
        </option>
        {mailOption?.map(({ name = "", id = "" }) => (
          <option value={name} key={id}>
            {name}
          </option>
        ))}
      </select>
      <button onClick={() => handlePaste()}>Add</button>
    </div>
  );
};

export default CEditor;
