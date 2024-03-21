import React from 'react';

const TableNoDataFound = ({
  title = 'No Data Found!',
  colSpan = 3,
  messageType = 'danger'
}) => {
  return (
    <tr>
      <td colSpan={colSpan}>
        <span
          className={`d-flex justify-content-center text-center text text-${messageType} py-1 fs-4`}>
          {title}
        </span>
      </td>
    </tr>
  );
};

export default TableNoDataFound;

