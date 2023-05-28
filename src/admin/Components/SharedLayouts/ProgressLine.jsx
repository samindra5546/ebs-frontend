import React from "react";
import { ProgressBar } from "reprogressbars";

const ProgressLine = ({ loading }) => {
  return (
    <div
      style={{
        ".fixed-progress-bar": {
          position: "fixed",
          left: 0,
          top: 0,
          width: "100%",
        },
      }}
    >
      <ProgressBar isLoading={loading} />
    </div>
  );
};

export default ProgressLine;
