import React, { useRef, useEffect, useState } from "react";
import CKEditor from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import CEditor from "../../Common/CEditor";
const Test = () => {
  const bigString = "This is a big string with multiple lines.";
  const linesArray = bigString.split("\n");
  console.log(linesArray);

  const handleClick = (index) => {
    console.log("Clicked line index:", index);
  };

  return (
    <div>
      {linesArray.map((line, index) => (
        <p key={index} onClick={() => handleClick(index)}>
          {line}
        </p>
      ))}
    </div>
  );
};

export default Test;
