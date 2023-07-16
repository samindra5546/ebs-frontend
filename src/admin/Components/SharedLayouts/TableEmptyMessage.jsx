import React from "react";

const TableEmptyMessage = () => {
  return (
    <tr>
      <td colSpan={99} className="text-center py-5">
        <div className="text-danger fs-5">No data available.</div>
      </td>
    </tr>
  );
};

export default TableEmptyMessage;
