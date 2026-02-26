import React from 'react';

const TableNoDataFound = ({
  title = 'No Data Found!',
  colSpan = 3
}) => {
  return (
    <tr>
      <td colSpan={colSpan}>
        <span
          className="d-flex justify-content-center text-center text py-1 fs-4"
          style={{ color: 'var(--focus-highlight)' }}>
          {title}
        </span>
      </td>
    </tr>
  );
};

export default TableNoDataFound;

