import React from 'react';

const TableEmptyMessage = () => {
  return (
    <tr>
      <td colSpan={99} className="text-center py-3">
        <div className="text-primary fs-5">No data available.</div>
      </td>
    </tr>
  );
};

export default TableEmptyMessage;
