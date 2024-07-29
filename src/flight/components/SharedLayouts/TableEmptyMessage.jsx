import React from 'react';
import NoDataImage from '../../../../src/images/background/empty.svg';

const TableEmptyMessage = () => {
  return (
    <tbody>
      <tr className="text-center table-empty-container">
        <td colSpan={99} className="text-primary fs-5">
          <div className="empty-image-container">
            <img className="empty-image" src={NoDataImage} alt="empty" />
          </div>
        </td>
      </tr>
    </tbody>
  );
};

export default TableEmptyMessage;
