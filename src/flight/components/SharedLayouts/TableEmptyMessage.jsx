import React from 'react';

import NoDataImage from '../../../../src/images/background/empty.svg';

const TableEmptyMessage = () => {
  return (
    <tbody>
      <tr className="text-center">
        <td colSpan={99} className="text-primary fs-5 table-empty-image-height">
          <img
            className="position-absolute top-50 start-50 translate-middle table-empty-image-height"
            src={NoDataImage}
            alt="empty"
          />
        </td>
      </tr>
    </tbody>
  );
};

export default TableEmptyMessage;
