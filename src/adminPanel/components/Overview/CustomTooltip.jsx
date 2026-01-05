import React from 'react';
import { formatNum } from '../../../utilities/helperUtils'; // Adjust the path as needed

const CustomTooltip = ({ active, payload, domestic, international }) => {
  if (active && payload && Array.isArray(payload)) {
    const { name } = payload[0].payload;
    const netAmount = name === 'Domestic' ? domestic : international;
    const type = name === 'Domestic' ? 'Domestic' : 'International';

    return (
      <div className="custom-tooltip">
        <p>{`${type}: ${formatNum(netAmount).split('.')[0]}`}</p>
      </div>
    );
  }

  return null;
};

export default CustomTooltip;

